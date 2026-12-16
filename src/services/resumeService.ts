
import * as DocumentPicker from "expo-document-picker";
import { supabase } from "../lib/supabase";

export const uploadResume = async () => {
  const result = await DocumentPicker.getDocumentAsync({
    type: "application/pdf",
    copyToCacheDirectory: true,
  });

  if (result.canceled) return null;

  const file = result.assets[0];

  if (file.size && file.size > 5 * 1024 * 1024) {
    throw new Error("Resume must be smaller than 5 MB.");
  }

  const { data: userData, error: userError } =
    await supabase.auth.getUser();

  if (userError) throw userError;
  if (!userData.user) throw new Error("Please login first.");

  const userId = userData.user.id;
  const filePath = `${userId}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;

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

  return file.name;
};
