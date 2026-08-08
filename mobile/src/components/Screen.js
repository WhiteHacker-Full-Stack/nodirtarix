import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors, spacing } from "../constants/theme";
import { OfflineBanner } from "./OfflineBanner";

export function Screen({ children, scroll = true, refreshing = false, onRefresh, loading = false }) {
  const content = scroll ? (
    <ScrollView
      contentContainerStyle={styles.content}
      refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} /> : undefined}
      showsVerticalScrollIndicator={false}
    >
      <OfflineBanner />
      {loading ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      ) : null}
      {children}
    </ScrollView>
  ) : (
    <View style={styles.content}>
      <OfflineBanner />
      {children}
    </View>
  );

  return <SafeAreaView edges={["bottom"]} style={styles.safeArea}>{content}</SafeAreaView>;
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.md,
    gap: spacing.md,
  },
  loader: {
    paddingVertical: spacing.xxl,
  },
});
