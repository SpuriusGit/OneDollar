"use client";

import { useState } from "react";

/**
 * The one and only call to action. Creates a Checkout Session on the server,
 * then sends the browser to Stripe's hosted payment page.
 */
export default function PayButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // A pre-built Stripe Payment Link, if configured. When present we skip the
  // API round-trip and send the user straight to Stripe's hosted page.
  const paymentLink = process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK;

  async function handlePay() {
    setLoading(true);
    setError(null);

    if (paymentLink) {
      window.location.href = paymentLink;
      return;
    }

    try {
      const res = await fetch("/api/checkout", { method: "POST" });
      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.error ?? "Something went wrong.");
      }
      // Off to Stripe.
      window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <button
        onClick={handlePay}
        disabled={loading}
        className="rounded-full bg-black px-12 py-5 text-2xl font-semibold text-white transition-transform duration-150 hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 sm:text-3xl"
        aria-busy={loading}
      >
        {loading ? "One moment…" : "Pay $1"}
      </button>
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
