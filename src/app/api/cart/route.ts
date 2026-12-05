import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  buildCartSummary,
  mutateCartEntries,
  type StoredCartEntry,
} from "@/lib/db";

const CART_COOKIE = "replica_cart_json";

function parseCartCookie(raw: string | undefined): StoredCartEntry[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x) =>
        typeof x?.variantId === "string" &&
        typeof x?.quantity === "number" &&
        x.quantity > 0
    );
  } catch {
    return [];
  }
}

export async function GET() {
  const store = await cookies();
  const entries = parseCartCookie(store.get(CART_COOKIE)?.value);
  return NextResponse.json({ cart: buildCartSummary(entries) });
}

const ActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("add_item"),
    variantId: z.string().min(1),
    quantity: z.number().int().min(1).max(10).default(1),
  }),
  z.object({
    action: z.literal("add_bundle"),
    lookId: z.string().min(1),
  }),
  z.object({
    action: z.literal("remove_item"),
    itemId: z.string().min(1),
  }),
]);

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = ActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const store = await cookies();
    const current = parseCartCookie(store.get(CART_COOKIE)?.value);
    const updated = mutateCartEntries(current, parsed.data);
    const cart = buildCartSummary(updated);

    const res = NextResponse.json({ cart });
    res.cookies.set(CART_COOKIE, JSON.stringify(updated), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Cart operation failed";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
