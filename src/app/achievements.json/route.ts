import { achievementCatalogue } from "@/lib/achievement-catalogue";

// The static export writes this to /achievements.json: Lumenary Scientia's lessons, levels and trails
// as achievements need them. The unlock notice reads it in the browser, and only while the learner
// has switched progress on.
export const dynamic = "force-static";

export function GET() {
  return Response.json(achievementCatalogue());
}
