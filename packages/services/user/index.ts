import FeatureService from "../features";
import { db, eq, sql } from "@repo/database";
import { logger } from "@repo/logger";
import { generateSalt, generateHash, safeEqual } from "../utils/crypto";
import {
  createUserWithEmailAndPasswordInput,
  CreateUserWithEmailAndPasswordInputType,
  generateUserTokenPayload,
  GenerateUserTokenPayloadType,
  signInUserWithEmailAndPasswordInput,
  SignInUserWithEmailAndPasswordInputType,
  requestPasswordResetInput,
  RequestPasswordResetInputType,
  resetPasswordInput,
  ResetPasswordInputType,
} from "./model";
import { usersTable } from "@repo/database/models/user";
import { loginEventsTable } from "@repo/database/models/login-event";
import { env } from "../env";
import * as JWT from "jsonwebtoken";
import { sendDiscordAlert } from "../clients/discord";
import {
  BadRequestError,
  UnauthorizedError,
  NotFoundError,
  ConflictError,
  DatabaseConnectionError,
  AppError,
} from "../errors";

/** The `login_context` claim ZenAuth puts in the ID token (device, IP and approximate location of a sign-in). */
export interface ZenAuthLoginContext {
  event_id?: unknown;
  method?: unknown;
  at?: unknown;
  is_new_device?: unknown;
  ip?: unknown;
  device?: { type?: unknown; browser?: unknown; browser_version?: unknown; os?: unknown };
  language?: unknown;
  location?: {
    country?: unknown;
    region?: unknown;
    city?: unknown;
    timezone?: unknown;
    latitude?: unknown;
    longitude?: unknown;
  };
}

/** Claims are signed by ZenAuth, but stay defensive: keep only well-formed values, cut to the column size. */
const text = (value: unknown, max: number): string | null =>
  typeof value === "string" && value ? value.slice(0, max) : null;
const num = (value: unknown): number | null =>
  typeof value === "number" && Number.isFinite(value) ? value : null;

const featureService = new FeatureService();

const AUTH_METHOD_LABELS: Record<string, string> = {
  google: "Google",
  github: "GitHub",
  password: "Email & Password",
  email_password: "Email & Password",
  email_code: "Email Code",
  otp: "Email Code",
  mfa: "Two-Factor Auth",
};

function formatAuthMethod(fallbackMethod: string, loginContext?: ZenAuthLoginContext): string {
  const rawMethod = text(loginContext?.method, 30);
  if (rawMethod) {
    const normalized = rawMethod.toLowerCase();
    return (
      AUTH_METHOD_LABELS[normalized] ??
      rawMethod
        .split(/[_\s-]+/)
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ")
    );
  }
  const fallbackKey = fallbackMethod.trim().toLowerCase();
  return AUTH_METHOD_LABELS[fallbackKey] ?? fallbackMethod;
}

function formatLocation(loginContext?: ZenAuthLoginContext): string {
  const loc = loginContext?.location;
  if (!loc) return "";
  return [text(loc.city, 100), text(loc.region, 100), text(loc.country, 2)]
    .filter((part): part is string => Boolean(part))
    .join(", ");
}

function formatDevice(loginContext?: ZenAuthLoginContext): string {
  const dev = loginContext?.device;
  if (!dev) return "";
  const browser = text(dev.browser, 100);
  const os = text(dev.os, 100);
  if (browser && os) return `${browser} on ${os}`;
  return browser ?? os ?? text(dev.type, 20) ?? "";
}

/** Best-effort Discord notification when a user registers or logs in; never blocks auth. */
function notifyUserAuth(params: {
  action: "login" | "register";
  email: string;
  fullName: string;
  method: string;
  loginContext?: ZenAuthLoginContext;
}): void {
  const eventId = text(params.loginContext?.event_id, 64);
  const location = formatLocation(params.loginContext);
  const device = formatDevice(params.loginContext);

  void sendDiscordAlert({
    title: params.action === "register" ? "New user registered" : "User logged in",
    level: "info",
    fields: [
      { name: "Name", value: params.fullName, inline: true },
      { name: "Email", value: params.email, inline: true },
      { name: "Method", value: formatAuthMethod(params.method, params.loginContext), inline: true },
      ...(location ? [{ name: "Location", value: location, inline: true }] : []),
      ...(device ? [{ name: "Device", value: device, inline: true }] : []),
    ],
    dedupeKey: eventId ? `auth:${params.action}:${eventId}` : undefined,
  });
}

class UserService {
  private async getUserByEmail(email: string) {
    try {
      const result = await db
        .select()
        .from(usersTable)
        .where(sql`lower(${usersTable.email}) = ${email.toLowerCase()}`);
      if (!result || result.length === 0) return null;
      return result[0];
    } catch (err: unknown) {
      logger.error("[UserService] Database query error in getUserByEmail", { error: err });
      throw new DatabaseConnectionError();
    }
  }

