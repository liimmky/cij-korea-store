/**
 * Stripe 공통 도우미 (파일명이 _ 로 시작해서 Vercel에서 API 주소로 노출되지 않습니다)
 *
 * 환경 변수
 *   STRIPE_SECRET_KEY  필수. Stripe 테스트 비밀 키 (sk_test_... 또는 rk_test_...)
 *                      안전을 위해 테스트 키만 허용합니다. 실결제(sk_live_)로 바꿀 때는 이 검사를 함께 수정하세요.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';

export const STRIPE_API = 'https://api.stripe.com/v1';
export const unquote = v => String(v ?? '').trim().replace(/^(['"])(.*)\1$/, '$2').trim();

export function stripeKey() {
  const key = unquote(process.env.STRIPE_SECRET_KEY);
  if (!key) return { error: 'missing_key' };
  if (!/^(sk|rk)_test_/.test(key)) return { error: 'live_key_blocked' };
  return { key };
}

// 가격은 브라우저가 보낸 값을 믿지 않고, 서버에 배포된 js/data.js 에서 다시 읽습니다.
let cache;
export function catalog() {
  if (cache) return cache;
  const src = readFileSync(join(process.cwd(), 'js', 'data.js'), 'utf8');
  const sandbox = { window: {} };
  vm.runInNewContext(src, sandbox, { timeout: 1000 });
  cache = new Map((sandbox.window.SEED_PRODUCTS || []).map(p => [p.id, p]));
  return cache;
}

// js/app.js 의 calc() 와 같은 규칙: 공급가 + 부가세 10% (배송비는 50만원 미만 착불이라 결제 금액에 포함하지 않음)
export const VAT_RATE = 0.1;

export async function stripeRequest(key, method, path, params, fetchImpl = globalThis.fetch) {
  const url = `${STRIPE_API}${path}${method === 'GET' && params ? `?${params}` : ''}`;
  const r = await fetchImpl(url, {
    method,
    headers: { Authorization: `Bearer ${key}`, ...(method === 'POST' ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}) },
    body: method === 'POST' ? params.toString() : undefined
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(`Stripe ${r.status}: ${j.error?.message || 'unknown error'}`); e.status = r.status; e.type = j.error?.type; throw e; }
  return j;
}

export function siteOrigin(req) {
  const fixed = unquote(process.env.SITE_URL).replace(/\/+$/, '');
  if (fixed) return fixed;
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
  const proto = String(req.headers['x-forwarded-proto'] || 'https').split(',')[0].trim();
  return `${proto}://${host}`;
}
