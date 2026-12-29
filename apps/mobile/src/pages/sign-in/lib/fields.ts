import { z } from "zod";

import { m } from "@/paraglide/messages.js";

const TOTP_LENGTH = 6;

export type FieldErrors<Name extends string> = Partial<Record<Name, string>>;

const email = () => z.email(m.auth_error_invalid_email());

const existingPassword = () =>
  z.string().min(1, m.auth_error_password_required());

const newPassword = (minimum: number | undefined) =>
  minimum === undefined
    ? existingPassword()
    : z
        .string()
        .min(minimum, m.auth_error_password_min_length({ count: minimum }));

const code = (length: number | undefined) =>
  length === undefined
    ? z.string().min(1, m.auth_error_code_required())
    : z.string().length(length, m.auth_error_code_length({ count: length }));

export const signInFields = () =>
  z.object({ email: email(), password: existingPassword() });

export const registerFields = (minimumPassword: number | undefined) =>
  z.object({
    email: email(),
    firstName: z.string().trim().min(1, m.auth_error_first_name_required()),
    lastName: z.string().trim().min(1, m.auth_error_last_name_required()),
    password: newPassword(minimumPassword),
  });

export const emailFields = () => z.object({ email: email() });

export const codeFields = (length: number | undefined) =>
  z.object({ otp: code(length) });

export const resetFields = (
  length: number | undefined,
  minimumPassword: number | undefined
) => z.object({ otp: code(length), password: newPassword(minimumPassword) });

export const totpFields = () => z.object({ code: code(TOTP_LENGTH) });

export const recoveryFields = () =>
  z.object({
    code: z.string().trim().min(1, m.auth_error_recovery_code_required()),
  });
