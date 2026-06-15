"use client";

import { useEffect } from "react";
import confetti from "canvas-confetti";

/**
 * Fires confetti for ~3 seconds on mount, then stops. Used on the success page.
 * Honors prefers-reduced-motion by doing nothing.
 */
export default function Confetti() {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const durationMs = 3000;
    const end = Date.now() + durationMs;

    const colors = ["#000000", "#444444", "#888888", "#cccccc"];

    const frame = () => {
      // Two streams from the bottom corners, angled inward.
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.7 },
        colors,
        disableForReducedMotion: true,
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.7 },
        colors,
        disableForReducedMotion: true,
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };

    frame();

    return () => {
      // Clear any in-flight confetti if the component unmounts early.
      confetti.reset();
    };
  }, []);

  // Renders nothing itself — canvas-confetti manages its own canvas.
  return null;
}
