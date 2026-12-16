
import { supabase } from "../lib/supabase";

export type ApplicationStatus =
  | "Applied"
  | "Shortlisted"
  | "Rejected";

export const applyForJob = async (
  jobId: string,
  coverLetter = ""
) => {
  const { data: userData, error: userError } =
    await supabase.auth.getUser();

  if (userError) throw userError;

  const user = userData.user;

  if (!user) {
    throw new Error("Please login to apply for jobs.");
  }

  // Ensure the job is still open before applying
  const { data: jobData, error: jobError } = await supabase
    .from("jobs")
    .select("status")
    .eq("id", jobId)
    .single();

  if (jobError) throw jobError;

  if (jobData.status !== "open") {
    throw new Error("This job is closed and no longer accepting applications.");
  }

  const { data, error } = await supabase
    .from("applications")
    .insert({
      job_id: jobId,
      applicant_id: user.id,
      cover_letter: coverLetter,
    })
    .select()
    .single();

  if (error) {
    if (error.code === "23505") {
      throw new Error("You have already applied for this job.");
    }

    throw error;
  }

  return data;
};

export const fetchMyApplications = async () => {
  const { data, error } = await supabase
    .from("applications")
    .select(`
      *,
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

export const fetchMyAppliedJobIds = async (): Promise<string[]> => {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return [];

  const { data, error } = await supabase
    .from("applications")
    .select("job_id")
    .eq("applicant_id", userData.user.id);

  if (error) throw error;

  return (data || []).map((row) => row.job_id);
};

export const hasAppliedToJob = async (jobId: string): Promise<boolean> => {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return false;

  const { data, error } = await supabase
    .from("applications")
    .select("id")
    .eq("job_id", jobId)
    .eq("applicant_id", userData.user.id)
    .maybeSingle();

  if (error) throw error;

  return Boolean(data);
};

export const fetchJobApplications = async (jobId: string) => {
  const { data, error } = await supabase
    .from("applications")
    .select(`
      *,
      profiles:applicant_id (
        full_name,
        email
      )
    `)
    .eq("job_id", jobId)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data;
};

export const updateApplicationStatus = async (
  applicationId: string,
  status: ApplicationStatus
) => {
  const { data, error } = await supabase
    .from("applications")
    .update({
      status,
      updated_at: new Date().toISOString(),
    })
    .eq("id", applicationId)
    .select()
    .single();

  if (error) throw error;

  return data;
};



export const fetchRecruiterApplications = async () => {
  const { data: userData, error: userError } =
    await supabase.auth.getUser();

  if (userError) throw userError;

  if (!userData.user) {
    throw new Error("Please login first.");
  }

  const { data, error } = await supabase
    .from("applications")
    .select(`
      id,
      status,
      created_at,
      cover_letter,
      profiles:applicant_id (
        full_name,
        email,
        phone,
        headline,
        location,
        resume_path
      ),
      jobs!inner (
        id,
        title,
        company,
        recruiter_id
      )
    `)
    .eq("jobs.recruiter_id", userData.user.id)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data;
};
