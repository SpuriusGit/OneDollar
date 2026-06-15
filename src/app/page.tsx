import PayButton from "@/components/PayButton";
import Feed from "@/components/Feed";
import { prisma } from "@/lib/prisma";

// The count changes constantly, so render this page fresh on every request.
export const dynamic = "force-dynamic";

/** How many people have paid. Degrades to 0 if the DB is unreachable. */
async function getTotal(): Promise<number> {
  try {
    return await prisma.payment.count();
  } catch (err) {
    console.error("[home] could not read payment count:", err);
    return 0;
  }
}

export default async function HomePage() {
  const total = await getTotal();

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-12 px-6 py-16 text-center">
      <div className="flex flex-col items-center gap-6">
        <h1 className="text-5xl font-bold leading-tight tracking-tight sm:text-7xl">
          Pay $1 to see what happens.
        </h1>
        <p className="text-xl text-neutral-500 sm:text-2xl">
          Seriously. That&apos;s it.
        </p>
      </div>

      <PayButton />

      <p className="text-base text-neutral-500 sm:text-lg">
        People who know what happened:{" "}
        <span className="font-semibold text-black tabular-nums">{total}</span>
      </p>

      {/* Public, anonymous live feed of recent payers. */}
      <Feed />
    </main>
  );
}
