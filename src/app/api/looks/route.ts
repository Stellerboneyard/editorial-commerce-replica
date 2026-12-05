import { NextResponse } from "next/server";
import { queryLooks } from "@/lib/db";

export async function GET() {
  try {
    const looks = queryLooks();
    return NextResponse.json({ looks });
  } catch (err) {
    console.error("GET /api/looks failed:", err);
    return NextResponse.json({ error: "Failed to load looks" }, { status: 500 });
  }
}
