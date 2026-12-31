import { NextResponse } from "next/server";
import { builderToken, builderUser, builderRest } from "@/lib/builder-auth";

export const dynamic = "force-dynamic";

// Only the signed-in owner of this site can read its enquiries.
export async function GET(_req: Request, ctx: { params: Promise<{ siteId: string }> }) {
  const { siteId } = await ctx.params;
  const token = await builderToken();
  if (!token) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const user = await builderUser(token);
  if (!user?.id) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  const owned = await builderRest("builder_sites?select=id&owner_id=eq." + encodeURIComponent(user.id) + "&id=eq." + encodeURIComponent(siteId), token);
  const rows = await owned.json().catch(() => []);
  if (!owned.ok || !rows?.length) return NextResponse.json({ error: "Website not found." }, { status: 404 });
  const r = await builderRest("builder_enquiries?select=id,payload,created_at&site_id=eq." + encodeURIComponent(siteId) + "&order=created_at.desc&limit=100", token);
  const items = await r.json().catch(() => []);
  if (!r.ok) return NextResponse.json({ error: "Could not load enquiries." }, { status: 503 });
  return NextResponse.json({ items });
}
