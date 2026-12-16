
import { supabase } from "../lib/supabase";

export const saveJob = async (jobId: string) => {
  const { data: userData, error: userError } =
    await supabase.auth.getUser();

  if (userError) throw userError;
  if (!userData.user) throw new Error("Please login first.");

  const { error } = await supabase
    .from("saved_jobs")
    .insert({
      user_id: userData.user.id,
      job_id: jobId,
    });

  if (error?.code === "23505") {
    throw new Error("This job is already saved.");
  }

  if (error) throw error;
};

export const fetchSavedJobs = async () => {
  const { data, error } = await supabase
    .from("saved_jobs")
    .select(`
      id,
      job_id,
      jobs (
        id,
        title,
        company,
        location,
        salary,
        type
      )
    `)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
};

export const fetchSavedJobIds = async (): Promise<string[]> => {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return [];

  const { data, error } = await supabase
    .from("saved_jobs")
    .select("job_id")
    .eq("user_id", userData.user.id);

  if (error) throw error;

  return (data || []).map((row) => row.job_id);
};

export const removeSavedJobByJobId = async (jobId: string) => {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!userData.user) throw new Error("Please login first.");

  const { error } = await supabase
    .from("saved_jobs")
    .delete()
    .eq("user_id", userData.user.id)
    .eq("job_id", jobId);

  if (error) throw error;
};

export const removeSavedJob = async (savedJobId: string) => {
  const { error } = await supabase
    .from("saved_jobs")
    .delete()
    .eq("id", savedJobId);

  if (error) throw error;
};
