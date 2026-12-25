import { put } from '@vercel/blob';
import { removeExpired } from './cleanup.js';

export async function POST(request) {
  const type = (request.headers.get('content-type') || '').split(';')[0];
  if (request.headers.get('origin') !== new URL(request.url).origin) return new Response('Forbidden', { status: 403 });
  if (!['video/mp4', 'video/webm'].includes(type)) return new Response('Not a video', { status: 415 });
  const body = await request.arrayBuffer();
  if (!body.byteLength || body.byteLength > 4e6) return new Response('Too large', { status: 413 });
  await removeExpired().catch(console.error);
  const blob = await put(`recaps/recap.${type.split('/')[1]}`, Buffer.from(body), { access: 'public', addRandomSuffix: true, contentType: type });
  return Response.json({ url: blob.url });
}
