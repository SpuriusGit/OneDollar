import Stripe from "stripe";

const secretKey = process.env.STRIPE_SECRET_KEY;

if (!secretKey) {
  // Fail loudly at startup rather than mysteriously at request time.
  throw new Error(
    "Missing STRIPE_SECRET_KEY. Copy .env.example to .env and fill it in."
  );
}

// A single shared Stripe client. We pin no apiVersion so the account default is
// used; Stripe's types accept this and it avoids version-mismatch friction.
export const stripe = new Stripe(secretKey, {
  appInfo: {
    name: "Pay $1 To See What Happens",
  },
});

// The product is always exactly one US dollar.
export const PRICE_IN_CENTS = 100;
export const CURRENCY = "usd";
