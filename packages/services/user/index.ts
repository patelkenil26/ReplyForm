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
import { env } from "../env";
import * as JWT from "jsonwebtoken";
import {
  BadRequestError,
  UnauthorizedError,
  NotFoundError,
  ConflictError,
  DatabaseConnectionError,
  AppError,
} from "../errors";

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

    return {
      id: existingUser.id,
      token,
    };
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
