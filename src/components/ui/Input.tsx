
import React, { useState } from "react";

import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardTypeOptions,
} from "react-native";

interface InputProps {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;

  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  error?: string;
  disabled?: boolean;
}

export default function Input({
  label,
  placeholder,
  value,
  onChangeText,
  secureTextEntry = false,
  keyboardType = "default",
  error,
  disabled = false,
}: InputProps) {
  const [isPasswordVisible, setIsPasswordVisible] =
    useState(false);

  const isPassword = secureTextEntry;

  return (
    <View className="w-full gap-2">
      <Text className="text-sm font-semibold text-slate-700">
        {label}
      </Text>

      <View
        className={`
          flex-row items-center rounded-xl border px-4
          ${error ? "border-red-500" : "border-slate-300"}
          ${disabled ? "bg-slate-100" : "bg-white"}
        `}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#94A3B8"
          keyboardType={keyboardType}
          secureTextEntry={isPassword && !isPasswordVisible}
          editable={!disabled}
          autoCapitalize={
            keyboardType === "email-address" ? "none" : "sentences"
          }
          className="flex-1 py-4 text-base text-slate-900"
        />

        {isPassword && (
          <Pressable
            onPress={() =>
              setIsPasswordVisible(!isPasswordVisible)
            }
            accessibilityRole="button"
            accessibilityLabel={
              isPasswordVisible ? "Hide password" : "Show password"
            }
          >
            <Text className="text-sm font-semibold text-blue-600">
              {isPasswordVisible ? "Hide" : "Show"}
            </Text>
          </Pressable>
        )}
      </View>

      {error ? (
        <Text className="text-xs text-red-500">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
