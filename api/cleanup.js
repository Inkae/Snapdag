import { list, del } from '@vercel/blob';

export async function removeExpired() {
  const { blobs } = await list({ prefix: 'recaps/', limit: 1000 });
  const old = blobs.filter(b => Date.now() - new Date(b.uploadedAt).getTime() > 24 * 3600e3);
  if (old.length) await del(old.map(b => b.url));
}

export async function GET() {
  await removeExpired();
  return Response.json({ ok: true });
}
