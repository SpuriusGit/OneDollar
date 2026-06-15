import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { countryName, countryFlag } from "@/lib/achievements";

export const dynamic = "force-dynamic";

/**
 * GET /api/feed
 * Returns the most recent payments as a public, anonymous activity feed:
 *   "Someone from Germany just found out."
 * No personal data is exposed — only country and time.
 */
export async function GET() {
  try {
    const recent = await prisma.payment.findMany({
      orderBy: { createdAt: "desc" },
      take: 12,
      select: { id: true, country: true, createdAt: true },
    });

    const items = recent.map((p) => ({
      id: p.id,
      country: countryName(p.country),
      flag: countryFlag(p.country),
      createdAt: p.createdAt.toISOString(),
      text: `Someone from ${countryName(p.country)} just found out.`,
    }));

    return NextResponse.json({ items });
  } catch (err) {
    console.error("[feed] failed:", err);
    return NextResponse.json({ items: [] }, { status: 500 });
  }
}
