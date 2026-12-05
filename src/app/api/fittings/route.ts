import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { createFittingAppointment } from "@/lib/db";

const FITTINGS_COOKIE = "replica_fittings_json";

const FittingSchema = z.object({
  clientName: z.string().trim().min(2).max(120),
  clientEmail: z.string().trim().email(),
  atelierCity: z
    .enum(["Mayfair · London", "Milan · Via Gesù", "New York · SoHo"])
    .default("Mayfair · London"),
  preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  clothInterest: z.string().max(160).optional(),
  notes: z.string().max(500).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = FittingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please check your fitting details",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const appointment = createFittingAppointment(parsed.data);
    const store = await cookies();
    let existing: Array<Record<string, unknown>> = [];
    try {
      const raw = store.get(FITTINGS_COOKIE)?.value;
      if (raw) existing = JSON.parse(raw);
    } catch {
      existing = [];
    }
    const res = NextResponse.json({ appointment }, { status: 201 });
    res.cookies.set(
      FITTINGS_COOKIE,
      JSON.stringify([...existing.slice(-5), appointment]),
      {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      }
    );
    return res;
  } catch (err) {
    console.error("POST /api/fittings failed:", err);
    return NextResponse.json(
      { error: "Unable to confirm private fitting" },
      { status: 500 }
    );
  }
}
