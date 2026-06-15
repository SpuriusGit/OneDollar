import { NextRequest, NextResponse } from "next/server";
import { stripe, PRICE_IN_CENTS, CURRENCY } from "@/lib/stripe";
import { detectCountry } from "@/lib/geo";
import { randomAchievement } from "@/lib/achievements";

// Always run on the server at request time — we need fresh headers + Stripe.
export const dynamic = "force-dynamic";

/**
 * POST /api/checkout
 * Creates a Stripe Checkout Session for a single $1 payment and returns its URL.
 * The browser then redirects the user to Stripe-hosted checkout.
 */
export async function POST(req: NextRequest) {
  try {
    const baseUrl =
      process.env.NEXT_PUBLIC_BASE_URL ?? req.nextUrl.origin;

    // Detect country now (we have the user's request) and pick a badge. Both
    // are stashed in metadata so the webhook — which only sees Stripe's
    // request — can persist them with the payment.
    const country = detectCountry(req);
    const achievement = randomAchievement();

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: CURRENCY,
            unit_amount: PRICE_IN_CENTS,
            product_data: {
              name: "What Happens",
              description: "You pay $1. You find out what happens.",
            },
          },
        },
      ],
      // {CHECKOUT_SESSION_ID} is substituted by Stripe on redirect so the
      // success page can look up this exact payment.
      success_url: `${baseUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/cancel`,
      metadata: {
        country: country ?? "",
        achievement: achievement.id,
      },
    });

    if (!session.url) {
      return NextResponse.json(
        { error: "Stripe did not return a checkout URL." },
        { status: 502 }
      );
    }

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("[checkout] failed to create session:", err);
    return NextResponse.json(
      { error: "Could not start checkout. Please try again." },
      { status: 500 }
    );
  }
}
