
import { supabase } from "../lib/supabase";

export type UserRole = "job_seeker" | "recruiter" | "admin";
export type RegisterableRole = "job_seeker" | "recruiter";

export interface UserProfile {
  id: string;
  full_name: string | null;
  email: string | null;
  role: UserRole;
  phone?: string | null;
  headline?: string | null;
  location?: string | null;
  resume_path?: string | null;
  company_name?: string | null;
  company_website?: string | null;
  company_description?: string | null;
  company_location?: string | null;
}

interface RegisterData {
  fullName: string;
  email: string;
  password: string;
  role: RegisterableRole;
}

// Register user
export const registerUser = async ({
  fullName,
  email,
  password,
  role,
}: RegisterData) => {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      data: {
        full_name: fullName.trim(),
        role,
      },
    },
  });

  if (error) throw error;

  return data;
};

// Login user
export const loginUser = async (
  email: string,
  password: string
) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error) throw error;

  return data;
};

// Logout user
export const logoutUser = async () => {
  const { error } = await supabase.auth.signOut();

  if (error) throw error;
};

// Get current user
export const getCurrentUser = async () => {
  const { data, error } = await supabase.auth.getUser();

  if (error) throw error;

  return data.user;
};

// Get user profile (with fallback to create from auth metadata if trigger didn't run)
export const getUserProfile = async (
  userId: string
): Promise<UserProfile> => {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error) throw error;
  if (data) return data as UserProfile;

  // Fallback: if user exists in Auth but profile row is missing, create it safely
  const { data: authData } = await supabase.auth.getUser();
  const authUser = authData.user;

  if (!authUser || authUser.id !== userId) {
    throw new Error("User profile not found.");
  }

  const metaRole = authUser.user_metadata?.role;
  const safeRole: RegisterableRole =
    metaRole === "recruiter" ? "recruiter" : "job_seeker";

  const { data: created, error: insertError } = await supabase
    .from("profiles")
    .insert({
      id: userId,
      email: authUser.email ?? "",
      full_name: authUser.user_metadata?.full_name ?? "",
      role: safeRole,
    })
    .select()
    .single();

  if (insertError) throw insertError;

  return created as UserProfile;
};

// Helper to get the home route for a user role
export const getDashboardRoute = (role?: UserRole | null) => {
  if (role === "admin") return "/admin-dashboard";
  if (role === "recruiter") return "/recruiter-dashboard";
  return "/seeker-dashboard";
};
