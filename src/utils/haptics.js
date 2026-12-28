let hapticsEnabled = true;

export const HAPTIC = {
  tick: 10,
  save: [12, 30, 12],
  success: [15, 40, 25],
  destructive: [20, 30, 20],
};

export function setHapticsEnabled(enabled) {
  hapticsEnabled = enabled !== false;
}

export function triggerHaptic(pattern = HAPTIC.tick) {
  if (!hapticsEnabled) return;
  if (typeof navigator === 'undefined' || !('vibrate' in navigator)) return;
  try {
    navigator.vibrate(pattern);
  } catch {
    // Ignore unsupported or blocked vibration calls silently
  }
}
