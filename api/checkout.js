/**
 * POST /api/checkout — Stripe Checkout(테스트) 결제창 만들기
 * 요청: { orderId, email?, items: [{ pid, qty }] }
 * 응답: { url }  → 브라우저를 이 Stripe 결제 페이지로 이동시킵니다.
 */
import { stripeKey, catalog, stripeRequest, siteOrigin, VAT_RATE } from './_stripe.js';

const MSG = {
  missing_key: '결제 설정이 완료되지 않았습니다. (STRIPE_SECRET_KEY 없음)',
  live_key_blocked: '테스트 결제만 허용됩니다. Stripe 테스트 키(sk_test_)를 사용해 주세요.'
};

export function buildLines(items, products) {
  if (!Array.isArray(items) || !items.length || items.length > 50) return { error: '주문 상품이 올바르지 않습니다.' };
  const lines = [];
  for (const it of items) {
    const p = products.get(String(it?.pid));
    const qty = Number.parseInt(it?.qty, 10);
    if (!p || !(p.price > 0)) return { error: '판매하지 않는 상품이 포함되어 있습니다.' };
    if (!(qty >= 1 && qty <= 999)) return { error: '주문 수량이 올바르지 않습니다.' };
    lines.push({ p, qty });
  }
  const net = lines.reduce((s, l) => s + l.p.price * l.qty, 0);
  const vat = Math.round(net * VAT_RATE);
  return { lines, net, vat, total: net + vat };
}

export default async function handler(req, res, fetchImpl = globalThis.fetch) {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'Method Not Allowed' }); }
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = null; } }
  const orderId = String(body?.orderId || '');
  if (!/^[A-Z0-9-]{6,40}$/.test(orderId)) return res.status(400).json({ error: '주문번호가 올바르지 않습니다.' });

  const built = buildLines(body?.items, catalog());
  if (built.error) return res.status(400).json({ error: built.error });

  const { key, error: keyErr } = stripeKey();
  if (keyErr) { console.error('Stripe 키 오류:', keyErr); return res.status(500).json({ error: MSG[keyErr], code: keyErr }); }

  const origin = siteOrigin(req);
  const f = new URLSearchParams();
  f.set('mode', 'payment');
  f.set('locale', 'ko');
  f.set('client_reference_id', orderId);
  f.set('metadata[order_id]', orderId);
  f.set('success_url', `${origin}/?stripe_session={CHECKOUT_SESSION_ID}#/payment/success`);
  f.set('cancel_url', `${origin}/#/checkout?payment=cancel`);
  const email = String(body?.email || '').trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254) f.set('customer_email', email);
  // KRW는 소수점이 없는 통화라 금액을 원 단위 그대로 보냅니다.
  const add = (i, name, amount, qty, desc) => {
    f.set(`line_items[${i}][price_data][currency]`, 'krw');
    f.set(`line_items[${i}][price_data][unit_amount]`, String(amount));
    f.set(`line_items[${i}][price_data][product_data][name]`, name.slice(0, 250));
    if (desc) f.set(`line_items[${i}][price_data][product_data][description]`, desc.slice(0, 250));
    f.set(`line_items[${i}][quantity]`, String(qty));
  };
  built.lines.forEach((l, i) => add(i, l.p.name, l.p.price, l.qty, `품번 ${l.p.partNo} · 공급가(VAT 별도)`));
  if (built.vat > 0) add(built.lines.length, '부가세 (10%)', built.vat, 1);

  try {
    const s = await stripeRequest(key, 'POST', '/checkout/sessions', f, fetchImpl);
    return res.status(200).json({ url: s.url, sessionId: s.id, total: built.total });
  } catch (e) {
    console.error('Stripe 결제창 생성 실패:', e.message);
    return res.status(502).json({ error: '결제창을 열지 못했습니다. 잠시 후 다시 시도해 주세요.', code: e.type || 'stripe_error' });
  }
}
