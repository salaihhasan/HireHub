
import { supabase } from "../lib/supabase";

export interface CreateJobData {
  title: string;
  company: string;
  location: string;
  salary: string;
  type: string;
  description: string;
  requirements: string;
}

export const createJob = async (
  job: CreateJobData,
  recruiterId: string
) => {
  const { data, error } = await supabase
    .from("jobs")
    .insert({
      ...job,
      recruiter_id: recruiterId,
    })
    .select()
    .single();

  if (error) throw error;

  return data;
};

export const fetchJobs = async () => {
  const { data, error } = await supabase
    .from("jobs")
    .select("*")
    .eq("status", "open")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data;
};

export const fetchRecruiterJobs = async (recruiterId: string) => {
  const { data, error } = await supabase
    .from("jobs")
    .select("*")
    .eq("recruiter_id", recruiterId)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data;
};

export const updateJobStatus = async (
  jobId: string,
  status: "open" | "closed"
) => {
  const { data, error } = await supabase
    .from("jobs")
    .update({ status })
    .eq("id", jobId)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const deleteJob = async (jobId: string) => {
  const { error } = await supabase
    .from("jobs")
    .delete()
    .eq("id", jobId);

  if (error) throw error;
};
