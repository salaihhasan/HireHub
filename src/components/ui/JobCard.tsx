import React from "react";
import { View, Text, Pressable } from "react-native";
import { router } from "expo-router";
import Button from "./Button";

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  salary: string;
  type: string;
}

interface JobCardProps {
  job: Job;
  onApply: (job: Job) => void;
  onSave?: (job: Job) => void;
  isSaved?: boolean;
  isApplied?: boolean;
  canApply?: boolean;
}

export default function JobCard({
  job,
  onApply,
  onSave,
  isSaved = false,
  isApplied = false,
  canApply = true,
}: JobCardProps) {
  const openJobDetails = () => {
    router.push({
      pathname: "/job-details",
      params: {
        id: job.id,
        title: job.title,
        company: job.company,
        location: job.location,
        salary: job.salary,
        type: job.type,
      },
    });
  };

  return (
    <View className="bg-white border border-slate-200 rounded-2xl p-4 mb-4">
      <View className="flex-row justify-between items-start">
        <Pressable className="flex-1 pr-3" onPress={openJobDetails}>
          <Text className="text-lg font-bold text-slate-900">{job.title}</Text>
          <Text className="text-sm text-slate-500 mt-1">{job.company}</Text>
        </Pressable>

        {onSave && canApply ? (
          <Pressable
            onPress={() => onSave(job)}
            accessibilityRole="button"
            accessibilityLabel={isSaved ? "Remove saved job" : "Save job"}
            hitSlop={8}
            className={`px-3 py-1 rounded-lg ${
              isSaved ? "bg-blue-50" : "bg-transparent"
            }`}
          >
            <Text className="text-blue-600 font-semibold text-sm">
              {isSaved ? "Saved" : "Save"}
            </Text>
          </Pressable>
        ) : null}
      </View>

      <Pressable onPress={openJobDetails}>
        <View className="flex-row flex-wrap gap-2 mt-4">
          <Text className="bg-slate-100 text-slate-600 px-3 py-2 rounded-lg text-xs">
            {job.location}
          </Text>

          <Text className="bg-slate-100 text-slate-600 px-3 py-2 rounded-lg text-xs">
            {job.type}
          </Text>
        </View>
      </Pressable>

      <View className="flex-row justify-between items-center mt-5">
        <View className="flex-1 pr-3">
          <Text className="text-xs text-slate-500">Salary</Text>
          <Text className="text-base font-bold text-slate-900 mt-1">
            {job.salary}
          </Text>
        </View>

        <View className="w-32">
          {canApply ? (
            <Button
              title={isApplied ? "Applied" : "Apply"}
              variant={isApplied ? "secondary" : "primary"}
              disabled={isApplied}
              size="medium"
              onPress={() => onApply(job)}
            />
          ) : (
            <Button
              title="Details"
              variant="outline"
              size="medium"
              onPress={openJobDetails}
            />
          )}
        </View>
      </View>
    </View>
  );
}
