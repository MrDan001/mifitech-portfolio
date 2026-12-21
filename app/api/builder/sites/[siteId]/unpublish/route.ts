import { NextResponse } from 'next/server';
import { builderToken, builderUser, builderRest } from '@/lib/builder-auth';

export async function POST(_request: Request, context: { params: Promise<{ siteId: string }> }) {
  const token = await builderToken();
  if (!token) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  const user = await builderUser(token);
  if (!user?.id) return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 });
  const { siteId } = await context.params;
  const response = await builderRest(
    'builder_sites?id=eq.' + encodeURIComponent(siteId) + '&owner_id=eq.' + user.id,
    token,
    { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ status: 'draft', published_version_id: null }) }
  );
  const sites = await response.json();
  if (!response.ok || !sites?.length) return NextResponse.json({ error: 'Website not found or could not be unpublished.' }, { status: response.status || 404 });
  await builderRest('builder_publish_logs', token, { method: 'POST', body: JSON.stringify({ site_id: siteId, actor: user.id, outcome: 'unpublished', validation: {} }) });
  return NextResponse.json({ ok: true, status: 'draft' });
}
