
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
        email
      ),
      jobs!inner (
        id,
        title,
        recruiter_id
      )
    `)
    .eq("jobs.recruiter_id", userData.user.id)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data;
};