  private async generateUserToken(payload: GenerateUserTokenPayloadType) {
    const { id } = await generateUserTokenPayload.parseAsync(payload);
    const token = JWT.sign({ id }, env.JWT_SECRET, { expiresIn: "30d" });
    return { token };
  }

  private async verifyUserToken(token: string): Promise<GenerateUserTokenPayloadType> {
    try {
      const decoded = JWT.verify(token, env.JWT_SECRET);
      // Only plain session tokens are accepted here. Special-purpose tokens (e.g. password
      // reset) share the same secret and must never be usable as a login session.
      if (
        typeof decoded !== "object" ||
        decoded === null ||
        typeof decoded.id !== "string" ||
        "purpose" in decoded
      ) {
        throw new UnauthorizedError("Invalid or expired session token");
      }
      return { id: decoded.id as string };
    } catch {
      throw new UnauthorizedError("Invalid or expired session token");
    }
  }

  public async getUserInfoById(id: string) {
    let user;
    try {
      user = await db
        .select({
          id: usersTable.id,
          email: usersTable.email,
          fullName: usersTable.fullName,
          profileImageUrl: usersTable.profileImageUrl,
        })
        .from(usersTable)
        .where(eq(usersTable.id, id));
    } catch (err: unknown) {
      logger.error("[UserService] Database query error in getUserInfoById", { error: err });
      throw new DatabaseConnectionError();
    }

    if (!user || user.length === 0) throw new NotFoundError(`User with ID ${id} does not exist`);

    return user[0]!;
  }

  public async createUserWithEmailAndPassword(payload: CreateUserWithEmailAndPasswordInputType) {
    const { fullName, email, password } =
      await createUserWithEmailAndPasswordInput.parseAsync(payload);

    // check if user is already existing or not
    const existingUserWithEmail = await this.getUserByEmail(email);
    if (existingUserWithEmail) throw new ConflictError(`User with email ${email} already exists`);

    await featureService.assertEnabled("signups");

    // calculate salt and hash the password
    const salt = generateSalt(16);
    const hash = generateHash(salt, password);

    // Create user in DB
    let userInsertResult;
    try {
      userInsertResult = await db
        .insert(usersTable)
        .values({ email, fullName, password: hash, salt })
        .returning({
          id: usersTable.id,
        });
    } catch (err: unknown) {
      logger.error("[UserService] Database query error in createUserWithEmailAndPassword", {
        error: err,
      });
      throw new DatabaseConnectionError();
    }

    if (!userInsertResult || userInsertResult.length === 0 || !userInsertResult[0]?.id)
      throw new AppError("Something went wrong while creating a user", "INTERNAL_SERVER_ERROR");

    const userId = userInsertResult[0].id;
    const { token } = await this.generateUserToken({ id: userId });

    notifyUserAuth({
      action: "register",
      email,
      fullName,
      method: "Email & Password",
    });

    return {
      id: userId,
      token,
    };
  }

  public async signInUserWithEmailAndPassword(payload: SignInUserWithEmailAndPasswordInputType) {
    const { email, password } = await signInUserWithEmailAndPasswordInput.parseAsync(payload);

    const existingUser = await this.getUserByEmail(email);
    // Same error for "no such user" and "wrong password" so accounts cannot be enumerated.
    if (!existingUser) throw new UnauthorizedError("Invalid email address or password");

    if (!existingUser.password || !existingUser.salt)
      throw new BadRequestError("Invalid authentication method");

    const hash = generateHash(existingUser.salt, password);

    if (!safeEqual(hash, existingUser.password))
      throw new UnauthorizedError("Invalid email address or password");

    const { token } = await this.generateUserToken({ id: existingUser.id });

    notifyUserAuth({
      action: "login",
      email: existingUser.email,
      fullName: existingUser.fullName,
      method: "Email & Password",
    });

    return {
      id: existingUser.id,
      token,
    };
  }

  /**
   * Sign in (or auto-register) a user authenticated by an external identity provider (ZenAuth).
   * The provider must have verified the email; otherwise we refuse, because accounts are
   * matched by email and an unverified address would allow account takeover.
   */
  public async signInWithExternalIdentity(
    profile: {
      email: string;
      fullName?: string | null;
      emailVerified: boolean;
    },
    loginContext?: ZenAuthLoginContext,
    fallbackMethod = "Email / OAuth",
  ) {
    const email = profile.email.trim().toLowerCase();
    if (!email) throw new BadRequestError("Identity provider did not return an email address");
    if (!profile.emailVerified)
      throw new UnauthorizedError(
        "Your email address is not verified yet. Please verify your email and try again.",
      );

    const existingUser = await this.getUserByEmail(email);
    if (existingUser) {
      const { token } = await this.generateUserToken({ id: existingUser.id });
      notifyUserAuth({
        action: "login",
        email: existingUser.email,
        fullName: existingUser.fullName,
        method: fallbackMethod,
        loginContext,
      });
      return { id: existingUser.id, token, isNewUser: false };
    }

    await featureService.assertEnabled("signups");

    const fullName = (profile.fullName?.trim() || email.split("@")[0] || "User").slice(0, 80);

    let insertResult;
    try {
      insertResult = await db
        .insert(usersTable)
        .values({ email, fullName, emailVerified: true })
        .returning({ id: usersTable.id });
    } catch (err: unknown) {
      logger.error("[UserService] Database query error in signInWithExternalIdentity", {
        error: err,
      });
      throw new DatabaseConnectionError();
    }

    const userId = insertResult?.[0]?.id;
    if (!userId)
      throw new AppError("Something went wrong while creating a user", "INTERNAL_SERVER_ERROR");

    const { token } = await this.generateUserToken({ id: userId });
    notifyUserAuth({
      action: "register",
      email,
      fullName,
      method: fallbackMethod,
      loginContext,
    });
    return { id: userId, token, isNewUser: true };
  }

