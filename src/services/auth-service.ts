import type { SessionUser } from "../types/app";
import { getSupabaseClient, isSupabaseConfigured } from "./supabase";

export async function signUpWithEmail(
  email: string,
  password: string
): Promise<{ user: SessionUser | null; needsEmailVerification: boolean }> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.auth.signUp({ email, password });

  if (error) {
    throw new Error(error.message);
  }

  if (!data.user) {
    throw new Error("Sign up succeeded, but no user record was returned.");
  }

  return {
    user: data.session
      ? { id: data.user.id, email: data.user.email ?? email }
      : null,
    needsEmailVerification: !data.session,
  };
}

export async function signInWithEmail(
  email: string,
  password: string
): Promise<SessionUser> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    throw new Error(error.message);
  }

  if (!data.user) {
    throw new Error("Sign in failed: user record missing.");
  }

  return { id: data.user.id, email: data.user.email ?? email };
}

export async function signOutCurrentUser(): Promise<void> {
  if (!isSupabaseConfigured()) {
    return;
  }
  const supabase = getSupabaseClient();
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new Error(error.message);
  }
}

export async function restoreSessionUser(): Promise<SessionUser | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    throw new Error(error.message);
  }
  const user = data.session?.user;
  if (!user) {
    return null;
  }
  return { id: user.id, email: user.email ?? "" };
}
