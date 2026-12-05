import { NextResponse } from "next/server";
import { queryAnatomyManifest } from "@/lib/db";

export async function GET() {
  try {
    const manifest = queryAnatomyManifest();
    return NextResponse.json({ manifest });
  } catch (err) {
    console.error("GET /api/anatomy/manifest failed:", err);
    return NextResponse.json(
      { error: "Failed to load anatomy manifest" },
      { status: 500 }
    );
  }
}
