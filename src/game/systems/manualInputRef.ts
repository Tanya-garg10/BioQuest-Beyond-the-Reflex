/**
 * Mutable input bridge read inside the Three.js animation loop without triggering React re-renders.
 * Keeps explicit keyboard/button fallback triggers cleanly separated from raw SmartSpectra SDK values.
 */
export interface ManualSignalInputs {
  pulseHold: boolean;
  breathHold: boolean;
  shieldActive: boolean;
  expressionPulse: boolean;
}

export const manualSignalInputs: ManualSignalInputs = {
  pulseHold: false,
  breathHold: false,
  shieldActive: false,
  expressionPulse: false,
};

export function triggerExpressionFlash(durationMs = 750): void {
  manualSignalInputs.expressionPulse = true;
  window.setTimeout(() => {
    manualSignalInputs.expressionPulse = false;
  }, durationMs);
}
