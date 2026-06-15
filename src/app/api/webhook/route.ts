import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";

// Stripe needs the raw, unparsed body to verify the signature, so this route
// must run on the Node.js runtime and read the body as text.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/webhook
 * Stripe calls this when events happen. We only care about
 * `checkout.session.completed`, which fires after a successful payment.
 * On that event we record one Payment row (idempotently).
 */
export async function POST(req: NextRequest) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error("[webhook] STRIPE_WEBHOOK_SECRET is not set.");
    return NextResponse.json({ error: "Webhook not configured." }, { status: 500 });
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature." }, { status: 400 });
  }

  // Read the raw body for signature verification.
  const rawBody = await req.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    console.error("[webhook] signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;

    // Only record genuinely paid sessions.
    if (session.payment_status === "paid") {
      try {
        // upsert keyed on the unique session id makes replays idempotent:
        // Stripe may deliver the same event more than once, and that must not
        // create duplicate payments.
        await prisma.payment.upsert({
          where: { stripeSessionId: session.id },
          update: {},
          create: {
            stripeSessionId: session.id,
            country: session.metadata?.country || null,
            achievement: session.metadata?.achievement || null,
          },
        });
      } catch (err) {
        console.error("[webhook] failed to persist payment:", err);
        // Return 500 so Stripe retries delivery.
        return NextResponse.json({ error: "Database error." }, { status: 500 });
      }
    }
  }

  // Acknowledge receipt so Stripe stops retrying.
  return NextResponse.json({ received: true });
}
