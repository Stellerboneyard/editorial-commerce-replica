import { NextResponse } from "next/server";
import { queryFootwearWheel } from "@/lib/db";

export async function GET() {
  try {
    const products = queryFootwearWheel();
    return NextResponse.json({ products });
  } catch (err) {
    console.error("GET /api/footwear-wheel failed:", err);
    return NextResponse.json(
      { error: "Failed to load footwear wheel" },
      { status: 500 }
    );
  }
}
