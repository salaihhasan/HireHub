import { supabase } from "../lib/supabase";

export const fetchMyProfile = async () => {
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError) throw userError;
  if (!userData.user) throw new Error("Please login first.");

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userData.user.id)
    .single();

  if (error) throw error;
  return data;
};

export const updateMyProfile = async (profile: {
  full_name: string;
  phone: string;
  headline: string;
  location: string;
}) => {
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError) throw userError;
  if (!userData.user) throw new Error("Please login first.");

  const { data, error } = await supabase
    .from("profiles")
    .update(profile)
    .eq("id", userData.user.id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const updateCompanyProfile = async (company: {
  company_name: string;
  company_website: string;
  company_description: string;
  company_location: string;
}) => {
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError) throw userError;
  if (!userData.user) throw new Error("Please login first.");

  const { data, error } = await supabase
    .from("profiles")
    .update(company)
    .eq("id", userData.user.id)
    .select()
    .single();

  if (error) throw error;
  return data;
};