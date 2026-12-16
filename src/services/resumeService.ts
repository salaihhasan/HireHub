import * as DocumentPicker from "expo-document-picker";
import { supabase } from "../lib/supabase";

export interface ResumeUploadResult {
  fileName: string;
  filePath: string;
}

export const uploadResume = async (
  previousResumePath?: string | null
): Promise<ResumeUploadResult | null> => {
  const result = await DocumentPicker.getDocumentAsync({
    type: "application/pdf",
    copyToCacheDirectory: true,
  });

  if (result.canceled) return null;

  const file = result.assets[0];

  if (file.size && file.size > 5 * 1024 * 1024) {
    throw new Error("Resume must be smaller than 5 MB.");
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError) throw userError;
  if (!userData.user) throw new Error("Please login first.");

  const userId = userData.user.id;
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const filePath = `${userId}/${Date.now()}-${safeName}`;

  const response = await fetch(file.uri);
  const fileData = await response.arrayBuffer();

  const { error: uploadError } = await supabase.storage
    .from("resumes")
    .upload(filePath, fileData, {
      contentType: "application/pdf",
      upsert: false,
    });

  if (uploadError) throw uploadError;

  const { error: profileError } = await supabase
    .from("profiles")
    .update({ resume_path: filePath })
    .eq("id", userId);

  if (profileError) throw profileError;

  // Clean up old resume file when replacing (best effort)
  if (previousResumePath && previousResumePath !== filePath) {
    await supabase.storage.from("resumes").remove([previousResumePath]);
  }

  return { fileName: file.name, filePath };
};

// Generate a temporary signed URL (60 seconds) for private resume access
export const getResumeSignedUrl = async (
  resumePath: string
): Promise<string> => {
  const { data, error } = await supabase.storage
    .from("resumes")
    .createSignedUrl(resumePath, 60);

  if (error) throw error;
  if (!data?.signedUrl) {
    throw new Error("Unable to generate resume link.");
  }

  return data.signedUrl;
};

// Extract a readable file name from stored path "<userId>/<timestamp>-<name>"
export const getResumeDisplayName = (resumePath?: string | null): string => {
  if (!resumePath) return "";
  const fileSegment = resumePath.split("/").pop() || resumePath;
  const dashIndex = fileSegment.indexOf("-");
  return dashIndex > -1 ? fileSegment.slice(dashIndex + 1) : fileSegment;
};
