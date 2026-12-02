import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

/**
 * Triggers subtle native haptic feedback on iOS/Android (no-op on web).
 */
export function triggerHaptic(style: "light" | "medium" = "light"): void {
  if (typeof window === "undefined" || !Capacitor.isNativePlatform()) return;
  const impactStyle = style === "medium" ? ImpactStyle.Medium : ImpactStyle.Light;
  void Haptics.impact({ style: impactStyle }).catch(() => {});
}