  /**
   * Stores the sign-in details ZenAuth reported. Never throws: losing a history row must not block a
   * login. Replaying the same callback is harmless (the ZenAuth event id is unique).
   */
  public async recordLoginEvent(userId: string, context: ZenAuthLoginContext | undefined) {
    const eventId = text(context?.event_id, 64);
    if (!context || !eventId) return;

    const at = typeof context.at === "string" ? new Date(context.at) : new Date();
    try {
      await db
        .insert(loginEventsTable)
        .values({
          userId,
          chaiauthEventId: eventId,
          method: text(context.method, 30) ?? "unknown",
          browser: text(context.device?.browser, 100),
          browserVersion: text(context.device?.browser_version, 50),
          os: text(context.device?.os, 100),
          device: text(context.device?.type, 20),
          language: text(context.language, 35),
          ip: text(context.ip, 64),
          country: text(context.location?.country, 2),
          region: text(context.location?.region, 100),
          city: text(context.location?.city, 100),
          timezone: text(context.location?.timezone, 64),
          latitude: num(context.location?.latitude),
          longitude: num(context.location?.longitude),
          isNewDevice: context.is_new_device === true,
          signedInAt: Number.isNaN(at.getTime()) ? new Date() : at,
        })
        .onConflictDoNothing({ target: loginEventsTable.chaiauthEventId });
    } catch (err: unknown) {
      logger.error("[UserService] Could not record login event", { error: err, userId });
    }
  }

  public async verifyAndDecodeUserToken(token: string) {
    const { id } = await this.verifyUserToken(token);
    return { id };
  }

  public async requestPasswordReset(payload: RequestPasswordResetInputType) {
    const { email } = await requestPasswordResetInput.parseAsync(payload);

    const genericMessage = `If an account exists for ${email}, a password reset link has been generated.`;

    const user = await this.getUserByEmail(email);
    if (!user) {
      // Do not reveal whether the account exists.
      return { success: true, message: genericMessage };
    }

    // Generate a reset token valid for 30 minutes
    const token = JWT.sign(
      { id: user.id, email: user.email, purpose: "password_reset" },
      env.JWT_SECRET,
      { expiresIn: "30m" },
    );

    // There is no email provider wired up yet. The token must NEVER be returned to an
    // unauthenticated caller in production (anyone could then reset any account).
    // It is returned only in development, or when EXPOSE_RESET_TOKEN=true is set explicitly.
    if (process.env.NODE_ENV === "development" || env.EXPOSE_RESET_TOKEN === "true") {
      return { success: true, message: genericMessage, resetToken: token };
    }

    logger.info("[UserService] Password reset requested", { userId: user.id });
    return { success: true, message: genericMessage };
  }

  public async resetPassword(payload: ResetPasswordInputType) {
    const { token, newPassword } = await resetPasswordInput.parseAsync(payload);

    let decoded: { id: string; email: string; purpose: string };
    try {
      decoded = JWT.verify(token, env.JWT_SECRET) as { id: string; email: string; purpose: string };
    } catch {
      throw new BadRequestError(
        "Reset token is invalid or has expired. Please request a new link.",
      );
    }

    if (!decoded?.id || decoded.purpose !== "password_reset") {
      throw new BadRequestError("Invalid reset token purpose.");
    }

    const user = await this.getUserInfoById(decoded.id);
    // The token is bound to the email it was issued for; if the email changed it is void.
    if (user.email !== decoded.email) {
      throw new BadRequestError(
        "Reset token is invalid or has expired. Please request a new link.",
      );
    }

    // Generate new salt and password hash
    const salt = generateSalt(16);
    const hash = generateHash(salt, newPassword);

    try {
      await db
        .update(usersTable)
        .set({ password: hash, salt, updatedAt: new Date() })
        .where(eq(usersTable.id, decoded.id));
    } catch (err: unknown) {
      logger.error("[UserService] Database query error in resetPassword", { error: err });
      throw new DatabaseConnectionError();
    }

    return {
      success: true,
      message: "Password has been successfully updated. You can now log in.",
    };
  }
}

export default UserService;
