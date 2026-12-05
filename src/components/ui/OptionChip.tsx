import { Pressable, StyleSheet, Text } from "react-native";

import { useAppTheme } from "../../hooks/useAppTheme";

interface OptionChipProps {
  label: string;
  description?: string;
  selected: boolean;
  onPress: () => void;
}

export function OptionChip({
  label,
  description,
  selected,
  onPress,
}: OptionChipProps) {
  const { palette } = useAppTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={[
        styles.chip,
        {
          backgroundColor: selected ? palette.accentPrimary : palette.background,
          borderColor: selected ? palette.accentPrimary : palette.border,
        },
      ]}
    >
      <Text
        style={[
          styles.label,
          { color: selected ? "#101010" : palette.textPrimary },
        ]}
      >
        {label}
      </Text>
      {description ? (
        <Text
          style={[
            styles.description,
            { color: selected ? "#242424" : palette.textMuted },
          ]}
        >
          {description}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 2,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
  },
  description: {
    fontSize: 12,
    lineHeight: 17,
  },
});
