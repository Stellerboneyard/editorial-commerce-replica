import { cookies } from "next/headers";
import { ExperienceAClient } from "@/components/ExperienceAClient";
import {
  buildCartSummary,
  queryAllProducts,
  queryFootwearWheel,
  queryLooks,
} from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const store = await cookies();
  let cartEntries = [];
  try {
    const raw = store.get("replica_cart_json")?.value;
    if (raw) cartEntries = JSON.parse(raw);
  } catch {
    cartEntries = [];
  }
  const looks = queryLooks();
  const shoes = queryFootwearWheel();
  const allProducts = queryAllProducts();
  const cart = buildCartSummary(Array.isArray(cartEntries) ? cartEntries : []);

  return (
    <ExperienceAClient
      initialLooks={looks}
      initialShoes={shoes}
      allProducts={allProducts}
      initialCart={cart}
    />
  );
}
