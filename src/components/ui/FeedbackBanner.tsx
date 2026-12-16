import React from "react";
import { View, Text, Pressable } from "react-native";

interface FeedbackBannerProps {
  type: "error" | "success" | "info";
  message: string | null;
  onDismiss?: () => void;
}

const STYLES = {
  error: {
    container: "bg-red-50 border-red-200",
    title: "text-red-800",
    text: "text-red-700",
    label: "Error",
  },
  success: {
    container: "bg-green-50 border-green-200",
    title: "text-green-800",
    text: "text-green-700",
    label: "Success",
  },
  info: {
    container: "bg-blue-50 border-blue-200",
    title: "text-blue-800",
    text: "text-blue-700",
    label: "Info",
  },
};

export default function FeedbackBanner({
  type,
  message,
  onDismiss,
}: FeedbackBannerProps) {
  if (!message) return null;

  const style = STYLES[type];

  return (
    <View
      className={`border rounded-xl p-3.5 mb-4 flex-row items-start justify-between ${style.container}`}
    >
      <View className="flex-1 pr-2">
        <Text className={`text-xs font-bold uppercase mb-0.5 ${style.title}`}>
          {style.label}
        </Text>
        <Text className={`text-sm leading-5 ${style.text}`}>{message}</Text>
      </View>

      {onDismiss ? (
        <Pressable onPress={onDismiss} hitSlop={8}>
          <Text className={`text-xs font-bold ${style.title}`}>✕</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
