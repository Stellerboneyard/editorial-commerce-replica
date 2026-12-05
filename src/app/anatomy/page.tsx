import { AnatomyClient } from "@/components/anatomy/AnatomyClient";
import { queryAnatomyManifest } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function AnatomyPage() {
  const manifest = queryAnatomyManifest();
  return <AnatomyClient manifest={manifest} />;
}
