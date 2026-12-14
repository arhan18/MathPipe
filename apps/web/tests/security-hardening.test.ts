import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectPdf } from '../lib/pdf';
import { middleware } from '../middleware';
import { NextRequest } from 'next/server';

test('security hardening', async (t) => {
  await t.test('inspectPdf rejects invalid bytes', () => {
    const invalid = new Uint8Array([1, 2, 3]);
    const result = inspectPdf(invalid);
    assert.deepEqual(result, { ok: false, reason: 'invalid' });
  });

  await t.test('middleware enforces Origin for uploads', async () => {
    const req = new NextRequest('https://mathpipe.com/api/v1/uploads', {
      method: 'POST',
      headers: { Origin: 'https://evil.example' },
    });
    const res = await middleware(req);
    assert.equal(res?.status, 403);
  });

  await t.test('middleware allows Origin for billing webhooks', async () => {
    const req = new NextRequest('https://mathpipe.com/api/v1/billing/webhook', {
      method: 'POST',
      headers: { Origin: 'https://evil.example' },
    });
    const res = await middleware(req);
    assert.notEqual(res?.status, 403);
  });

  await t.test('callback route rejects forged signature', async () => {
    const req = new Request('https://mathpipe.com/api/internal/jobs/callback', {
      method: 'POST',
      headers: { 'x-mathpipe-signature': 'deadbeef' },
    });
    const { POST } = await import('../app/api/internal/jobs/callback/route');
    const res = await POST(req);
    assert.equal(res.status, 403);
  });

  await t.test('webhook route rejects forged signature', async () => {
    const req = new Request('https://mathpipe.com/api/v1/billing/webhook', {
      method: 'POST',
      headers: { 'x-webhook-signature': 'whsec_forged' },
    });
    const { POST } = await import('../app/api/v1/billing/webhook/route');
    const res = await POST(req);
    assert.equal(res.status, 403);
  });
});
