/**
 * POST /api/inquiry — 1:1 문의를 Resend로 메일 발송 (Vercel 서버리스 함수)
 *
 * 환경 변수 (Vercel → Project → Settings → Environment Variables)
 *   RESEND_API_KEY      필수. Resend에서 발급한 API 키 (re_...)
 *   COMPLAINT_TO        필수. 문의를 받을 이메일 (쉼표로 여러 개 가능)
 *                       ※ 철자가 COMPLIAINT_TO 로 등록된 경우도 인식합니다.
 *   COMPLAINT_FROM      선택. 메일을 보내는(응답하는) 주소. 기본값: no-reply@direct-inkjet.com
 *                       예: no-reply@회사도메인.com 또는 DIRECT INKJET <no-reply@회사도메인.com>
 *                       Resend에서 인증한 도메인 주소여야 고객에게 안내 메일을 보낼 수 있습니다.
 *
 * 발송하는 메일
 *   1) 담당자 알림 메일 — 답장(Reply)하면 고객 이메일로 바로 회신됩니다.
 *   2) 고객 접수 안내 메일 — 고객이 "접수 완료 안내 메일 받기"를 체크한 경우만.
 */

const RESEND_URL = 'https://api.resend.com/emails';
const TYPES = ['제품 문의', '호환 장비 확인', '주문 · 배송', '기술 지원 · A/S', '거래 · 세금계산서', '기타'];
const LIMITS = { company: 100, name: 50, email: 254, phone: 30, equipment: 100, subject: 80, message: 2000, partNo: 40, productName: 120 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
const oneLine = s => s.replace(/[\r\n]+/g, ' ');

function makeId() {
  const d = new Date(Date.now() + 9 * 3600 * 1000); // KST
  const ymd = d.toISOString().slice(0, 10).replace(/-/g, '');
  return `INQ${ymd}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

export function validate(body) {
  const b = body && typeof body === 'object' ? body : {};
  const d = {};
  for (const k of Object.keys(LIMITS)) d[k] = clean(b[k], LIMITS[k]);
  d.subject = oneLine(d.subject);
  d.type = TYPES.includes(b.type) ? b.type : '';
  d.notify = b.notify === true;
  if (!d.type) return { error: '문의 유형을 선택해 주세요.' };
  if (!d.company || !d.name) return { error: '회사명과 담당자명을 입력해 주세요.' };
  if (!EMAIL_RE.test(d.email)) return { error: '답변 받을 이메일 주소를 확인해 주세요.' };
  if (!d.subject || !d.message) return { error: '제목과 문의 내용을 입력해 주세요.' };
  if (b.agree !== true) return { error: '개인정보 수집·이용에 동의해 주세요.' };
  return { data: d };
}

const row = (k, v) => `<tr><th style="text-align:left;padding:10px 14px;background:#f3f6fb;color:#0b2545;width:130px;border-bottom:1px solid #dde3ec;font-size:13px">${k}</th><td style="padding:10px 14px;border-bottom:1px solid #dde3ec;font-size:14px">${v}</td></tr>`;
const shell = (title, inner) => `<!DOCTYPE html><html lang="ko"><body style="margin:0;background:#f5f7fa;font-family:-apple-system,'Apple SD Gothic Neo','Malgun Gothic',sans-serif;color:#1b2433">
  <div style="max-width:600px;margin:0 auto;padding:24px 16px">
    <div style="background:#0b2545;color:#fff;padding:18px 24px;border-radius:10px 10px 0 0;font-weight:800;font-size:18px">DIRECT INKJET</div>
    <div style="background:#fff;padding:24px;border:1px solid #dde3ec;border-top:0;border-radius:0 0 10px 10px">
      <h2 style="margin:0 0 16px;font-size:20px;color:#0b2545">${title}</h2>${inner}
    </div>
    <p style="font-size:12px;color:#64708a;text-align:center;margin:16px 0 0">㈜씨.아이.제이코리아 (CIJ KOREA) · 산업용 잉크젯 소모품 B2B 전문몰</p>
  </div></body></html>`;

export function buildEmails(d, id, from, to) {
  const product = d.partNo || d.productName ? `${esc(d.partNo)} ${esc(d.productName)}`.trim() : '';
  const msgHtml = esc(d.message).replace(/\n/g, '<br>');
  const adminRows = [
    row('접수번호', `<b>${esc(id)}</b>`), row('문의 유형', esc(d.type)), row('회사명', esc(d.company)), row('담당자', esc(d.name)),
    row('이메일', `<a href="mailto:${esc(d.email)}">${esc(d.email)}</a>`), row('연락처', esc(d.phone) || '-'),
    row('사용 장비', esc(d.equipment) || '-'), ...(product ? [row('관련 상품', product)] : []),
    row('안내 메일', d.notify ? '고객에게 발송 요청' : '발송 안 함')
  ].join('');
  const admin = {
    from, to, reply_to: d.email,
    subject: `[문의 접수] [${d.type}] ${d.subject} - ${oneLine(d.company)}`,
    html: shell('새 1:1 문의가 접수되었습니다', `<table style="width:100%;border-collapse:collapse;margin-bottom:18px">${adminRows}</table>
      <div style="font-weight:700;color:#0b2545;margin-bottom:6px">${esc(d.subject)}</div>
      <div style="background:#f5f7fa;border-radius:8px;padding:14px;font-size:14px;line-height:1.6">${msgHtml}</div>
      <p style="font-size:13px;color:#64708a;margin:16px 0 0">이 메일에 답장하면 고객(${esc(d.email)})에게 바로 회신됩니다.</p>`),
    text: `[${id}] ${d.type}\n회사: ${d.company} / 담당자: ${d.name}\n이메일: ${d.email} / 연락처: ${d.phone || '-'}\n사용 장비: ${d.equipment || '-'}${product ? `\n관련 상품: ${d.partNo} ${d.productName}` : ''}\n\n제목: ${d.subject}\n\n${d.message}`
  };
  const customer = {
    from, to: [d.email],
    subject: `[DIRECT INKJET] 문의가 접수되었습니다 (${id})`,
    html: shell('문의가 정상적으로 접수되었습니다', `<p style="margin:0 0 16px;font-size:15px;line-height:1.6">${esc(d.name)}님, 안녕하세요.<br>DIRECT INKJET에 문의해 주셔서 감사합니다. 담당자가 확인 후 <b>영업일 기준 1일 이내</b>에 이 이메일로 답변드리겠습니다.</p>
      <table style="width:100%;border-collapse:collapse;margin-bottom:18px">${row('접수번호', `<b>${esc(id)}</b>`)}${row('문의 유형', esc(d.type))}${row('제목', esc(d.subject))}${product ? row('관련 상품', product) : ''}</table>
      <div style="font-weight:700;color:#0b2545;margin-bottom:6px">문의 내용</div>
      <div style="background:#f5f7fa;border-radius:8px;padding:14px;font-size:14px;line-height:1.6">${msgHtml}</div>
      <p style="font-size:13px;color:#64708a;margin:16px 0 0">본 메일은 발신 전용입니다. 추가 문의는 사이트의 1:1 문의를 이용해 주세요. (평일 09:00 – 18:00)</p>`),
    text: `${d.name}님, DIRECT INKJET에 문의해 주셔서 감사합니다.\n담당자가 확인 후 영업일 기준 1일 이내에 답변드리겠습니다.\n\n접수번호: ${id}\n문의 유형: ${d.type}\n제목: ${d.subject}\n\n${d.message}`
  };
  return { admin, customer };
}

class ResendError extends Error {
  constructor(status, body) {
    super(`Resend ${status}: ${body.message || body.name || 'unknown error'}`);
    this.status = status;
    this.code = classify(status, body);
  }
}
// Resend 오류를 화면에 보여줘도 안전한 짧은 코드로 분류 (원문에는 계정 이메일이 들어 있을 수 있어 노출하지 않음)
function classify(status, b) {
  const m = `${b.name || ''} ${b.message || ''}`;
  if (/domain is not verified|verify (a|your) domain on/i.test(m) && !/testing emails/i.test(m)) return 'domain_not_verified';
  if (/only send testing emails/i.test(m)) return 'testing_recipient_only';
  if (/invalid_from_address|invalid `?from`?/i.test(m)) return 'invalid_from';
  if (/api key|api_key/i.test(m) || status === 401) return 'invalid_api_key';
  if (status === 429) return 'rate_limited';
  return 'resend_error';
}
const DEFAULT_FROM = 'DIRECT INKJET <no-reply@direct-inkjet.com>'; // COMPLAINT_FROM이 비어 있을 때 (Resend 인증 도메인)
const FALLBACK_FROM = 'DIRECT INKJET <onboarding@resend.dev>';      // 위 주소도 실패할 때
const unquote = v => String(v ?? '').trim().replace(/^(['"])(.*)\1$/, '$2').trim();
const addrOf = from => (from.match(/<([^>]+)>/)?.[1] || from).trim();

async function send(apiKey, email, fetchImpl) {
  const r = await fetchImpl(RESEND_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(email)
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new ResendError(r.status, j);
  return j;
}

export default async function handler(req, res, fetchImpl = globalThis.fetch) {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'Method Not Allowed' }); }

  // 환경 변수에 실수로 들어간 공백·따옴표 제거
  const env = process.env;
  const apiKey = unquote(env.RESEND_API_KEY);
  const to = unquote(env.COMPLAINT_TO || env.COMPLIAINT_TO).split(',').map(unquote).filter(Boolean);
  let fromRaw = unquote(env.COMPLAINT_FROM);
  if (/@resend\.dev>?$/i.test(fromRaw)) fromRaw = ''; // Resend 테스트 주소는 고객에게 보낼 수 없으므로 인증 도메인 기본값 사용
  const from = !fromRaw ? DEFAULT_FROM : fromRaw.includes('<') ? fromRaw : `DIRECT INKJET <${fromRaw}>`; // 받은편지함에 "DIRECT INKJET"로 표시
  if (!apiKey || !to.length) {
    console.error('RESEND_API_KEY / COMPLAINT_TO 환경 변수가 설정되지 않았습니다.');
    return res.status(500).json({ error: '메일 설정이 완료되지 않았습니다. CIJ@CIJKOREA.COM으로 연락해 주세요.', code: 'missing_env' });
  }

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = null; } }

  const id = makeId();
  // 스팸 방지: 사람에게는 보이지 않는 입력란(website)이 채워져 있으면 발송하지 않고 성공처럼 응답
  if (body && clean(body.website, 200)) return res.status(200).json({ id, notified: false });

  const { data, error } = validate(body);
  if (error) return res.status(400).json({ error });

  // 1) 담당자 알림 메일. 보내는 주소의 도메인이 Resend에서 인증되지 않았으면
  //    Resend 기본 주소(onboarding@resend.dev)로 한 번 더 시도합니다.
  let usedFrom = from;
  try {
    await send(apiKey, buildEmails(data, id, usedFrom, to).admin, fetchImpl);
  } catch (e) {
    console.error('담당자 메일 발송 실패:', e.message);
    let final = e; const attempts = [e.code];
    if (['domain_not_verified', 'invalid_from'].includes(e.code) && usedFrom !== FALLBACK_FROM) {
      usedFrom = FALLBACK_FROM;
      try { await send(apiKey, buildEmails(data, id, usedFrom, to).admin, fetchImpl); final = null; console.warn(`COMPLAINT_FROM(${addrOf(from)})을 쓸 수 없어 ${addrOf(FALLBACK_FROM)}로 보냈습니다. Resend에서 도메인을 인증하세요.`); }
      catch (e2) { console.error('기본 주소로 재시도 실패:', e2.message); final = e2; attempts.push(e2.code); }
    }
    if (final) return res.status(502).json({ error: '문의 접수 중 오류가 발생했습니다. 잠시 후 다시 시도하거나 CIJ@CIJKOREA.COM으로 연락해 주세요.', code: final.code || 'resend_error', attempts, fromDomain: addrOf(from).split('@')[1] || '' });
  }

  // 2) 고객 안내 메일. 담당자 메일은 이미 발송됨 → 실패해도 접수는 성공으로 처리
  //    인증되지 않은 기본 주소로는 다른 사람에게 보낼 수 없으므로 시도하지 않습니다.
  let notified = false, notifyCode;
  if (data.notify) {
    if (usedFrom === FALLBACK_FROM && from !== FALLBACK_FROM) notifyCode = 'domain_not_verified';
    else {
      const { customer } = buildEmails(data, id, usedFrom, to);
      customer.reply_to = addrOf(from); // 고객이 답장하면 COMPLAINT_FROM 주소로
      try { await send(apiKey, customer, fetchImpl); notified = true; }
      catch (e) { console.error('고객 안내 메일 발송 실패:', e.message); notifyCode = e.code; }
    }
  }
  return res.status(200).json({ id, notified, ...(notifyCode ? { notifyCode } : {}), ...(usedFrom !== from ? { fromFallback: true } : {}) });
}
