import { z } from "zod";

export const createUserWithEmailAndPasswordInput = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80)
    .describe("Full name of the user"),
  email: z.email().trim().toLowerCase().describe("email address of the user"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128)
    .describe("Password of the user"),
});

export type CreateUserWithEmailAndPasswordInputType = z.infer<
  typeof createUserWithEmailAndPasswordInput
>;

export const generateUserTokenPayload = z.object({
  id: z.string().describe("uuid of the user"),
});

export type GenerateUserTokenPayloadType = z.infer<typeof generateUserTokenPayload>;

export const signInUserWithEmailAndPasswordInput = z.object({
  email: z.email().trim().toLowerCase().describe("email of the user"),
  password: z.string().min(1, "Password is required").describe("password of the user"),
});

export type SignInUserWithEmailAndPasswordInputType = z.infer<
  typeof signInUserWithEmailAndPasswordInput
>;

export const requestPasswordResetInput = z.object({
  email: z.email().trim().toLowerCase().describe("email address of the user"),
});

export type RequestPasswordResetInputType = z.infer<typeof requestPasswordResetInput>;

export const resetPasswordInput = z.object({
  token: z.string().min(1, "Reset token is required").describe("password reset token"),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128)
    .describe("new password"),
});

export type ResetPasswordInputType = z.infer<typeof resetPasswordInput>;
