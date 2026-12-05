import { StyleSheet, Text, TextInput, View, type KeyboardTypeOptions } from "react-native";

import { useAppTheme } from "../../hooks/useAppTheme";

interface TextFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  hint?: string;
  error?: string | null;
  secureTextEntry?: boolean;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  keyboardType?: KeyboardTypeOptions;
}

export function TextField({
  label,
  value,
  onChangeText,
  placeholder,
  hint,
  error,
  secureTextEntry = false,
  autoCapitalize = "sentences",
  keyboardType = "default",
}: TextFieldProps) {
  const { palette } = useAppTheme();

  return (
    <View style={styles.wrapper}>
      <Text style={[styles.label, { color: palette.textPrimary }]}>{label}</Text>
      {hint ? (
        <Text style={[styles.hint, { color: palette.textMuted }]}>{hint}</Text>
      ) : null}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={palette.textMuted}
        secureTextEntry={secureTextEntry}
        autoCapitalize={autoCapitalize}
        keyboardType={keyboardType}
        style={[
          styles.input,
          {
            backgroundColor: palette.background,
            color: palette.textPrimary,
            borderColor: error ? palette.error : palette.border,
          },
        ]}
      />
      {error ? (
        <Text style={[styles.error, { color: palette.error }]}>{error}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
  },
  hint: {
    fontSize: 12,
    lineHeight: 17,
  },
  input: {
    minHeight: 46,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
  },
  error: {
    fontSize: 12,
    fontWeight: "500",
  },
});
