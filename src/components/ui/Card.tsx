import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { useAppTheme } from "../../hooks/useAppTheme";

interface CardProps {
  children: ReactNode;
}

export function Card({ children }: CardProps) {
  const { palette } = useAppTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: palette.card,
          borderColor: palette.border,
        },
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
    gap: 12,
  },
});
