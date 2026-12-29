// Runs on Vercel
import { handle } from '../src/handle.js';
export default { async fetch(request) {
  // Other websites may not use these tries through their visitors' browsers
  if (!['same-origin', null].includes(request.headers.get('sec-fetch-site'))) return Response.json({ error: 'Open the page itself to try this.' }, { status: 403 });
  const who = request.headers.get('x-real-ip') || request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  const { status, body } = await handle(request.method, await request.text(), who);
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
} };
