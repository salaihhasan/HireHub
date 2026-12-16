
import React from "react";
import {
  Pressable,
  Text,
  ActivityIndicator,
} from "react-native";

type ButtonVariant = "primary" | "secondary" | "outline";
type ButtonSize = "small" | "medium" | "large";

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
}

const variantStyles = {
  primary: "bg-blue-600",
  secondary: "bg-slate-200",
  outline: "border border-blue-600 bg-transparent",
};

const textStyles = {
  primary: "text-white",
  secondary: "text-slate-800",
  outline: "text-blue-600",
};

const sizeStyles = {
  small: "px-3 py-2",
  medium: "px-4 py-3",
  large: "px-5 py-4",
};

const textSizeStyles = {
  small: "text-sm",
  medium: "text-base",
  large: "text-lg",
};

export default function Button({
  title,
  onPress,
  variant = "primary",
  size = "medium",
  loading = false,
  disabled = false,
}: ButtonProps) {
  const isDisabled = disabled || loading;

  const loaderColor =
    variant === "secondary" ? "#1E293B" :
    variant === "outline" ? "#2563EB" :
    "#FFFFFF";

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      className={`
        ${variantStyles[variant]}
        ${sizeStyles[size]}
        ${isDisabled ? "opacity-50" : "active:opacity-80"}
        rounded-xl items-center justify-center
        flex-row
      `}
    >
      {loading ? (
        <ActivityIndicator color={loaderColor} />
      ) : (
        <Text
          className={`
            ${textStyles[variant]}
            ${textSizeStyles[size]}
            font-semibold
          `}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}
