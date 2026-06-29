/** Minimal authenticated user shape surfaced to the UI. */
export interface IAuthUser {
  id: string;
  email: string | null;
}

export type AuthMode = "signin" | "signup";

export interface IAuthResult {
  user: IAuthUser | null;
  /** Set when sign-up needs email confirmation before a session exists. */
  needsConfirmation?: boolean;
}
