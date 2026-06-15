import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Never cache — the count changes as people pay.
export const dynamic = "force-dynamic";

/**
 * GET /api/stats
 * Returns the total number of people who paid.
 *
 * GET /api/stats?session_id=cs_xxx
 * Additionally returns details about that specific payment: its 1-based rank
 * ("you were the Nth person to find out"), achievement and country.
 */
export async function GET(req: NextRequest) {
  try {
    const total = await prisma.payment.count();

    const sessionId = req.nextUrl.searchParams.get("session_id");
    if (!sessionId) {
      return NextResponse.json({ total });
    }

    const payment = await prisma.payment.findUnique({
      where: { stripeSessionId: sessionId },
    });

    if (!payment) {
      // The webhook may not have landed yet right after redirect. The client
      // can poll until `found` flips to true.
      return NextResponse.json({ total, found: false });
    }

    // Rank = how many payments existed up to and including this one.
    const rank = await prisma.payment.count({
      where: { createdAt: { lte: payment.createdAt } },
    });

    return NextResponse.json({
      total,
      found: true,
      rank,
      isFirst: rank === 1,
      achievement: payment.achievement,
      country: payment.country,
    });
  } catch (err) {
    console.error("[stats] failed:", err);
    return NextResponse.json({ error: "Could not load stats." }, { status: 500 });
  }
}
