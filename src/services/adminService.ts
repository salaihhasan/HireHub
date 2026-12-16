import { supabase } from "../lib/supabase";
import { UserProfile } from "./authService";
import { JobRecord } from "./jobService";

export interface JobReportItem {
  id: string;
  job_id: string;
  reported_by: string;
  reason: string;
  status: "open" | "resolved";
  created_at: string;
  jobs?: {
    id: string;
    title: string;
    company: string;
    status: "open" | "closed";
  } | null;
}

export const fetchAllProfiles = async (): Promise<UserProfile[]> => {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, location")
    .order("full_name", { ascending: true });

  if (error) throw error;
  return (data || []) as UserProfile[];
};

export const fetchAllJobsForAdmin = async (): Promise<JobRecord[]> => {
  const { data, error } = await supabase
    .from("jobs")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data || []) as JobRecord[];
};

export const adminUpdateJobStatus = async (
  jobId: string,
  status: "open" | "closed"
) => {
  const { error } = await supabase
    .from("jobs")
    .update({ status })
    .eq("id", jobId);

  if (error) throw error;
};

export const fetchJobReports = async (): Promise<JobReportItem[]> => {
  const { data, error } = await supabase
    .from("reports")
    .select(`
      id,
      job_id,
      reported_by,
      reason,
      status,
      created_at,
      jobs (
        id,
        title,
        company,
        status
      )
    `)
    .order("created_at", { ascending: false });

  if (error) {
    // Gracefully handle if reports table has not been created yet
    if (error.code === "42P01") return [];
    throw error;
  }

  return (data || []) as unknown as JobReportItem[];
};

export const resolveJobReport = async (reportId: string) => {
  const { error } = await supabase
    .from("reports")
    .update({ status: "resolved" })
    .eq("id", reportId);

  if (error) throw error;
};
