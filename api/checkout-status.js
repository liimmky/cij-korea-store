/**
 * GET /api/checkout-status?session_id=cs_test_... — Stripe 결제 결과 확인
 * 결제 완료 화면에서 호출합니다. 결제 여부는 브라우저가 아니라 Stripe에 직접 물어봐서 판단합니다.
 */
import { stripeKey, stripeRequest } from './_stripe.js';

export default async function handler(req, res, fetchImpl = globalThis.fetch) {
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return res.status(405).json({ error: 'Method Not Allowed' }); }
  const { key, error: keyErr } = stripeKey();
  if (keyErr) return res.status(500).json({ error: '결제 설정이 완료되지 않았습니다.', code: keyErr });

  const id = String(req.query?.session_id || '');
  if (!/^cs_test_[A-Za-z0-9]{10,200}$/.test(id)) return res.status(400).json({ error: '결제 정보가 올바르지 않습니다.' });

  try {
    const s = await stripeRequest(key, 'GET', `/checkout/sessions/${id}`, new URLSearchParams([['expand[]', 'line_items']]), fetchImpl);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({
      paid: s.payment_status === 'paid',
      status: s.status,
      orderId: s.metadata?.order_id || s.client_reference_id || '',
      amountTotal: s.amount_total,
      currency: s.currency,
      email: s.customer_details?.email || '',
      items: (s.line_items?.data || []).map(li => ({ name: li.description, qty: li.quantity, amount: li.amount_total }))
    });
  } catch (e) {
    console.error('Stripe 결제 확인 실패:', e.message);
    return res.status(e.status === 404 ? 404 : 502).json({ error: '결제 결과를 확인하지 못했습니다.' });
  }
}
