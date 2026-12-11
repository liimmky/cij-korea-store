/* =========================================================
   DIRECT INKJET — 프론트엔드 데모 애플리케이션
   - 데이터는 브라우저 localStorage 에 저장됩니다 (서버 없이 테스트 가능)
   - 실제 운영 시: 회원/주문/결제 로직을 서버 API + PG 연동으로 교체
   ========================================================= */
(() => {
  'use strict';

  /* ---------------- Storage ---------------- */
  const K = { ver: 'cijk_ver', products: 'cijk_products', users: 'cijk_users', session: 'cijk_session', cart: 'cijk_cart', orders: 'cijk_orders', quotes: 'cijk_quotes' };
  const LS = {
    get(k, d = null) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
  };
  // 데모용 단순 해시 (실서비스에서는 서버에서 bcrypt/argon2 사용)
  const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h) ^ s.charCodeAt(i); return 'h' + (h >>> 0).toString(36); };

  function seed(force = false) {
    if (!force && LS.get(K.ver) === window.SEED_VERSION) return;
    const products = JSON.parse(JSON.stringify(window.SEED_PRODUCTS));
    LS.set(K.products, products);
    if (!LS.get(K.users)) LS.set(K.users, []);
    if (!LS.get(K.orders)) LS.set(K.orders, []);
    if (!LS.get(K.quotes)) LS.set(K.quotes, []);
    LS.set(K.cart, []);
    LS.set(K.ver, window.SEED_VERSION);
    if (force) localStorage.removeItem(K.session);
  }

  /* ---------------- Data access ---------------- */
  const products = () => LS.get(K.products, []);
  const getProduct = id => products().find(p => p.id === id);
  const saveProducts = list => LS.set(K.products, list);
  const users = () => LS.get(K.users, []);
  const orders = () => LS.get(K.orders, []);
  const quotes = () => LS.get(K.quotes, []);
  const cart = () => LS.get(K.cart, []);
  const saveCart = c => { LS.set(K.cart, c); updateCartCount(); };
  const me = () => { const s = LS.get(K.session); return s ? users().find(u => u.id === s) : null; };
  const isAdmin = () => me()?.role === 'admin';

  const MODEL = {};
  window.MANUFACTURERS.forEach(m => m.models.forEach(md => { MODEL[md.id] = { ...md, mfr: m.id, mfrName: m.name }; }));
  const TECH = Object.fromEntries(window.TECHS.map(t => [t.id, t]));
  const CAT = Object.fromEntries(window.CATEGORIES.map(c => [c.id, c]));
  const modelLabel = id => MODEL[id] ? `${MODEL[id].mfrName} ${MODEL[id].name}` : id;

  /* ---------------- Utils ---------------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const won = n => '₩' + Math.round(n).toLocaleString('ko-KR');
  const fdate = (iso, time = false) => { const d = new Date(iso); const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())}` + (time ? ` ${p(d.getHours())}:${p(d.getMinutes())}` : ''); };
  const formData = f => Object.fromEntries(new FormData(f).entries());
  const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const ymd = () => { const d = new Date(); return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`; };

  /* ---------------- Pricing ---------------- */
  const TIERS = [];
  const tierRate = q => (TIERS.find(t => q >= t.min) || { rate: 0 }).rate;
  const FREE_SHIP = 500000, SHIP_FEE = 0;
  function calc(lines) {
    let subtotal = 0, discount = 0;
    lines.forEach(l => { const s = l.price * l.qty; subtotal += s; discount += Math.round(s * tierRate(l.qty)); });
    const net = subtotal - discount;
    const shipping = net === 0 || net >= FREE_SHIP ? 0 : SHIP_FEE;
    const vat = Math.round((net + shipping) * 0.1);
    return { subtotal, discount, net, shipping, vat, total: net + shipping + vat };
  }
  const cartLines = () => cart().map(c => { const p = getProduct(c.pid); return p ? { pid: p.id, name: p.name, partNo: p.partNo, price: p.price, qty: c.qty, p } : null; }).filter(Boolean);

  /* ---------------- Icons ---------------- */
  const ic = (name, size = 22) => {
    const P = {
      search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
      cart: '<path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2"/><circle cx="10" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/>',
      user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
      doc: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
      menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
      truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
      receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
      shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
      headset: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
      percent: '<path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
      drop: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>',
      flask: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/>',
      cartridge: '<rect x="6" y="3" width="12" height="15" rx="2"/><path d="M9 18v3h6v-3M9 7h6"/>',
      spray: '<rect x="7" y="8" width="10" height="13" rx="2"/><path d="M10 8V5h4v3M14 5h3M18 3v1M20 5h1M18 7v-.5"/>',
      gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
      box: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>',
      logout: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
      refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
      x: '<path d="M6 6l12 12M18 6 6 18"/>',
      filter: '<path d="M4 5h16l-6 8v6l-4-2v-4z"/>',
      chev: '<path d="m9 6 6 6-6 6"/>',
      chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
      mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'
    };
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ''}</svg>`;
  };
  const fallbackLogo = `<svg width="24" height="24" viewBox="0 0 40 40"><circle cx="11" cy="20" r="5.5" fill="#6fa1ff"/><circle cx="23" cy="20" r="4" fill="#fff"/><circle cx="32" cy="20" r="2.6" fill="#fff" opacity=".6"/></svg>`;

  /* ---------------- Product illustrations (SVG) ---------------- */
  const INK = { black: '#1d2330', white: '#ffffff', blue: '#2a5bd7', yellow: '#f2c230', red: '#d23a3a', uv: '#7b4dff', clear: '#8fbbe6', part: '#7d8aa0' };
  const logoMark = `<img src="https://www.cijkorea.com/superboard/data/siteconfig/2023041817485216818077322075.png" alt="CIJ KOREA" style="width:100%;height:100%;object-fit:contain;background:white" onerror="this.style.display='none';this.nextElementSibling.style.display='inline'"><span style="display:none;color:white;font-size:10px;font-weight:bold">CIJ</span>`;
  function shapeOf(p) {
    if (p.shape) return p.shape;
    const map = { p303: 'box', p304: 'spray', p701: 'filter', p703: 'filter', p704: 'box', p802: 'jug', p801: 'box' };
    if (map[p.id]) return map[p.id];
    return { ink: 'bottle', makeup: 'bottle', cartridge: 'cartridge', cleaning: 'jug', parts: 'gear', etc: 'box' }[p.category] || 'bottle';
  }
  function productSvg(p) {
    if (p.image && /^(https:\/\/|assets\/)/.test(p.image)) return `<div style="width:100%;height:100%;display:grid;place-items:center"><img src="${esc(p.image)}" alt="${esc(p.name)}" style="max-width:100%;max-height:170px;object-fit:contain" onerror="this.style.display='none'"><small>${p.imageKind === 'original' ? '제품 사진' : '제품군 참고 이미지'}</small></div>`;
    if (p.review) {
      const brand = p.name.startsWith('DIRECT-JET') ? 'DIRECT-JET' : p.name.startsWith('REA JET') ? 'REA JET' : p.name.startsWith('ROTTWEIL') ? 'ROTTWEIL' : p.name.startsWith('REINER') ? 'REINER' : p.name.startsWith('UBS') ? 'UBS' : 'CIJ KOREA';
      const cartridge = p.category === 'cartridge';
      const liquid = ['ink','makeup','cleaning'].includes(p.category);
      const color = p.color === 'white' ? '#e4e7eb' : p.color === 'red' ? '#b91c1c' : p.color === 'blue' ? '#1d4ed8' : '#252b34';
      const art = cartridge ? '<path d="M56 30H131L146 12H169V112L151 130H56Z" fill="#252b34" stroke="#111827" stroke-width="2"/><path d="M146 12H169V40H146Z" fill="#414b59"/><rect x="44" y="94" width="18" height="34" rx="3" fill="#c59a54"/><rect x="67" y="48" width="83" height="64" rx="5" fill="white"/>' : liquid ? '<rect x="86" y="13" width="48" height="22" rx="4" fill="#374151"/><path d="M69 38Q69 31 86 31H134Q151 31 151 38L169 57V133H51V57Z" fill="#e5e7eb" stroke="#aab4c1" stroke-width="2"/><rect x="65" y="65" width="90" height="54" rx="4" fill="white"/>' : '<rect x="62" y="39" width="96" height="85" rx="10" fill="#e5e7eb" stroke="#94a3b8" stroke-width="2"/><path d="M80 65H140M80 80H140M80 95H122" stroke="#64748b" stroke-width="4"/>';
      return `<div style="width:100%;text-align:center;padding:8px"><svg viewBox="0 0 220 155" style="width:100%;max-height:145px" role="img" aria-label="상품 형태 참고 일러스트"><ellipse cx="110" cy="139" rx="70" ry="6" fill="#dbe2ea"/>${art}${cartridge || liquid ? `<text x="110" y="${cartridge?68:83}" text-anchor="middle" font-size="10" font-weight="bold" fill="#b91c1c">${esc(brand)}</text><rect x="85" y="${cartridge?82:94}" width="50" height="9" rx="2" fill="${color}"/>` : ''}</svg><div style="font-size:11px;color:#64748b">형태 참고 일러스트 · 실제 사진 아님</div></div>`;
    }
    const c = INK[p.color] || INK.black;
    const stroke = p.color === 'white' ? ' stroke="#b8c2d0" stroke-width="1.5"' : '';
    const part = esc(String(p.partNo || '').slice(0, 12));
    const shadow = '<ellipse cx="60" cy="133" rx="40" ry="5" fill="#0b2545" opacity=".08"/>';
    const label = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="10" fill="#0b2545"/><text x="${x + w / 2}" y="${y + 7.2}" font-size="6.2" font-weight="700" fill="#fff" text-anchor="middle" font-family="Arial,sans-serif" letter-spacing=".4">CIJ KOREA</text>`;
    const pn = (y) => `<text x="60" y="${y}" font-size="5.8" fill="#13315c" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700">${part}</text>`;
    let body = '';
    switch (shapeOf(p)) {
      case 'bottle':
        body = `<rect x="46" y="8" width="28" height="15" rx="3" fill="#0b2545"/><rect x="50" y="22" width="20" height="9" fill="#1d4477"/>
          <path d="M28 46q0-15 16-15h32q16 0 16 15v78q0 7-7 7H35q-7 0-7-7z" fill="${p.category === 'makeup' ? '#e2edf9' : '#f1f4f8'}" stroke="#c9d2df" stroke-width="1.2"/>
          ${p.category === 'makeup' ? '<path d="M29 70h62v54q0 6-6 6H35q-6 0-6-6z" fill="#bcd6f2" opacity=".7"/>' : ''}
          <rect x="34" y="56" width="52" height="56" rx="3" fill="#fff" stroke="#dde3ec"/>${label(34, 56, 52)}
          <circle cx="60" cy="83" r="10" fill="${c}"${stroke}/>${pn(104)}`;
        break;
      case 'cartridge':
        body = `<rect x="32" y="14" width="56" height="100" rx="7" fill="#2b3240"/><rect x="32" y="14" width="56" height="12" rx="6" fill="#3a4354"/>
          <rect x="38" y="32" width="44" height="52" rx="3" fill="#fff"/>${label(38, 32, 44)}
          <rect x="38" y="66" width="44" height="18" fill="${c}"${stroke}/>${pn(60)}
          <rect x="42" y="92" width="36" height="14" rx="2" fill="#454f62"/><g fill="#c9a24a"><rect x="45" y="95" width="4" height="8"/><rect x="52" y="95" width="4" height="8"/><rect x="59" y="95" width="4" height="8"/><rect x="66" y="95" width="4" height="8"/></g>
          <rect x="44" y="114" width="32" height="9" rx="2" fill="#c9a24a"/>`;
        break;
      case 'spray':
        body = `<rect x="52" y="8" width="16" height="10" rx="2" fill="#2f6fdf"/><rect x="47" y="17" width="26" height="12" rx="4" fill="#0b2545"/>
          <rect x="38" y="28" width="44" height="100" rx="8" fill="#e8edf4" stroke="#c9d2df"/>
          <rect x="38" y="48" width="44" height="58" fill="#fff" stroke="#dde3ec"/>${label(38, 48, 44)}
          <path d="M42 70h36M42 76h28" stroke="#9fb0c8" stroke-width="2"/>${pn(96)}`;
        break;
      case 'jug':
        body = `<rect x="66" y="10" width="18" height="12" rx="3" fill="#0b2545"/>
          <path d="M26 34q0-12 12-12h20l6-4h22q8 0 8 8v100q0 6-6 6H32q-6 0-6-6z" fill="#eef3f8" stroke="#c9d2df" stroke-width="1.2"/>
          <path d="M34 26h22v10H34z" fill="none" stroke="#c9d2df" stroke-width="5" stroke-linejoin="round"/>
          <path d="M27 80h66v46q0 5-5 5H32q-5 0-5-5z" fill="${c}" opacity=".35"/>
          <rect x="34" y="56" width="52" height="50" rx="3" fill="#fff" stroke="#dde3ec"/>${label(34, 56, 52)}
          <path d="M40 76h40M40 82h30" stroke="#9fb0c8" stroke-width="2"/>${pn(98)}`;
        break;
      case 'filter':
        body = `<ellipse cx="60" cy="26" rx="28" ry="9" fill="#1d4477"/><rect x="32" y="26" width="56" height="88" fill="#d9e1ec"/>
          <g stroke="#aebbd0" stroke-width="2">${Array.from({ length: 9 }, (_, i) => `<line x1="${36 + i * 6}" y1="36" x2="${36 + i * 6}" y2="104"/>`).join('')}</g>
          <rect x="32" y="26" width="56" height="10" fill="#0b2545"/><rect x="32" y="104" width="56" height="10" fill="#0b2545"/>
          <ellipse cx="60" cy="114" rx="28" ry="9" fill="#0b2545"/><ellipse cx="60" cy="26" rx="10" ry="3.5" fill="#071a33"/>
          <rect x="40" y="58" width="40" height="22" rx="2" fill="#fff"/><text x="60" y="67" font-size="5.6" font-weight="700" fill="#0b2545" text-anchor="middle" font-family="Arial">CIJ KOREA</text>${pn(76)}`;
        break;
      case 'gear':
        body = `<g transform="translate(60 68)">${Array.from({ length: 10 }, (_, i) => `<rect x="-6" y="-50" width="12" height="16" rx="2" fill="#5d6b82" transform="rotate(${i * 36})"/>`).join('')}
          <circle r="38" fill="#7d8aa0"/><circle r="28" fill="#a7b3c6"/><circle r="11" fill="#f5f7fa" stroke="#5d6b82" stroke-width="3"/></g>
          <rect x="30" y="112" width="60" height="16" rx="3" fill="#0b2545"/><text x="60" y="123" font-size="6.4" font-weight="700" fill="#fff" text-anchor="middle" font-family="Arial">${part}</text>`;
        break;
      default: // box
        body = `<path d="M60 16 100 34v66l-40 20-40-20V34z" fill="#1d4477"/><path d="M20 34 60 52l40-18-40-18z" fill="#2c5a96"/><path d="M60 52v68l40-20V34z" fill="#13315c"/>
          <path d="M40 25 80 43v14l-6 3V46L34 28z" fill="#cfd9e8" opacity=".9"/>
          <g transform="translate(24 62) skewY(26.5)"><rect width="32" height="22" fill="#fff" opacity=".95"/><text x="16" y="9" font-size="4.8" font-weight="700" fill="#0b2545" text-anchor="middle" font-family="Arial">CIJ KOREA</text><text x="16" y="16" font-size="4" fill="#13315c" text-anchor="middle" font-family="Arial">${part}</text></g>`;
    }
    return `<svg viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(p.name)}">${shadow}${body}</svg>`;
  }

  /* ---------------- Toast / modal ---------------- */
  function toast(msg, link) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<span>${esc(msg)}</span>${link ? `<a href="${link.href}">${esc(link.text)}</a>` : ''}`;
    $('#toasts').appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }
  function openModal({ title, body, foot = '', wide = false }) {
    $('#modal-root').innerHTML = `<div class="modal-backdrop" data-act="modal-bg"><div class="modal" style="${wide ? 'max-width:820px' : ''}" role="dialog" aria-modal="true">
      <div class="modal-head"><h3>${title}</h3><button class="x-btn" data-act="modal-close" aria-label="닫기">×</button></div>
      <div class="modal-body">${body}</div>${foot ? `<div class="modal-foot">${foot}</div>` : ''}</div></div>`;
  }
  const closeModal = () => { $('#modal-root').innerHTML = ''; };

  /* ---------------- Router ---------------- */
  let R = { path: '/', parts: [], q: {} };
  function parseHash() {
    const h = decodeURIComponent(location.hash.slice(1)) || '/';
    const [path, qs] = h.split('?');
    return { path, parts: path.split('/').filter(Boolean), q: Object.fromEntries(new URLSearchParams(qs || '')) };
  }
  const buildHash = (path, q = {}) => { const qs = new URLSearchParams(Object.entries(q).filter(([, v]) => v !== '' && v != null)).toString(); return '#' + path + (qs ? '?' + qs : ''); };
  const go = (path, q) => { location.hash = buildHash(path, q); };

  let lastPath = null, heroTimer = null;
  function render() {
    R = parseHash();
    clearInterval(heroTimer);
    closeModal();
    renderHeader();
    let html = '';
    try { html = route(R); } catch (err) { console.error(err); html = `<div class="container section"><div class="empty"><strong>페이지를 표시할 수 없습니다.</strong>${esc(err.message)}</div></div>`; }
    if (html == null) return; // redirected
    $('#app').innerHTML = html;
    afterRender();
    if (R.path !== lastPath) { window.scrollTo(0, 0); lastPath = R.path; }
    $('#drawer').classList.remove('open');
    document.title = (pageTitle ? pageTitle + ' | ' : '') + 'DIRECT INKJET';
  }

  const CPQ = {
    TIJ: ['DIRECT-JET 기본형','DIRECT-JET OEM 통합형'],
    CIJ: ['ROTTWEIL I-JET','DIRECT-JET DZ (협의)'],
    DOD: ['REA JET DOD 2.0'],
    PIEZO: ['REA JET UP','UBS HRX','DIRECT-JET D-541 (협의)'],
    ST: ['REA JET ST / STF','REA JET EDS'],
    LASER: ['DIRECT-JET 레이저 (협의)'],
    HANDHELD: ['REINER 1025 sense','DIRECT-JET Hand-Jet'],
    LABELER: ['APL 35Si','APL 38s']
  };
  function viewConfigurator() {
    pageTitle = '장비 맞춤 견적';
    const tech = Object.hasOwn(CPQ,R.q.tech) ? R.q.tech : 'TIJ';
    const field = (label,name,options) => `<div class="field"><label>${label}</label><select class="input" name="${name}" required>${options.map(o=>`<option>${esc(o)}</option>`).join('')}</select></div>`;
    const extra = {TIJ:['카트리지형','벌크형 검토'],CIJ:['일반 잉크','안료 잉크 검토'],DOD:['대문자','점·라인'],PIEZO:['단색','컬러 검토'],ST:['점 마킹','라인 마킹'],LASER:['파이버 검토','CO2 검토','UV 검토'],HANDHELD:['수동','스캔 연동'],LABELER:['박스','팔레트']}[tech];
    return `<div class="container section"><h1>장비 맞춤 견적</h1><p class="muted">기술방식 → 기본 장비 → 인쇄 조건 → 옵션 → 기업 정보. 가격은 공개하지 않으며 담당자가 검토 후 회신합니다.</p><div class="card"><div class="card-body"><h3>01 기술방식 선택</h3><div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 24px">${Object.keys(CPQ).map(t=>`<a class="btn ${t===tech?'':'outline'}" href="#/configure?tech=${t}">${t}</a>`).join('')}</div><form data-submit="configure"><h3>02 기본 장비 및 인쇄 조건</h3><div class="grid-2">${field('기본 장비','model',CPQ[tech])}${field('기술 옵션','variant',extra)}${field('인쇄 소재','material',['미정 / 상담 필요','종이·박스','플라스틱·필름','금속','유리','고무','기타'])}${field('인쇄 내용','content',['문자·날짜','바코드·QR','로고·이미지','복합'])}<div class="field"><label>인쇄 높이 / 폭 (mm)</label><input class="input" name="width" placeholder="미정 가능"></div><div class="field"><label>라인 속도 (m/min)</label><input class="input" name="speed" placeholder="미정 가능"></div></div><h3>03 설치 및 추가 옵션</h3><div style="display:grid;gap:8px;margin:12px 0">${['센서·엔코더','브라켓·스탠드','PLC / MES 연동','비전 검사','현장 설치·시운전','샘플 테스트'].map(o=>`<label class="check"><input type="checkbox" name="option" value="${o}"> ${o}</label>`).join('')}</div><div class="field"><label>수량</label><input class="input" type="number" min="1" max="999" name="qty" value="1" required></div><h3>04 기업 정보</h3><div class="grid-2"><div class="field"><label>회사명 *</label><input class="input" name="company" required maxlength="100"></div><div class="field"><label>담당자 *</label><input class="input" name="name" required maxlength="80"></div><div class="field"><label>업무 이메일 *</label><input class="input" type="email" name="email" required maxlength="150"></div><div class="field"><label>연락처 *</label><input class="input" type="tel" name="phone" required maxlength="40"></div></div><div class="field"><label>추가 요청사항</label><textarea class="input" name="memo" maxlength="1000"></textarea></div><label class="check"><input type="checkbox" required> 입력 내용을 이메일로 CIJ KOREA에 전달하는 데 동의합니다.</label><p class="small muted">현재는 이메일 작성 단계입니다. 자동 산출·회원 인증·발송 서버 연동 전이며, 이메일 앱에서 직접 발송해야 접수됩니다. 선택 옵션은 기술 검토 후 확정됩니다.</p><button class="btn lg" type="submit">구성 내역 이메일로 문의</button></form></div></div></div>`;
  }
  let pageTitle = '';
  function route(r) {
    const [a, b] = r.parts;
    pageTitle = '';
    switch (a) {
      case undefined: return viewHome();
      case 'products': return viewProducts(r.q);
      case 'equipment': return viewEquipment();
      case 'configure': return viewConfigurator();
      case 'product': return viewDetail(b);
      case 'cart': return viewCart();
      case 'checkout': return viewCheckout(r.q);
      case 'complete': return viewComplete(b);
      case 'payment': return viewPayment();
      case 'quote': return viewQuote(r.q);
      case 'login': return viewLogin(r.q);
      case 'signup': return viewSignup();
      case 'mypage': return viewMypage(b || 'orders');
      case 'admin': return viewAdmin(b || 'dashboard', r.q);
      default: return `<div class="container section"><div class="empty"><strong>페이지를 찾을 수 없습니다.</strong><a class="btn outline" href="#/">홈으로</a></div></div>`;
    }
  }
  const requireLogin = () => { if (!me()) { location.replace(buildHash('/login', { return: location.hash.slice(1) })); return true; } return false; };

  /* ---------------- Header / footer ---------------- */
  function renderHeader() {
    const u = me();
    const count = cart().reduce((s, c) => s + c.qty, 0);
    const navOn = (cond) => cond ? 'active' : '';
    const t = R.q.tech, isList = R.parts[0] === 'products';
    $('#header').innerHTML = `
      ${isAdmin() ? `<div class="admin-bar"><div class="container"><span>관리자 모드로 접속 중입니다.</span><a class="btn sm accent" href="#/admin">관리자 페이지</a></div></div>` : ''}
      <div style="background:#fff3cd;color:#664d03;padding:8px;text-align:center;font-size:13px">개편 검토용 · 임시 가격(VAT 별도) · 실제 주문/결제 불가 · 문의 CIJ@CIJKOREA.COM</div><div class="topbar"><div class="container">
        <span class="hide-m">산업용 잉크젯 소모품 B2B 전문몰 · 선입금 확인 후 매주 화요일 출고</span>
        <div class="links">
          ${u ? `<span>${esc(u.company)} <b style="color:#fff">${esc(u.name)}</b>님</span><a href="#/mypage">마이페이지</a><a href="#" data-act="logout">로그아웃</a>`
              : `<a href="#/login">로그인</a><a href="#/signup">회원가입</a>`}
          <a href="#" class="hide-m" data-act="inquiry">1:1 문의</a><a href="#/quote" class="hide-m">견적요청</a><a href="#" class="hide-m" data-act="cs">고객센터</a>
        </div>
      </div></div>
      <header class="site-header">
        <div class="container header-main">
          <button class="icon-btn menu-toggle" data-act="drawer" aria-label="메뉴">${ic('menu', 24)}</button>
          <a class="logo" href="#/"><span class="logo-mark">${logoMark}</span><span class="logo-text"><strong>DIRECT INKJET</strong><span>무라벨 직인쇄 · CIJ KOREA</span></span></a>
          <form class="search" data-submit="search" role="search">
            <select name="field" aria-label="검색 범위">
              <option value="">통합검색</option><option value="part" ${R.q.field === 'part' ? 'selected' : ''}>품번</option><option value="model" ${R.q.field === 'model' ? 'selected' : ''}>장비모델</option>
            </select>
            <input name="q" value="${esc(isList ? R.q.q || '' : '')}" placeholder="제품명, 품번, 장비 모델 검색" aria-label="검색어">
            <button aria-label="검색">${ic('search', 20)}</button>
          </form>
          <div class="header-actions">
            <a class="icon-btn hide-xs" href="#/quote">${ic('doc')}<span class="lbl">견적요청</span></a>
            <a class="icon-btn" href="${u ? (u.role === 'admin' ? '#/admin' : '#/mypage') : '#/login'}">${ic('user')}<span class="lbl">${u ? (u.role === 'admin' ? '관리자' : '마이페이지') : '로그인'}</span></a>
            <a class="icon-btn" href="#/cart">${ic('cart')}<span class="lbl">장바구니</span><span class="count" id="cart-count" ${count ? '' : 'style="display:none"'}>${count}</span></a>
          </div>
        </div>
        <nav class="nav"><div class="container">
          <a href="#/products" class="${navOn(isList && !t && !R.q.cat)}">전체상품</a>
          ${window.TECHS.map(x => `<a href="#/products?tech=${x.id}" class="${navOn(isList && t === x.id)}">${x.name}</a>`).join('')}
          <span class="sep"></span>
          <a href="#/products?cat=parts" class="${navOn(isList && R.q.cat === 'parts')}">유지보수 부품</a>
          <a href="#/products?cat=cleaning" class="${navOn(isList && R.q.cat === 'cleaning')}">세척액</a>
          <a href="#/equipment" class="${navOn(R.parts[0] === 'equipment')}">장비 모델로 찾기</a><a href="#/configure">장비 맞춤 견적</a>
          <a href="#/quote" class="nav-quote ${navOn(R.parts[0] === 'quote')}">${ic('doc', 16)}&nbsp;견적 요청</a>
        </div></nav>
      </header>`;
    $('#drawer').innerHTML = `<div class="dim" data-act="drawer-close"></div><div class="panel">
      <div class="panel-head"><strong style="font-size:17px">DIRECT INKJET</strong><div class="small" style="color:#b7c4d8;margin-top:4px">${u ? `${esc(u.company)} ${esc(u.name)}님` : '로그인 후 B2B 혜택을 이용하세요'}</div></div>
      <div class="grp">기술방식별</div>
      <a href="#/products">전체상품</a>${window.TECHS.map(x => `<a href="#/products?tech=${x.id}">${x.name} <span class="muted small">${x.full}</span></a>`).join('')}
      <div class="grp">바로가기</div>
      <a href="#/equipment">장비 모델로 찾기</a><a href="#/products?cat=parts">유지보수 부품</a><a href="#/products?cat=cleaning">세척액</a><a href="#/quote">견적 요청</a><a href="#" data-act="inquiry">1:1 문의하기</a><a href="#/cart">장바구니</a>
      <div class="grp">계정</div>
      ${u ? `<a href="#/mypage">마이페이지 · 주문내역</a>${u.role === 'admin' ? '<a href="#/admin">관리자 페이지</a>' : ''}<a href="#" data-act="logout">로그아웃</a>` : '<a href="#/login">로그인</a><a href="#/signup">회원가입</a>'}
    </div>`;
  }
  function updateCartCount() {
    const el = $('#cart-count'); if (!el) return;
    const n = cart().reduce((s, c) => s + c.qty, 0);
    el.textContent = n; el.style.display = n ? '' : 'none';
  }
  function renderFooter() {
    $('#footer').innerHTML = `<div class="site-footer"><div class="container">
      <div class="footer-grid">
        <div><div style="display:flex;align-items:center;gap:10px;margin-bottom:12px"><span class="logo-mark" style="width:34px;height:34px">${logoMark}</span><strong style="color:#fff;font-size:17px">DIRECT INKJET</strong></div>
          <p style="margin:0;max-width:320px">산업용 잉크젯 프린터 잉크, 카트리지, 세척액, 유지보수 부품을 공급하는 CIJ KOREA의 B2B 전문 쇼핑몰입니다.</p></div>
        <div><h5>쇼핑 안내</h5>${window.TECHS.map(t => `<a href="#/products?tech=${t.id}">${t.name} 소모품</a>`).join('')}<a href="#/equipment">장비 모델로 찾기</a></div>
        <div><h5>고객 서비스</h5><a href="#/quote">견적 요청</a><a href="#/mypage">주문·배송 조회</a><a href="#" data-act="inquiry">1:1 문의하기</a><a href="#" data-act="cs">기술 지원 안내</a><a href="#/signup">사업자 회원가입</a></div>
        <div><h5>고객센터</h5><div class="cs">031-378-3045</div><div>평일 09:00 – 18:00 (점심 12:00 – 13:00)</div><div>토·일·공휴일 휴무</div></div>
      </div>
      <div class="footer-bottom"><a href="https://www.cijkorea.com/" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline">CIJ KOREA 공식 홈페이지</a><br>
        상호: ㈜씨.아이.제이코리아 (CIJ KOREA) &nbsp;|&nbsp; 대표: 임진홍 &nbsp;|&nbsp; 사업자등록번호: 135-81-36517 &nbsp;|&nbsp; 통신판매업 정보: 확인 예정<br>
        주소: (18100) 경기도 오산시 서랑로 36 (서랑동) &nbsp;|&nbsp; 이메일: CIJ@CIJKOREA.COM &nbsp;|&nbsp; 팩스: 031-378-3046<br>
        <span style="color:#6c7d97">© 2026 CIJ KOREA. All rights reserved. · 제품군 및 가격은 검토용이며 실제 호환성은 담당자 확인이 필요합니다.</span>
      </div>
    </div></div>`;
  }

  /* ---------------- Product card ---------------- */
  function compatText(p, n = 2) {
    const names = p.compat.map(modelLabel);
    if (!names.length) return '범용';
    return names.slice(0, n).map(esc).join(', ') + (names.length > n ? ` 외 ${names.length - n}종` : '');
  }
  function stockText(p) {
    if (p.stock <= 0) return '<span class="stock-out">재고 확인 필요 · 견적 문의</span>';
    if (p.stock < 20) return `<span class="stock-low">재고 ${p.stock}${esc(p.unit)} 남음</span>`;
    return '';
  }
  const badges = p => `<span class="badge tech-${esc(p.tech)}">${esc(p.tech)}</span>${p.badge === 'BEST' ? '<span class="badge hot">BEST</span>' : ''}${p.badge === 'NEW' ? '<span class="badge new">NEW</span>' : ''}`;
  function card(p) {
    return `<article class="product-card">
      <a class="pc-img" href="#/product/${p.id}"><div class="badges">${badges(p)}</div>${productSvg(p)}</a>
      <div class="pc-body">
        <div class="pc-part mono">${esc(p.partNo)} · ${esc(CAT[p.category]?.name || '')}</div>
        <a class="pc-name" href="#/product/${p.id}">${esc(p.name)}</a>
        <div class="pc-compat"><b>호환</b> ${compatText(p)}</div>
        <div class="pc-price"><strong>${won(p.price)}</strong><span>VAT 별도</span></div>
        ${stockText(p)}
        <div class="pc-actions">
          <button class="btn sm" data-act="add" data-pid="${p.id}" ${p.stock <= 0 && !p.review ? 'disabled' : ''}>${ic('cart', 16)} 담기</button>
          <a class="btn sm outline" href="#/product/${p.id}">상세</a>
        </div>
      </div></article>`;
  }

  /* ---------------- Views: Home ---------------- */
  function finderForm(q = {}) {
    const models = q.mfr ? window.MANUFACTURERS.find(m => m.id === q.mfr)?.models || [] : [];
    return `<form class="finder" data-submit="finder">
      <div class="finder-title"><strong>내 장비에 맞는 소모품 찾기</strong><span>제조사와 모델을 선택하세요</span></div>
      <div class="field"><label for="f-mfr">제조사</label><select class="input" id="f-mfr" name="mfr" data-change="finder-mfr">
        <option value="">제조사 선택</option>${window.MANUFACTURERS.map(m => `<option value="${m.id}" ${q.mfr === m.id ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select></div>
      <div class="field"><label for="f-model">장비 모델</label><select class="input" id="f-model" name="model" ${models.length ? '' : 'disabled'}>
        <option value="">${models.length ? '전체 모델' : '제조사를 먼저 선택'}</option>${models.map(m => `<option value="${m.id}" ${q.model === m.id ? 'selected' : ''}>${esc(m.name)} (${m.tech})</option>`).join('')}</select></div>
      <div class="field"><label for="f-q">품번 · 키워드 (선택)</label><input class="input" id="f-q" name="q" placeholder="예: 카트리지, 메이크업, 필터"></div>
      <button class="btn lg accent">${ic('search', 18)} 소모품 찾기</button>
    </form>`;
  }
  function viewHome() {
    const ps = products();
    const featured = ps.filter(p => p.featured).slice(0, 8);
    const byId = id => ps.find(p => p.id === id) || ps[0];
    const art = ids => ids.map(byId).filter(Boolean).map((p, i) => `<div class="art-item" style="width:${i === 1 ? 170 : 130}px">${productSvg(p)}</div>`).join('');
    const slides = [
      { eyebrow: 'INDUSTRIAL INKJET CONSUMABLES', h: '산업용 잉크젯 소모품,<br>장비 모델로 바로 찾으세요', p: 'DIRECT-JET · REA JET · ROTTWEIL · UBS · REINER — 무라벨 직인쇄 전문 소모품 및 교체 부품.', btns: `<a class="btn lg accent" href="#/equipment">장비 모델로 찾기</a><a class="btn lg outline" href="#/products">전체 상품 보기</a>`, art: art(['p201', 'p101', 'p401']) },
      { eyebrow: 'SHIPPING POLICY', h: '선입금 확인 후<br>매주 화요일 정기 출고', p: '공급가 50만원 이상 무료배송, 미만 착불. 모든 상품 가격은 VAT 별도이며 검토용 임시 가격입니다.', btns: `<a class="btn lg accent" href="#/products?sort=featured">추천 상품 보기</a><a class="btn lg outline" href="#/signup">사업자 회원가입</a>`, art: art(['p701', 'p903', 'p303']) },
      { eyebrow: 'QUOTATION REQUEST', h: '정기 구매·대량 발주는<br>견적 요청으로 더 빠르게', p: '품목과 수량을 CIJ@CIJKOREA.COM으로 보내주시면 확인 후 안내드립니다.', btns: `<a class="btn lg accent" href="#/quote">견적 요청하기</a><a class="btn lg outline" href="#" data-act="inquiry">1:1 문의하기</a>`, art: art(['p405', 'p601', 'p502']) }
    ];
    const cats = [['ink', 'drop'], ['makeup', 'flask'], ['cartridge', 'cartridge'], ['cleaning', 'spray'], ['parts', 'gear'], ['etc', 'box']];
    return `
      <section class="hero" aria-label="메인 배너"><div class="bg-grid"></div>
        <div class="hero-slides">${slides.map((s, i) => `<div class="hero-slide ${i === 0 ? 'active' : ''}"><div class="container">
          <div><span class="eyebrow">${s.eyebrow}</span><h1>${s.h}</h1><p>${s.p}</p><div style="display:flex;gap:10px;flex-wrap:wrap">${s.btns}</div></div>
          <div class="hero-art">${s.art}</div></div></div>`).join('')}</div>
        <div class="hero-dots"><div class="container">${slides.map((_, i) => `<button class="${i === 0 ? 'active' : ''}" data-act="slide" data-i="${i}" aria-label="배너 ${i + 1}"></button>`).join('')}</div></div>
      </section>
      <div class="container finder-wrap">${finderForm()}</div>

      <section class="section"><div class="container">
        <div class="section-head"><div><h2>기술방식별 소모품</h2><p>사용 중인 프린터의 인쇄 방식을 선택하세요.</p></div><a class="more-link" href="#/products">전체 보기 →</a></div>
        <div class="tech-grid">${window.TECHS.map(t => `<a class="tech-card" href="#/products?tech=${t.id}">
          <div><div class="t-full">${t.full}</div><div class="t-code">${t.name}</div></div><p>${t.desc}</p>
          <div class="t-foot"><span>${ps.filter(p => p.tech === t.id).length}개 상품</span><span>바로가기 →</span></div></a>`).join('')}</div>
        <div class="cat-strip">${cats.map(([c, i]) => `<a class="cat-chip" href="#/products?cat=${c}"><span class="ic">${ic(i, 26)}</span>${CAT[c].name}</a>`).join('')}</div>
      </div></section>

      <section class="section soft"><div class="container">
        <div class="section-head"><div><h2>추천 상품</h2><p>검토용 상품군 및 임시 가격 (VAT 별도). 실제 공급 여부는 문의해 주세요.</p></div><a class="more-link" href="#/products?sort=featured">더보기 →</a></div>
        <div class="product-grid">${featured.map(card).join('')}</div>
      </div></section>

      <section class="section"><div class="container">
        <div class="section-head"><div><h2>주요 제조사 호환 장비</h2><p>제조사를 선택하면 호환 소모품만 모아 보여드립니다.</p></div><a class="more-link" href="#/equipment">장비 전체 보기 →</a></div>
        <div class="cat-strip">${window.MANUFACTURERS.slice(0, 6).map(m => `<a class="cat-chip" href="#/products?mfr=${m.id}" style="padding:22px 8px"><strong style="font-size:15px">${esc(m.name)}</strong><span class="muted small">${m.models.length}개 모델</span></a>`).join('')}</div>
      </div></section>

      <section class="section soft" style="padding-top:40px;padding-bottom:40px"><div class="container"><div class="benefits">
        <div class="benefit"><span class="ic">${ic('percent')}</span><div><strong>대량 구매 견적</strong><span>수량별 별도 견적</span></div></div>
        <div class="benefit"><span class="ic">${ic('receipt')}</span><div><strong>세금계산서 발행</strong><span>전자세금계산서 발행 요청</span></div></div>
        <div class="benefit"><span class="ic">${ic('truck')}</span><div><strong>화요일 정기 출고</strong><span>선입금 확인 · 50만원 이상 무료배송</span></div></div>
        <div class="benefit"><span class="ic">${ic('headset')}</span><div><strong>기술 지원</strong><span>장비별 소모품 선택·교체 상담</span></div></div>
      </div></div></section>`;
  }

  /* ---------------- Views: Equipment ---------------- */
  function viewEquipment() {
    pageTitle = '장비 모델로 찾기';
    const ps = products();
    return `<div class="page-head"><div class="container"><div class="crumbs"><a href="#/">홈</a> › 장비 모델로 찾기</div><h1>장비 모델로 찾기</h1></div></div>
      <div class="container" style="padding:28px 20px 60px">
        <div class="notice" style="margin-bottom:22px">사용 중인 장비의 모델을 선택하면 검토 대상 소모품을 확인할 수 있습니다. 실제 호환 여부는 담당자 확인이 필요합니다. 목록에 없는 장비는 <a href="#/quote" style="text-decoration:underline">견적 요청</a>으로 문의해 주세요.</div>
        <div style="display:grid;gap:16px">${window.MANUFACTURERS.map(m => `<div class="card"><div class="card-head"><h3>${esc(m.name)}</h3><a class="more-link" href="#/products?mfr=${m.id}">${esc(m.name)} 호환 전체 →</a></div>
          <div class="card-body" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px">
          ${m.models.map(md => { const n = ps.filter(p => p.compat.includes(md.id)).length; return `<a class="filter-opt" href="#/products?mfr=${m.id}&model=${md.id}" style="border:1px solid var(--line);border-radius:8px;padding:12px 14px">
            <span><span class="badge tech-${md.tech}" style="margin-right:6px">${md.tech}</span><b>${esc(md.name)}</b></span><span class="n">${n}개</span></a>`; }).join('')}
          </div></div>`).join('')}</div></div>`;
  }

  /* ---------------- Views: Product list ---------------- */
  function matchQ(p, q, field) {
    const s = q.trim().toLowerCase(); if (!s) return true;
    const models = p.compat.map(id => modelLabel(id).toLowerCase());
    if (field === 'part') return p.partNo.toLowerCase().includes(s);
    if (field === 'model') return models.some(m => m.includes(s));
    return [p.name, p.partNo, CAT[p.category]?.name, p.tech, ...models].some(v => String(v).toLowerCase().includes(s));
  }
  function filterProducts(f, skip = '') {
    return products().filter(p =>
      (skip === 'tech' || !f.tech || p.tech === f.tech) &&
      (skip === 'cat' || !f.cat || f.cat.split(',').includes(p.category)) &&
      (skip === 'mfr' || !f.mfr || p.compat.some(m => MODEL[m]?.mfr === f.mfr)) &&
      (!f.model || p.compat.includes(f.model)) &&
      (!f.instock || p.stock > 0) &&
      (!f.q || matchQ(p, f.q, f.field)));
  }
  function viewProducts(q) {
    let list = filterProducts(q);
    const sorters = {
      featured: (a, b) => (b.featured - a.featured) || a.partNo.localeCompare(b.partNo),
      low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price,
      part: (a, b) => a.partNo.localeCompare(b.partNo), name: (a, b) => a.name.localeCompare(b.name, 'ko')
    };
    list.sort(sorters[q.sort] || sorters.featured);
    const title = q.model ? `${modelLabel(q.model)} 호환 소모품` : q.mfr ? `${window.MANUFACTURERS.find(m => m.id === q.mfr)?.name || ''} 호환 소모품` : q.tech ? `${q.tech} 소모품` : q.cat && !q.cat.includes(',') ? CAT[q.cat]?.name || '전체상품' : q.q ? `'${q.q}' 검색 결과` : '전체상품';
    pageTitle = title;
    const cats = (q.cat || '').split(',').filter(Boolean);
    const techBase = filterProducts(q, 'tech'), catBase = filterProducts(q, 'cat');
    const mfrModels = q.mfr ? window.MANUFACTURERS.find(m => m.id === q.mfr)?.models || [] : [];
    const chips = [];
    if (q.q) chips.push(['q', `검색: ${q.q}`]);
    if (q.tech) chips.push(['tech', `방식: ${q.tech}`]);
    cats.forEach(c => chips.push(['cat:' + c, CAT[c]?.name || c]));
    if (q.mfr) chips.push(['mfr', `제조사: ${window.MANUFACTURERS.find(m => m.id === q.mfr)?.name}`]);
    if (q.model) chips.push(['model', `모델: ${MODEL[q.model]?.name}`]);
    if (q.instock) chips.push(['instock', '재고 보유']);
    return `<div class="page-head"><div class="container"><div class="crumbs"><a href="#/">홈</a> › <a href="#/products">전체상품</a>${q.tech ? ` › ${esc(q.tech)}` : ''}</div><h1>${esc(title)}</h1>
        ${q.tech && TECH[q.tech] ? `<p class="muted" style="margin:6px 0 0">${TECH[q.tech].full} — ${TECH[q.tech].desc}</p>` : ''}</div></div>
      <div class="container listing">
        <aside class="filters" id="filters">
          <div class="filter-head"><strong>${ic('filter', 16)} 상세 필터</strong><span><a href="#/products" class="small muted">초기화</a> <button class="x-btn filter-toggle" data-act="filters-close" aria-label="필터 닫기">×</button></span></div>
          <div class="filter-group"><h4>기술방식</h4>
            <label class="filter-opt"><span><input type="radio" name="tech" value="" data-change="f-tech" ${!q.tech ? 'checked' : ''}>전체</span><span class="n">${techBase.length}</span></label>
            ${window.TECHS.map(t => `<label class="filter-opt"><span><input type="radio" name="tech" value="${t.id}" data-change="f-tech" ${q.tech === t.id ? 'checked' : ''}>${t.name} <span class="muted small">${t.full}</span></span><span class="n">${techBase.filter(p => p.tech === t.id).length}</span></label>`).join('')}
          </div>
          <div class="filter-group"><h4>상품 분류</h4>
            ${window.CATEGORIES.map(c => `<label class="filter-opt"><span><input type="checkbox" value="${c.id}" data-change="f-cat" ${cats.includes(c.id) ? 'checked' : ''}>${c.name}</span><span class="n">${catBase.filter(p => p.category === c.id).length}</span></label>`).join('')}
          </div>
          <div class="filter-group"><h4>장비 제조사 · 모델</h4>
            <select class="input" data-change="f-mfr" style="margin-bottom:8px" aria-label="제조사"><option value="">전체 제조사</option>${window.MANUFACTURERS.map(m => `<option value="${m.id}" ${q.mfr === m.id ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select>
            <select class="input" data-change="f-model" ${mfrModels.length ? '' : 'disabled'} aria-label="모델"><option value="">${mfrModels.length ? '전체 모델' : '제조사를 먼저 선택'}</option>${mfrModels.map(m => `<option value="${m.id}" ${q.model === m.id ? 'selected' : ''}>${esc(m.name)} (${m.tech})</option>`).join('')}</select>
          </div>
          <div class="filter-group"><label class="filter-opt"><span><input type="checkbox" data-change="f-stock" ${q.instock ? 'checked' : ''}>재고 보유 상품만</span></label></div>
          <div class="filter-group m-only"><button class="btn block" data-act="filters-close">${list.length}개 상품 보기</button></div>
        </aside>
        <div>
          <div class="list-toolbar">
            <div class="count">총 <strong>${list.length}</strong>개 상품</div>
            <div style="display:flex;gap:8px">
              <button class="btn sm outline filter-toggle" data-act="filters-open">${ic('filter', 16)} 필터</button>
              <select class="input" style="height:36px;width:auto" data-change="f-sort" aria-label="정렬">
                ${[['featured', '추천순'], ['low', '낮은 가격순'], ['high', '높은 가격순'], ['part', '품번순'], ['name', '이름순']].map(([v, l]) => `<option value="${v}" ${(q.sort || 'featured') === v ? 'selected' : ''}>${l}</option>`).join('')}
              </select>
            </div>
          </div>
          ${chips.length ? `<div class="chips">${chips.map(([k, l]) => `<span class="chip">${esc(l)}<button data-act="chip-x" data-k="${esc(k)}" aria-label="필터 제거">×</button></span>`).join('')}</div>` : ''}
          ${list.length ? `<div class="product-grid fluid">${list.map(card).join('')}</div>`
            : `<div class="empty"><strong>조건에 맞는 상품이 없습니다.</strong><p>필터를 변경하거나, 필요한 품목을 견적 요청으로 문의해 주세요.</p><div style="display:flex;gap:8px;justify-content:center"><a class="btn outline" href="#/products">필터 초기화</a><a class="btn" href="#/quote">견적 요청</a></div></div>`}
        </div>
      </div>`;
  }
  const setQ = patch => { const q = { ...R.q, ...patch }; Object.keys(q).forEach(k => (q[k] === '' || q[k] == null) && delete q[k]); go('/products', q); };

  /* ---------------- Views: Detail ---------------- */
  function viewDetail(id) {
    const p = getProduct(id);
    if (!p) return `<div class="container section"><div class="empty"><strong>상품을 찾을 수 없습니다.</strong><a class="btn outline" href="#/products">상품 목록</a></div></div>`;
    pageTitle = p.name;
    const related = products().filter(x => x.id !== p.id && (x.compat.some(m => p.compat.includes(m)))).slice(0, 4);
    const compatRows = p.compat.map(m => MODEL[m]).filter(Boolean);
    return `<div class="container">
      <div class="crumbs" style="padding-top:20px"><a href="#/">홈</a> › <a href="#/products?tech=${p.tech}">${esc(p.tech)}</a> › <a href="#/products?tech=${p.tech}&cat=${p.category}">${esc(CAT[p.category]?.name)}</a></div>
      <div class="detail">
        <div class="detail-img"><div class="badges">${badges(p)}</div>${productSvg(p)}</div>
        <div class="detail-info">
          <div style="display:flex;gap:6px">${badges(p)}<span class="badge">${esc(CAT[p.category]?.name)}</span></div>
          <h1>${esc(p.name)}</h1>
          <div class="meta-row"><span>검토번호 <b class="mono">${esc(p.partNo)}</b></span><span>판매단위 <b>${esc(p.unit)}</b></span><span>재고 <b>${p.stock > 0 ? p.stock.toLocaleString() + ' ' + esc(p.unit)  : '확인 필요'}</b></span><a href="#" class="inq-link" data-act="inquiry" data-pid="${p.id}">${ic('chat', 15)} 이 상품 문의하기</a></div>
          <div class="price-box">
            <div class="p-main">${won(p.price)}<small>VAT 별도 · VAT 포함 ${won(p.price * 1.1)}</small></div>
            <p class="small muted">임시 검토가 · 대량 구매 별도 견적</p>
          </div>
          <dl class="info-list">
            ${p.sourceUrl ? `<dt>제조사 자료</dt><dd><a href="${esc(p.sourceUrl)}" target="_blank" rel="noopener">공식 소모품 카탈로그</a></dd>` : ""}<dt>검토 대상 장비</dt><dd>${compatRows.length ? compatRows.map(m => `<a href="#/products?mfr=${m.mfr}&model=${m.id}" style="color:var(--accent)">${esc(m.mfrName)} ${esc(m.name)}</a>`).join(', ') : '범용'}</dd>
            <dt>배송</dt><dd>선입금 확인 후 매주 화요일 출고 · 공급가 50만원 이상 무료 / 미만 착불</dd>
            <dt>증빙</dt><dd>전자세금계산서 / 현금영수증 발행</dd>
          </dl>
          <div class="buy-row">
            <div><div class="small muted" style="margin-bottom:6px">구매 수량</div>
              <div class="qty"><button data-act="dq" data-d="-1" aria-label="감소">−</button><input id="d-qty" type="number" min="1" max="${(p.review ? 999 : Math.max(1, p.stock))}" value="1" aria-label="수량"><button data-act="dq" data-d="1" aria-label="증가">+</button></div></div>
            <div class="total"><div class="small muted" id="d-rate">&nbsp;</div><strong id="d-total">${won(p.price)}</strong><div class="small muted">VAT 별도</div></div>
          </div>
          <div class="buy-btns">
            <button class="btn lg outline" data-act="d-add" data-pid="${p.id}" ${p.stock <= 0 && !p.review ? 'disabled' : ''}>${ic('cart', 18)} 장바구니</button>
            <button class="btn lg" data-act="d-buy" data-pid="${p.id}" ${p.stock <= 0 && !p.review ? 'disabled' : ''}>주문서 미리보기</button>
            <button class="btn lg ghost quote" data-act="d-quote" data-pid="${p.id}" style="border:1px dashed var(--navy-600)">${ic('doc', 18)} 대량 구매 · 견적 요청</button>
          </div>
        </div>
      </div>
      <div class="tabs" role="tablist">
        <button class="active" data-act="tab" data-t="t-desc">상세정보</button><button data-act="tab" data-t="t-spec">제품 사양</button>
        <button data-act="tab" data-t="t-compat">검토 대상 장비 (${compatRows.length})</button><button data-act="tab" data-t="t-ship">배송·반품</button>
      </div>
      <div class="tab-panel" id="t-desc"><p style="font-size:16px;max-width:820px">${esc(p.desc || '상세 설명이 준비 중입니다.')}</p>
        <div class="notice" style="max-width:820px;margin-top:16px">잉크와 메이크업(솔벤트)은 반드시 동일 계열 제품을 사용해 주십시오. 다른 계열 혼용 시 노즐 막힘·인쇄 불량의 원인이 될 수 있습니다. 취급 전 MSDS를 확인하시고 환기가 잘 되는 곳에서 사용하세요.</div></div>
      <div class="tab-panel hidden" id="t-spec"><table class="spec-table"><tr><th>품번</th><td class="mono">${esc(p.partNo)}</td></tr><tr><th>기술방식</th><td>${esc(p.tech)} (${esc(TECH[p.tech]?.full || '')})</td></tr><tr><th>분류</th><td>${esc(CAT[p.category]?.name)}</td></tr>
        ${Object.entries(p.specs || {}).map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</table></div>
      <div class="tab-panel hidden" id="t-compat">${compatRows.length ? `<div class="table-wrap"><table class="data-table"><thead><tr><th>제조사</th><th>모델</th><th>기술방식</th><th></th></tr></thead><tbody>
        ${compatRows.map(m => `<tr><td>${esc(m.mfrName)}</td><td><b>${esc(m.name)}</b></td><td><span class="badge tech-${m.tech}">${m.tech}</span></td><td style="text-align:right"><a class="btn sm outline" href="#/products?mfr=${m.mfr}&model=${m.id}">이 모델 소모품 전체</a></td></tr>`).join('')}
        </tbody></table></div>` : '<p class="muted">범용 제품입니다.</p>'}<p class="small muted" style="margin-top:12px">※ 장비 사양·잉크 계열에 따라 호환 여부가 달라질 수 있습니다. 확실하지 않은 경우 견적 요청 시 장비 시리얼과 사용 중인 잉크 품번을 함께 남겨주세요.</p></div>
      <div class="tab-panel hidden" id="t-ship"><table class="spec-table"><tr><th>배송 방법</th><td>택배 (위험물 포함 품목은 화물 배송될 수 있음)</td></tr><tr><th>배송비</th><td>공급가 50만원 이상 무료 / 미만 착불</td></tr><tr><th>출고</th><td>선입금 확인 후 매주 화요일 출고</td></tr><tr><th>교환·반품</th><td>수령 후 7일 이내, 미개봉 제품에 한함. 잉크·솔벤트 등 화학 제품은 개봉 후 반품 불가</td></tr></table></div>
      ${related.length ? `<section style="padding:10px 0 60px"><div class="section-head"><div><h2 style="font-size:21px">같은 장비에 사용하는 소모품</h2></div></div><div class="product-grid">${related.map(card).join('')}</div></section>` : ''}
    </div>`;
  }
  function updateDetailTotal() {
    const p = getProduct(R.parts[1]); const inp = $('#d-qty'); if (!p || !inp) return;
    let q = Math.max(1, Math.min(parseInt(inp.value) || 1, (p.review ? 999 : Math.max(1, p.stock)))); inp.value = q;
    const r = tierRate(q);
    $('#d-total').textContent = won(p.price * q * (1 - r));
    $('#d-rate').textContent = r ? `수량 할인 ${r * 100}% 적용` : '';
  }

  /* ---------------- Cart helpers ---------------- */
  function addToCart(pid, qty = 1, silent = false) {
    const p = getProduct(pid); if (!p) return false;
    if (p.stock <= 0 && !p.review) { toast('재고 확인이 필요한 상품입니다. 견적 요청을 이용해 주세요.'); return false; }
    const c = cart(); const line = c.find(x => x.pid === pid);
    const next = Math.min((line?.qty || 0) + qty, p.review ? 999 : p.stock);
    if (line) line.qty = next; else c.push({ pid, qty: next });
    saveCart(c);
    if (!silent) toast(next < (line ? line.qty : 0) + qty ? `재고 한도(${p.stock})까지 담았습니다.` : '장바구니에 담았습니다.', { href: '#/cart', text: '장바구니 보기' });
    return true;
  }

  /* ---------------- Views: Cart ---------------- */
  function summaryBox(s, extra = '') {
    return `<div class="card summary"><div class="card-head"><h3>결제 예정 금액</h3></div><div class="card-body">
      <div class="sum-row"><span>상품 공급가</span><span>${won(s.subtotal)}</span></div>
      <div class="sum-row"><span>수량 할인</span><span class="disc">− ${won(s.discount)}</span></div>
      <div class="sum-row"><span>배송비</span><span>${s.net > 0 && s.net < FREE_SHIP ? '착불 (수령 시 부담)' : '무료'}</span></div>
      <div class="sum-row"><span>부가세 (10%)</span><span>${won(s.vat)}</span></div>
      <div class="sum-row total"><span>총 결제금액</span><strong>${won(s.total)}</strong></div>
      ${s.net > 0 && s.net < FREE_SHIP ? `<p class="small muted" style="margin:8px 0 0">${won(FREE_SHIP - s.net)} 더 구매 시 무료배송</p>` : ''}
      ${extra}</div></div>`;
  }
  function viewCart() {
    pageTitle = '장바구니';
    const lines = cartLines();
    const s = calc(lines);
    return `<div class="page-head"><div class="container"><h1>장바구니</h1><div class="steps"><span class="on">01 장바구니</span>›<span>02 주문서 작성</span>›<span>03 주문 완료</span></div></div></div>
      <div class="container">${!lines.length ? `<div class="empty" style="margin:40px 0 80px"><strong>장바구니가 비어 있습니다.</strong><p>장비 모델로 필요한 소모품을 찾아보세요.</p><div style="display:flex;gap:8px;justify-content:center"><a class="btn" href="#/equipment">장비 모델로 찾기</a><a class="btn outline" href="#/products">전체 상품</a></div></div>` : `
      <div class="two-col">
        <div>
          <div class="card"><div class="card-head"><h3>담은 상품 ${lines.length}종</h3><button class="btn sm ghost" data-act="cart-clear">전체 삭제</button></div>
          ${lines.map(l => { const r = tierRate(l.qty); return `<div class="cart-item">
            <a class="cart-thumb" href="#/product/${l.pid}">${productSvg(l.p)}</a>
            <div><div class="small muted mono">${esc(l.partNo)}</div><a class="ci-name" href="#/product/${l.pid}">${esc(l.name)}</a><div class="small muted">개당 ${won(l.price)} · 호환 ${compatText(l.p, 1)}</div></div>
            <div class="qty sm"><button data-act="cq" data-pid="${l.pid}" data-d="-1" aria-label="감소">−</button><input type="number" value="${l.qty}" min="1" data-change="cq-set" data-pid="${l.pid}" aria-label="수량"><button data-act="cq" data-pid="${l.pid}" data-d="1" aria-label="증가">+</button></div>
            <div class="ci-price"><strong>${won(l.price * l.qty * (1 - r))}</strong>${r ? `<span class="small" style="color:var(--accent)">${r * 100}% 할인 적용</span>` : '<span class="small muted">VAT 별도</span>'}</div>
            <button class="x-btn" data-act="cart-rm" data-pid="${l.pid}" aria-label="삭제">×</button></div>`; }).join('')}
          </div>
          <div class="notice" style="margin-top:14px">대량 구매 및 정기 공급은 별도 견적을 요청해 주세요.</div>
        </div>
        ${summaryBox(s, `<div style="display:grid;gap:8px;margin-top:18px"><a class="btn lg block" href="#/checkout">주문하기</a><a class="btn block outline" href="#/quote?from=cart">${ic('doc', 16)} 이 품목으로 견적 요청</a><a class="btn block ghost" href="#/products">쇼핑 계속하기</a></div>`)}
      </div>`}</div>`;
  }

  /* ---------------- Views: Checkout ---------------- */
  const DIRECT = 'cijk_direct';
  function checkoutLines(q) {
    if (q.direct) { const d = JSON.parse(sessionStorage.getItem(DIRECT) || 'null'); const p = d && getProduct(d.pid); return p ? [{ pid: p.id, name: p.name, partNo: p.partNo, price: p.price, qty: Math.min(d.qty, p.review ? 999 : p.stock), p }] : []; }
    return cartLines();
  }
  function viewCheckout(q) {
    pageTitle = '주문서 작성';
    const u = me() || {company:'',name:'',email:'',bizNo:'',phone:'',address:''}; const lines = checkoutLines(q);
    if (!lines.length) return `<div class="container section"><div class="empty"><strong>주문할 상품이 없습니다.</strong><a class="btn outline" href="#/products">상품 보러가기</a></div></div>`;
    const s = calc(lines);
    if (q.payment === 'cancel') setTimeout(() => toast('결제가 취소되었습니다. 주문 내용을 확인한 뒤 다시 시도해 주세요.'), 0);
    return `<div class="page-head"><div class="container"><h1>주문서 작성</h1><div class="steps"><span>01 장바구니</span>›<span class="on">02 주문서 작성</span>›<span>03 주문 완료</span></div></div></div>
      <form class="container two-col" data-submit="checkout" data-direct="${q.direct ? 1 : ''}" novalidate>
        <div style="display:grid;gap:18px">
          <div class="card"><div class="card-head"><h3>주문 상품 (${lines.length}종)</h3></div><div class="card-body" style="padding-top:6px;padding-bottom:6px">
            ${lines.map(l => `<div class="oc-item"><div class="cart-thumb">${productSvg(l.p)}</div><div><div class="small muted mono">${esc(l.partNo)}</div><b>${esc(l.name)}</b><div class="small muted">${won(l.price)} × ${l.qty}${tierRate(l.qty) ? ` · ${tierRate(l.qty) * 100}% 할인` : ''}</div></div><b>${won(l.price * l.qty * (1 - tierRate(l.qty)))}</b></div>`).join('')}
          </div></div>
          <div class="card"><div class="card-head"><h3>주문자 정보</h3></div><div class="card-body">
            <div class="grid-2"><div class="field"><label>회사명</label><input class="input" name="company" value="${esc(u.company)}"></div><div class="field"><label>담당자</label><input class="input" name="buyer" value="${esc(u.name)}"></div>
            <div class="field"><label>이메일</label><input class="input" name="email" value="${esc(u.email)}"></div><div class="field"><label>사업자등록번호</label><input class="input" name="bizNo" value="${esc(u.bizNo || '')}"></div></div>
          </div></div>
          <div class="card"><div class="card-head"><h3>배송지 정보</h3>${me() ? '<label class="check small"><input type="checkbox" data-change="same-addr" checked> 회원 정보와 동일</label>' : '<span class="small muted">비회원 주문서 (검토용)</span>'}</div><div class="card-body">
            <div class="grid-2"><div class="field"><label>받는 분<span class="req">*</span></label><input class="input" name="receiver" value="${esc(u.name)}" required></div>
            <div class="field"><label>연락처<span class="req">*</span></label><input class="input" name="phone" value="${esc(u.phone)}" required inputmode="tel"></div></div>
            <div class="field"><label>주소<span class="req">*</span></label><input class="input" name="addr1" value="${esc(u.address || '')}" placeholder="도로명 주소" required></div>
            <div class="field"><label>상세 주소</label><input class="input" name="addr2" placeholder="공장동, 창고, 수령 담당 등"></div>
            <div class="field"><label>배송 요청사항</label><select class="input" name="memo"><option>요청사항 없음</option><option>도착 전 연락 바랍니다</option><option>자재창고 앞에 놓아주세요</option><option>평일 17시 이전 배송 요청</option></select></div>
          </div></div>
          <div class="card"><div class="card-head"><h3>결제 수단</h3></div><div class="card-body">
            <div class="pay-opts">
              <label class="pay-opt"><input type="radio" name="pay" value="card" checked><div><strong>신용카드 (Stripe 테스트 결제)</strong><span>Stripe 결제창으로 이동합니다 · 테스트 모드라 실제로 청구되지 않습니다</span></div></label>
              <label class="pay-opt"><input type="radio" name="pay" value="bank"><div><strong>무통장입금 (계좌이체) · 준비 중</strong><span>선입금 확인 후 매주 화요일 출고 · 현재는 신용카드(테스트)만 가능합니다</span></div></label>
              
            </div>
            <div class="field" style="margin:16px 0 0"><label>증빙 서류</label><select class="input" name="receipt"><option value="tax">전자세금계산서 (사업자)</option><option value="cash">현금영수증</option><option value="none">발행 안 함</option></select></div>
          </div></div>
        </div>
        ${summaryBox(s, `<label class="check small" style="margin-top:16px"><input type="checkbox" name="agree" required> 주문 내용 확인 및 결제 진행에 동의합니다.</label><button class="btn lg block" style="margin-top:14px">${won(s.total)} 결제하기</button>`)}
      </form>`;
  }

  /* ---------------- Stripe 결제 결과 ----------------
     Stripe 결제창 → 성공 시 /?stripe_session=cs_test_...#/payment/success 로 돌아옵니다.
     결제 여부는 /api/checkout-status 로 Stripe에 직접 확인한 뒤 주문을 저장합니다. */
  const PENDING = 'cijk_pending_order';
  function viewPayment() {
    pageTitle = '결제 확인';
    return `<div class="auth-wrap wide"><div class="auth-card" style="text-align:center" id="pay-result">
      <div class="spinner"></div><h1 style="font-size:20px">결제 결과를 확인하고 있습니다…</h1><p class="muted">잠시만 기다려 주세요. 창을 닫지 마세요.</p></div></div>`;
  }
  async function verifyPayment() {
    const box = $('#pay-result'); if (!box) return;
    const sid = new URLSearchParams(location.search).get('stripe_session') || '';
    const fail = (msg) => { box.innerHTML = `<div style="width:64px;height:64px;border-radius:50%;background:#fdf1f2;display:grid;place-items:center;margin:0 auto 14px;color:var(--danger)">${ic('x', 30)}</div><h1 style="font-size:20px">${esc(msg)}</h1><p class="muted">결제가 되었는데 이 화면이 보이면 CIJ@CIJKOREA.COM으로 문의해 주세요.</p><div style="display:flex;gap:8px;justify-content:center;margin-top:16px"><a class="btn" href="#/cart">장바구니로</a><a class="btn outline" href="#/">홈으로</a></div>`; };
    const existing = orders().find(o => o.stripeSession === sid);
    if (existing) { history.replaceState(null, '', location.pathname + '#/complete/' + existing.id); return render(); }
    let r;
    try { const res = await fetch('api/checkout-status?session_id=' + encodeURIComponent(sid), { cache: 'no-store' }); r = await res.json(); if (!res.ok) throw new Error(r.error); }
    catch (e) { return fail(e.message || '결제 결과를 확인하지 못했습니다.'); }
    if (!r.paid) return fail('결제가 완료되지 않았습니다.');
    const pending = JSON.parse(localStorage.getItem(PENDING) || 'null');
    const base = pending && pending.order.id === r.orderId ? pending.order : {
      id: r.orderId || `CK${ymd()}-${String(Math.floor(Math.random() * 9000) + 1000)}`, userId: me()?.id || null, date: new Date().toISOString(),
      items: r.items.map(it => ({ pid: '', name: it.name, partNo: '', price: Math.round(it.amount / it.qty), qty: it.qty })), sums: { subtotal: 0, discount: 0, net: 0, shipping: 0, vat: 0, total: r.amountTotal },
      receipt: 'none', shipping: { receiver: '', phone: '', zip: '', addr1: '(Stripe 결제)', addr2: '' }, memo: ''
    };
    const order = { ...base, pay: 'card', status: '결제완료', stripeSession: sid, paidAmount: r.amountTotal, paidAt: new Date().toISOString() };
    const os = orders(); os.push(order); LS.set(K.orders, os); restock(order, -1);
    if (pending?.direct) sessionStorage.removeItem(DIRECT); else if (pending) saveCart([]);
    localStorage.removeItem(PENDING);
    history.replaceState(null, '', location.pathname + '#/complete/' + order.id);
    toast('결제가 완료되었습니다.'); render();
  }

  function viewComplete(id) {
    const o = orders().find(x => x.id === id);
    if (!o) return `<div class="container section"><div class="empty"><strong>주문 정보를 찾을 수 없습니다.</strong></div></div>`;
    pageTitle = '주문 완료';
    return `<div class="auth-wrap wide"><div class="auth-card" style="text-align:center">
      <div style="width:64px;height:64px;border-radius:50%;background:var(--navy-50);display:grid;place-items:center;margin:0 auto 14px;color:var(--navy-800)">${ic('shield', 32)}</div>
      <h1>주문이 완료되었습니다</h1><p class="muted">주문번호 <b class="mono" style="color:var(--navy-800)">${esc(o.id)}</b></p>
      <div style="text-align:left;margin:22px 0" class="card"><div class="card-body">
        <div class="sum-row"><span>주문 상품</span><span>${esc(o.items[0].name)}${o.items.length > 1 ? ` 외 ${o.items.length - 1}건` : ''}</span></div>
        <div class="sum-row"><span>결제 수단</span><span>${o.stripeSession ? '신용카드 (Stripe 테스트)' : payLabel(o.pay)}</span></div>
        <div class="sum-row"><span>주문 상태</span><span>${statusBadge(o.status)}</span></div>
        <div class="sum-row total"><span>결제 금액</span><strong>${won(o.sums.total)}</strong></div>
        ${o.pay === 'bank' ? `<div class="notice" style="margin-top:12px">입금 계좌: (은행명·계좌번호 입력 필요) · 예금주 ㈜씨.아이.제이코리아<br>입금자명은 회사명으로 입력해 주세요. 3영업일 이내 미입금 시 주문이 취소됩니다.</div>` : ''}
      </div></div>
      <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><a class="btn" href="#/mypage">주문 내역 보기</a><a class="btn outline" href="#/products">쇼핑 계속하기</a></div>
    </div></div>`;
  }

  /* ---------------- Views: Quote ---------------- */
  let quoteItems = [];
  function viewQuote(q) {
    pageTitle = '견적 요청';
    const u = me();
    if (R.path !== lastPath || q._init) {
      if (q.from === 'cart') quoteItems = cart().map(c => ({ pid: c.pid, qty: c.qty }));
      else if (q.pid) quoteItems = [{ pid: q.pid, qty: Math.max(1, parseInt(q.qty) || 50) }];
      else quoteItems = [{ pid: '', qty: 1 }];
      if (!quoteItems.length) quoteItems = [{ pid: '', qty: 1 }];
    }
    return `<div class="page-head"><div class="container"><div class="crumbs"><a href="#/">홈</a> › 견적 요청</div><h1>견적 요청</h1><p class="muted" style="margin:6px 0 0">대량 구매, 정기 공급, 목록에 없는 품목 모두 문의 가능합니다. 영업일 기준 1일 이내 회신드립니다.</p></div></div>
      <form class="container two-col" data-submit="quote" novalidate>
        <div style="display:grid;gap:18px">
          <div class="card"><div class="card-head"><h3>요청 품목</h3><button type="button" class="btn sm outline" data-act="qi-add">+ 품목 추가</button></div><div class="card-body" id="qi-list">${quoteRows()}</div></div>
          <div class="card"><div class="card-head"><h3>요청 정보</h3></div><div class="card-body">
            <div class="grid-2">
              <div class="field"><label>회사명<span class="req">*</span></label><input class="input" name="company" value="${esc(u?.company || '')}" required></div>
              <div class="field"><label>담당자명<span class="req">*</span></label><input class="input" name="name" value="${esc(u?.name || '')}" required></div>
              <div class="field"><label>이메일<span class="req">*</span></label><input class="input" type="email" name="email" value="${esc(u?.email || '')}" required></div>
              <div class="field"><label>연락처<span class="req">*</span></label><input class="input" name="phone" value="${esc(u?.phone || '')}" required inputmode="tel"></div>
              <div class="field"><label>희망 납기일</label><input class="input" type="date" name="due"></div>
              <div class="field"><label>납품 지역</label><input class="input" name="region" placeholder="예: 경기 화성"></div>
            </div>
            <div class="field"><label>사용 장비 · 요청 사항</label><textarea class="input" name="memo" placeholder="사용 중인 장비 모델/시리얼, 현재 사용 잉크 품번, 월 사용량, 정기 공급 희망 여부 등을 적어주세요."></textarea></div>
          </div></div>
        </div>
        <div class="card summary"><div class="card-head"><h3>견적 요청 안내</h3></div><div class="card-body">
          <ul style="padding-left:18px;margin:0 0 16px;font-size:14px;color:var(--muted);display:grid;gap:6px">
            <li>담당자가 확인 후 이메일로 견적서를 발송합니다.</li><li>연간 단가 계약, 정기 배송 조건을 협의할 수 있습니다.</li><li>로그인 후 요청하시면 마이페이지에서 진행 상태를 확인할 수 있습니다.</li></ul>
          <label class="check small"><input type="checkbox" name="agree" required> 견적 회신을 위한 개인정보 수집·이용에 동의합니다.</label>
          <button class="btn lg block" style="margin-top:14px">견적 요청 보내기</button>
          ${u ? '' : '<p class="small muted" style="margin:10px 0 0">비회원도 요청할 수 있습니다. <a href="#/login?return=/quote" style="color:var(--accent)">로그인</a></p>'}
        </div></div>
      </form>`;
  }
  function quoteRows() {
    const ps = products();
    return quoteItems.map((it, i) => `<div class="qi-row" style="display:grid;grid-template-columns:1fr 110px 36px;gap:8px;margin-bottom:8px">
      <select class="input" data-change="qi-pid" data-i="${i}" aria-label="품목"><option value="">품목 선택 (목록에 없으면 요청사항에 기재)</option>${ps.map(p => `<option value="${p.id}" ${it.pid === p.id ? 'selected' : ''}>${esc(p.partNo)} · ${esc(p.name)}</option>`).join('')}</select>
      <input class="input" type="number" min="1" value="${it.qty}" data-change="qi-qty" data-i="${i}" aria-label="수량">
      <button type="button" class="x-btn" data-act="qi-rm" data-i="${i}" aria-label="삭제">×</button></div>`).join('');
  }

  /* ---------------- Views: Auth ---------------- */
  function viewLogin(q) {
    pageTitle = '로그인';
    if (me()) { location.replace('#' + (q.return || '/')); return null; }
    return `<div class="auth-wrap"><div class="auth-card">
      <h1>로그인</h1><p class="muted" style="margin:0 0 20px">DIRECT INKJET 사업자 회원 로그인</p>
      <form data-submit="login" data-return="${esc(q.return || '')}" novalidate>
        <div class="field"><label for="l-email">이메일</label><input class="input" id="l-email" name="email" type="email" autocomplete="username" required></div>
        <div class="field"><label for="l-pw">비밀번호</label><input class="input" id="l-pw" name="pw" type="password" autocomplete="current-password" required></div>
        <p id="login-err" class="small" style="color:var(--danger);min-height:20px;margin:0 0 8px"></p>
        <button class="btn lg block">로그인</button>
      </form>
      <p class="small muted">회원 기능은 서버 연동 후 제공됩니다.</p>
      <p class="small muted" style="text-align:center;margin:0">아직 회원이 아니신가요? <a href="#/signup" style="color:var(--accent);font-weight:600">사업자 회원가입</a></p>
    </div></div>`;
  }
  function viewSignup() {
    pageTitle = '회원가입';
    return `<div class="auth-wrap wide"><div class="auth-card">
      <h1>사업자 회원가입</h1><p class="muted" style="margin:0 0 22px">회원 기능은 서버 연동 후 제공됩니다.</p>
      <form data-submit="signup" novalidate>
        <div class="field"><label>이메일 (아이디)<span class="req">*</span></label><input class="input" name="email" type="email" autocomplete="username" required></div>
        <div class="grid-2">
          <div class="field"><label>비밀번호<span class="req">*</span></label><input class="input" name="pw" type="password" autocomplete="new-password" placeholder="영문+숫자 8자 이상" required></div>
          <div class="field"><label>비밀번호 확인<span class="req">*</span></label><input class="input" name="pw2" type="password" autocomplete="new-password" required></div>
          <div class="field"><label>회사명<span class="req">*</span></label><input class="input" name="company" required></div>
          <div class="field"><label>사업자등록번호</label><input class="input" name="bizNo" placeholder="000-00-00000"></div>
          <div class="field"><label>담당자명<span class="req">*</span></label><input class="input" name="name" required></div>
          <div class="field"><label>연락처<span class="req">*</span></label><input class="input" name="phone" placeholder="010-0000-0000" inputmode="tel" required></div>
        </div>
        <div class="field"><label>기본 배송지</label><input class="input" name="address" placeholder="공장/사업장 주소"></div>
        <div style="background:var(--bg-soft);border-radius:8px;padding:14px;display:grid;gap:8px;margin-bottom:16px">
          <label class="check"><input type="checkbox" name="agree1" required> [필수] 이용약관 동의</label>
          <label class="check"><input type="checkbox" name="agree2" required> [필수] 개인정보 수집·이용 동의</label>
          <label class="check"><input type="checkbox" name="agree3"> [선택] 신제품·프로모션 안내 수신</label>
        </div>
        <p id="signup-err" class="small" style="color:var(--danger);min-height:20px;margin:0 0 8px"></p>
        <button class="btn lg block">가입하기</button>
      </form>
      <p class="small muted" style="text-align:center;margin:16px 0 0">이미 회원이신가요? <a href="#/login" style="color:var(--accent);font-weight:600">로그인</a></p>
    </div></div>`;
  }

  /* ---------------- Status helpers ---------------- */
  const ORDER_STATUS = ['입금대기', '결제완료', '배송준비', '배송중', '배송완료', '취소'];
  const QUOTE_STATUS = ['접수', '검토중', '견적발송', '완료'];
  const statusCls = s => ({ 입금대기: 's-wait', 접수: 's-wait', 결제완료: 's-paid', 검토중: 's-paid', 배송준비: 's-ship', 배송중: 's-ship', 견적발송: 's-ship', 배송완료: 's-done', 완료: 's-done', 취소: 's-cancel' }[s] || '');
  const statusBadge = s => `<span class="status ${statusCls(s)}">${esc(s)}</span>`;
  const payLabel = p => ({ card: '신용카드', bank: '무통장입금', invoice: '세금계산서 후불' }[p] || p);

  /* ---------------- Views: Mypage ---------------- */
  function orderCard(o, admin = false) {
    const u = admin ? users().find(x => x.id === o.userId) : null;
    const canCancel = ['입금대기', '결제완료'].includes(o.status);
    return `<div class="order-card">
      <div class="oc-head"><div><b>${fdate(o.date, true)}</b> <span class="muted small mono">주문번호 ${esc(o.id)}</span>${u ? ` · <b>${esc(u.company)}</b>` : ''}</div>${statusBadge(o.status)}</div>
      <div class="oc-items">${o.items.map(it => { const p = getProduct(it.pid); return `<div class="oc-item"><div class="cart-thumb">${p ? productSvg(p) : ''}</div>
        <div><div class="small muted mono">${esc(it.partNo)}</div>${p ? `<a href="#/product/${it.pid}"><b>${esc(it.name)}</b></a>` : `<b>${esc(it.name)}</b> <span class="small muted">(판매 종료)</span>`}<div class="small muted">${won(it.price)} × ${it.qty}</div></div>
        <b>${won(it.price * it.qty * (1 - tierRate(it.qty)))}</b></div>`; }).join('')}</div>
      <div class="oc-foot"><span class="small muted">${payLabel(o.pay)} · 배송지 ${esc(o.shipping.addr1)} · 총 <b style="color:var(--navy-800);font-size:16px">${won(o.sums.total)}</b> (VAT 포함)</span>
        <span style="display:flex;gap:6px">${canCancel && !admin ? `<button class="btn sm danger" data-act="order-cancel" data-id="${o.id}">주문 취소</button>` : ''}
        ${!admin ? `<button class="btn sm" data-act="reorder" data-id="${o.id}">${ic('refresh', 15)} 재구매</button>` : ''}</span></div>
    </div>`;
  }
  function viewMypage(tab) {
    if (requireLogin()) return null;
    const u = me();
    pageTitle = '마이페이지';
    const myOrders = orders().filter(o => o.userId === u.id).sort((a, b) => b.date.localeCompare(a.date));
    const myQuotes = quotes().filter(q => q.userId === u.id).sort((a, b) => b.date.localeCompare(a.date));
    let body = '';
    if (tab === 'orders') {
      const freq = {};
      myOrders.filter(o => o.status !== '취소').forEach(o => o.items.forEach(it => { freq[it.pid] = (freq[it.pid] || 0) + it.qty; }));
      const top = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([pid]) => getProduct(pid)).filter(Boolean);
      body = `<div class="section-head" style="margin-bottom:16px"><div><h2 style="font-size:21px">주문 내역</h2><p>지난 주문을 그대로 장바구니에 담아 재구매할 수 있습니다.</p></div></div>
        ${top.length ? `<div class="card" style="margin-bottom:18px"><div class="card-head"><h3>자주 구매한 소모품</h3><button class="btn sm" data-act="add-many" data-ids="${top.map(p => p.id).join(',')}">전체 담기</button></div><div class="card-body" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px">
          ${top.map(p => `<div style="display:flex;gap:10px;align-items:center"><div class="td-thumb">${productSvg(p)}</div><div style="flex:1;min-width:0"><div class="small" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><a href="#/product/${p.id}">${esc(p.name)}</a></div><div class="small muted mono">${esc(p.partNo)}</div></div><button class="btn sm outline" data-act="add" data-pid="${p.id}" aria-label="담기">${ic('cart', 15)}</button></div>`).join('')}
        </div></div>` : ''}
        ${myOrders.length ? myOrders.map(o => orderCard(o)).join('') : '<div class="empty"><strong>주문 내역이 없습니다.</strong><a class="btn outline" href="#/products">상품 보러가기</a></div>'}`;
    } else if (tab === 'quotes') {
      body = `<div class="section-head" style="margin-bottom:16px"><div><h2 style="font-size:21px">견적 요청 내역</h2></div><a class="btn sm" href="#/quote">새 견적 요청</a></div>
        ${myQuotes.length ? myQuotes.map(q => `<div class="order-card"><div class="oc-head"><div><b>${fdate(q.date, true)}</b> <span class="muted small mono">${esc(q.id)}</span></div>${statusBadge(q.status)}</div>
          <div class="oc-items">${q.items.map(it => { const p = getProduct(it.pid); return `<div class="oc-item" style="grid-template-columns:1fr auto"><span>${p ? `<span class="mono small muted">${esc(p.partNo)}</span> ${esc(p.name)}` : '기타 품목'}</span><b>${it.qty}개</b></div>`; }).join('')}</div>
          <div class="oc-foot" style="display:block">${q.memo ? `<div class="small muted">요청: ${esc(q.memo)}</div>` : ''}
          ${q.reply || q.amount ? `<div class="notice" style="margin-top:8px"><b>CIJ KOREA 회신</b>${q.amount ? ` · 견적 금액 ${won(q.amount)} (VAT 별도)` : ''}<br>${esc(q.reply)}</div>` : '<div class="small muted" style="margin-top:6px">담당자 확인 중입니다.</div>'}</div></div>`).join('')
          : '<div class="empty"><strong>견적 요청 내역이 없습니다.</strong><a class="btn outline" href="#/quote">견적 요청하기</a></div>'}`;
    } else {
      body = `<div class="section-head" style="margin-bottom:16px"><div><h2 style="font-size:21px">회원 정보</h2></div></div>
        <form class="card" data-submit="profile"><div class="card-body">
          <div class="grid-2">
            <div class="field"><label>이메일</label><input class="input" name="email" value="${esc(u.email)}"></div>
            <div class="field"><label>사업자등록번호</label><input class="input" name="bizNo" value="${esc(u.bizNo)}"></div>
            <div class="field"><label>회사명</label><input class="input" name="company" value="${esc(u.company)}" required></div>
            <div class="field"><label>담당자명</label><input class="input" name="name" value="${esc(u.name)}" required></div>
            <div class="field"><label>연락처</label><input class="input" name="phone" value="${esc(u.phone)}" required></div>
            <div class="field"><label>새 비밀번호 (변경 시)</label><input class="input" name="pw" type="password" autocomplete="new-password" placeholder="영문+숫자 8자 이상"></div>
          </div>
          <div class="field"><label>기본 배송지</label><input class="input" name="address" value="${esc(u.address)}"></div>
          <button class="btn">저장</button>
        </div></form>`;
    }
    return `<div class="page-head"><div class="container"><h1>마이페이지</h1></div></div>
      <div class="container side-layout">
        <nav class="side-nav"><div class="who"><strong>${esc(u.company)}</strong><span>${esc(u.name)}님 · ${esc(u.email)}</span></div>
          <a href="#/mypage/orders" class="${tab === 'orders' ? 'active' : ''}">주문 내역 <span class="n">${myOrders.length}</span></a>
          <a href="#/mypage/quotes" class="${tab === 'quotes' ? 'active' : ''}">견적 요청 내역 <span class="n">${myQuotes.length}</span></a>
          <a href="#/mypage/profile" class="${tab === 'profile' ? 'active' : ''}">회원 정보</a>
          <a href="#" data-act="logout">로그아웃</a></nav>
        <div>${body}</div>
      </div>`;
  }

  /* ---------------- Views: Admin ---------------- */
  function viewAdmin(tab, q) {
    if (requireLogin()) return null;
    if (!isAdmin()) return `<div class="container section"><div class="empty"><strong>관리자 권한이 필요합니다.</strong><p>관리자 계정으로 로그인해 주세요.</p><button class="btn outline" data-act="logout">다른 계정으로 로그인</button></div></div>`;
    pageTitle = '관리자';
    const os = orders().sort((a, b) => b.date.localeCompare(a.date));
    const qs = quotes().sort((a, b) => b.date.localeCompare(a.date));
    const ps = products();
    const pending = os.filter(o => ['입금대기', '결제완료', '배송준비'].includes(o.status)).length;
    const newQ = qs.filter(x => x.status === '접수').length;
    const low = ps.filter(p => p.stock < 20);
    let body = '';
    if (tab === 'dashboard') {
      const valid = os.filter(o => o.status !== '취소');
      const sales = valid.reduce((s, o) => s + o.sums.total, 0);
      const byTech = {}; valid.forEach(o => o.items.forEach(it => { const t = getProduct(it.pid)?.tech || '기타'; byTech[t] = (byTech[t] || 0) + it.price * it.qty; }));
      const maxT = Math.max(1, ...Object.values(byTech));
      body = `<div class="kpis">
          <div class="kpi"><span>누적 주문</span><strong>${os.length}건</strong></div>
          <div class="kpi"><span>누적 매출 (취소 제외)</span><strong>${won(sales)}</strong></div>
          <div class="kpi ${pending ? 'alert' : ''}"><span>처리 대기 주문</span><strong>${pending}건</strong></div>
          <div class="kpi ${newQ ? 'alert' : ''}"><span>신규 견적 요청</span><strong>${newQ}건</strong></div>
          <div class="kpi ${low.length ? 'alert' : ''}"><span>재고 부족 (20 미만)</span><strong>${low.length}개</strong></div></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:18px">
          <div class="card"><div class="card-head"><h3>최근 주문</h3><a class="more-link" href="#/admin/orders">전체 →</a></div><div class="table-wrap" style="border:0"><table class="data-table"><tbody>
            ${os.slice(0, 6).map(o => `<tr><td class="small mono">${esc(o.id)}</td><td>${esc(users().find(u => u.id === o.userId)?.company || '-')}</td><td style="text-align:right">${won(o.sums.total)}</td><td>${statusBadge(o.status)}</td></tr>`).join('')}</tbody></table></div></div>
          <div class="card"><div class="card-head"><h3>기술방식별 매출 (공급가)</h3></div><div class="card-body" style="display:grid;gap:12px">
            ${window.TECHS.map(t => `<div><div class="sum-row" style="padding:0 0 4px"><span><span class="badge tech-${t.id}">${t.id}</span></span><b>${won(byTech[t.id] || 0)}</b></div><div style="height:8px;background:var(--navy-50);border-radius:4px"><div style="height:8px;border-radius:4px;background:var(--navy-700);width:${((byTech[t.id] || 0) / maxT * 100).toFixed(1)}%"></div></div></div>`).join('')}
          </div></div>
          <div class="card"><div class="card-head"><h3>재고 부족 상품</h3><a class="more-link" href="#/admin/products">상품관리 →</a></div><div class="table-wrap" style="border:0"><table class="data-table"><tbody>
            ${low.length ? low.map(p => `<tr><td class="small mono">${esc(p.partNo)}</td><td>${esc(p.name)}</td><td style="text-align:right;color:var(--danger);font-weight:700">${p.stock}</td></tr>`).join('') : '<tr><td class="muted">재고 부족 상품이 없습니다.</td></tr>'}</tbody></table></div></div>
          <div class="card"><div class="card-head"><h3>최근 견적 요청</h3><a class="more-link" href="#/admin/quotes">전체 →</a></div><div class="table-wrap" style="border:0"><table class="data-table"><tbody>
            ${qs.slice(0, 5).map(x => `<tr><td>${esc(x.company)}</td><td class="small muted">${fdate(x.date)}</td><td>${statusBadge(x.status)}</td></tr>`).join('') || '<tr><td class="muted">없음</td></tr>'}</tbody></table></div></div>
        </div>
        <div style="margin-top:24px;text-align:right"><button class="btn sm danger" data-act="reset-data">데모 데이터 초기화</button></div>`;
    } else if (tab === 'products') {
      const s = (q.s || '').toLowerCase();
      const list = ps.filter(p => (!q.t || p.tech === q.t) && (!s || (p.name + p.partNo).toLowerCase().includes(s)));
      body = `<div class="admin-tools">
          <input class="input" placeholder="품번·제품명 검색" value="${esc(q.s || '')}" data-change="adm-s" aria-label="검색">
          <select class="input" data-change="adm-t" aria-label="기술방식"><option value="">전체 방식</option>${window.TECHS.map(t => `<option ${q.t === t.id ? 'selected' : ''}>${t.id}</option>`).join('')}</select>
          <span class="muted small">${list.length}개</span><button class="btn sm accent" style="margin-left:auto" data-act="p-new">+ 상품 등록</button></div>
        <div class="table-wrap"><table class="data-table"><thead><tr><th></th><th>품번</th><th>제품명</th><th>방식</th><th>분류</th><th style="text-align:right">가격</th><th style="text-align:right">재고</th><th>추천</th><th></th></tr></thead><tbody>
          ${list.map(p => `<tr><td><div class="td-thumb">${productSvg(p)}</div></td><td class="mono small">${esc(p.partNo)}</td><td><a href="#/product/${p.id}" style="font-weight:600">${esc(p.name)}</a><div class="small muted">호환 ${p.compat.length}종</div></td>
            <td><span class="badge tech-${esc(p.tech)}">${esc(p.tech)}</span></td><td class="small">${esc(CAT[p.category]?.name)}</td><td style="text-align:right">${won(p.price)}</td>
            <td style="text-align:right;${p.stock < 20 ? 'color:var(--danger);font-weight:700' : ''}">${p.stock}</td>
            <td><input type="checkbox" data-change="p-feat" data-id="${p.id}" ${p.featured ? 'checked' : ''} aria-label="추천 상품"></td>
            <td style="white-space:nowrap"><button class="btn sm outline" data-act="p-edit" data-id="${p.id}">수정</button> <button class="btn sm danger" data-act="p-del" data-id="${p.id}">삭제</button></td></tr>`).join('')}
        </tbody></table></div>`;
    } else if (tab === 'orders') {
      const list = os.filter(o => !q.st || o.status === q.st);
      body = `<div class="admin-tools"><select class="input" data-change="adm-st" aria-label="상태"><option value="">전체 상태</option>${ORDER_STATUS.map(s => `<option ${q.st === s ? 'selected' : ''}>${s}</option>`).join('')}</select><span class="muted small">${list.length}건</span></div>
        <div class="table-wrap"><table class="data-table"><thead><tr><th>주문번호</th><th>주문일시</th><th>고객사</th><th>상품</th><th>결제</th><th style="text-align:right">금액</th><th>상태</th><th></th></tr></thead><tbody>
          ${list.map(o => { const u = users().find(x => x.id === o.userId); return `<tr><td class="mono small">${esc(o.id)}</td><td class="small">${fdate(o.date, true)}</td><td>${esc(u?.company || '-')}<div class="small muted">${esc(u?.name || '')}</div></td>
            <td class="small">${esc(o.items[0].name)}${o.items.length > 1 ? ` 외 ${o.items.length - 1}건` : ''}</td><td class="small">${payLabel(o.pay)}</td><td style="text-align:right;font-weight:600">${won(o.sums.total)}</td>
            <td><select class="input" style="height:32px;width:110px" data-change="o-status" data-id="${o.id}" aria-label="주문 상태">${ORDER_STATUS.map(s => `<option ${o.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select></td>
            <td><button class="btn sm outline" data-act="o-view" data-id="${o.id}">상세</button></td></tr>`; }).join('') || '<tr><td colspan="8" class="muted">주문이 없습니다.</td></tr>'}
        </tbody></table></div>`;
    } else if (tab === 'quotes') {
      body = `<div class="table-wrap"><table class="data-table"><thead><tr><th>번호</th><th>요청일</th><th>회사 / 담당자</th><th>연락처</th><th>품목</th><th>희망 납기</th><th>상태</th><th></th></tr></thead><tbody>
        ${qs.map(x => `<tr><td class="mono small">${esc(x.id)}</td><td class="small">${fdate(x.date)}</td><td><b>${esc(x.company)}</b><div class="small muted">${esc(x.name)}${x.userId ? '' : ' (비회원)'}</div></td>
          <td class="small">${esc(x.phone)}<div class="muted">${esc(x.email)}</div></td><td class="small">${x.items.length}종 / ${x.items.reduce((s, i) => s + (+i.qty || 0), 0)}개</td><td class="small">${esc(x.due || '-')}</td>
          <td>${statusBadge(x.status)}</td><td><button class="btn sm outline" data-act="q-view" data-id="${x.id}">처리</button></td></tr>`).join('') || '<tr><td colspan="8" class="muted">견적 요청이 없습니다.</td></tr>'}
        </tbody></table></div>`;
    } else if (tab === 'members') {
      body = `<div class="table-wrap"><table class="data-table"><thead><tr><th>회사명</th><th>담당자</th><th>이메일</th><th>연락처</th><th>사업자번호</th><th>가입일</th><th>권한</th><th style="text-align:right">주문</th></tr></thead><tbody>
        ${users().map(u => `<tr><td><b>${esc(u.company)}</b></td><td>${esc(u.name)}</td><td class="small">${esc(u.email)}</td><td class="small">${esc(u.phone)}</td><td class="small mono">${esc(u.bizNo || '-')}</td><td class="small">${esc(u.joined)}</td><td>${u.role === 'admin' ? '<span class="badge hot">관리자</span>' : '<span class="badge">고객</span>'}</td><td style="text-align:right">${os.filter(o => o.userId === u.id).length}</td></tr>`).join('')}
        </tbody></table></div>`;
    }
    const nav = [['dashboard', '대시보드', ''], ['products', '상품 관리', ps.length], ['orders', '주문 관리', pending || ''], ['quotes', '견적 관리', newQ || ''], ['members', '회원 관리', users().length]];
    return `<div class="page-head"><div class="container"><div class="crumbs">관리자</div><h1>${nav.find(n => n[0] === tab)?.[1] || '관리자'}</h1></div></div>
      <div class="container side-layout">
        <nav class="side-nav"><div class="who"><strong>CIJ KOREA 관리자</strong><span>${esc(me().email)}</span></div>
          ${nav.map(([k, l, n]) => `<a href="#/admin/${k}" class="${tab === k ? 'active' : ''}">${l} ${n !== '' ? `<span class="n">${n}</span>` : ''}</a>`).join('')}
          <a href="#/">쇼핑몰로 이동</a></nav>
        <div style="min-width:0">${body}</div>
      </div>`;
  }

  function productForm(p) {
    const v = p || { name: '', partNo: '', tech: 'CIJ', category: 'ink', price: '', stock: 100, unit: 'EA', color: 'black', compat: [], desc: '', specs: {}, featured: false };
    return `<form id="p-form" data-id="${p ? p.id : ''}">
      <div class="grid-2">
        <div class="field"><label>제품명<span class="req">*</span></label><input class="input" name="name" value="${esc(v.name)}" required></div>
        <div class="field"><label>품번<span class="req">*</span></label><input class="input mono" name="partNo" value="${esc(v.partNo)}" required></div>
        <div class="field"><label>기술방식</label><select class="input" name="tech">${window.TECHS.map(t => `<option ${v.tech === t.id ? 'selected' : ''}>${t.id}</option>`).join('')}</select></div>
        <div class="field"><label>분류</label><select class="input" name="category">${window.CATEGORIES.map(c => `<option value="${c.id}" ${v.category === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}</select></div>
        <div class="field"><label>가격 (공급가, 원)<span class="req">*</span></label><input class="input" type="number" min="0" name="price" value="${esc(v.price)}" required></div>
        <div class="field"><label>재고</label><input class="input" type="number" min="0" name="stock" value="${esc(v.stock)}"></div>
        <div class="field"><label>판매단위</label><input class="input" name="unit" value="${esc(v.unit)}"></div>
        <div class="field"><label>색상 (이미지)</label><select class="input" name="color">${Object.keys(INK).map(c => `<option ${v.color === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
      </div>
      <div class="field"><label>호환 장비</label><div class="compat-picker">${window.MANUFACTURERS.map(m => `<div class="mfr">${esc(m.name)}</div>${m.models.map(md => `<label class="check"><input type="checkbox" name="compat" value="${md.id}" ${v.compat.includes(md.id) ? 'checked' : ''}> ${esc(md.name)} <span class="muted">(${md.tech})</span></label>`).join('')}`).join('')}</div></div>
      <div class="field"><label>상세 설명</label><textarea class="input" name="desc">${esc(v.desc)}</textarea></div>
      <div class="field"><label>사양 (한 줄에 "항목: 값")</label><textarea class="input mono" name="specs" style="min-height:80px">${esc(Object.entries(v.specs || {}).map(([a, b]) => `${a}: ${b}`).join('\n'))}</textarea></div>
      <label class="check"><input type="checkbox" name="featured" ${v.featured ? 'checked' : ''}> 메인 추천 상품으로 노출</label>
      <p id="p-err" class="small" style="color:var(--danger);margin:10px 0 0"></p>
    </form>`;
  }

  /* ---------------- After render hooks ---------------- */
  function afterRender() {
    const slides = $$('.hero-slide');
    if (slides.length) {
      let i = 0;
      const show = n => { i = n; slides.forEach((s, k) => s.classList.toggle('active', k === n)); $$('.hero-dots button').forEach((d, k) => d.classList.toggle('active', k === n)); };
      heroTimer = setInterval(() => show((i + 1) % slides.length), 5500);
      A.slide = el => { clearInterval(heroTimer); show(+el.dataset.i); heroTimer = setInterval(() => show((i + 1) % slides.length), 5500); };
    }
    if ($('#d-qty')) $('#d-qty').addEventListener('input', updateDetailTotal);
    if ($('#pay-result')) verifyPayment();
  }

  /* ---------------- Actions (click) ---------------- */
  const A = {
    drawer: () => $('#drawer').classList.add('open'),
    'drawer-close': () => $('#drawer').classList.remove('open'),
    'modal-close': closeModal,
    'modal-bg': (el, e) => { if (e.target === el) closeModal(); },
    cs: () => openModal({ title: '고객센터 · 기술 지원', body: `<p style="margin-top:0"><b style="font-size:22px;color:var(--navy-800)">0000-0000</b><br><span class="muted">평일 09:00 – 18:00 (점심 12:00 – 13:00)</span></p><p>장비 모델별 소모품 선택, 잉크 계열 확인, 유지보수 부품 교체 주기 등 기술 상담을 제공합니다.</p><div class="notice">빠른 상담을 위해 장비 제조사·모델명과 현재 사용 중인 잉크 품번을 준비해 주세요.</div>`, foot: `<a class="btn outline" href="#/quote">견적 요청</a><button class="btn" data-act="inquiry">1:1 문의하기</button>` }),
    inquiry: el => openInquiry(el.dataset.pid || (R.parts[0] === 'product' ? R.parts[1] : '')),
    logout: () => { localStorage.removeItem(K.session); toast('로그아웃되었습니다.'); location.hash = '#/'; render(); },
    add: el => addToCart(el.dataset.pid, 1),
    'add-many': el => { el.dataset.ids.split(',').forEach(id => addToCart(id, 1, true)); toast('자주 구매한 소모품을 담았습니다.', { href: '#/cart', text: '장바구니 보기' }); },
    'filters-open': () => $('#filters').classList.add('open'),
    'filters-close': () => $('#filters').classList.remove('open'),
    'chip-x': el => { const k = el.dataset.k; if (k.startsWith('cat:')) { const c = (R.q.cat || '').split(',').filter(x => x && x !== k.slice(4)); setQ({ cat: c.join(',') }); } else if (k === 'mfr') setQ({ mfr: '', model: '' }); else if (k === 'q') setQ({ q: '', field: '' }); else setQ({ [k]: '' }); },
    dq: el => { const inp = $('#d-qty'); inp.value = (parseInt(inp.value) || 1) + +el.dataset.d; updateDetailTotal(); },
    'd-add': el => addToCart(el.dataset.pid, parseInt($('#d-qty').value) || 1),
    'd-buy': el => { sessionStorage.setItem(DIRECT, JSON.stringify({ pid: el.dataset.pid, qty: parseInt($('#d-qty').value) || 1 })); go('/checkout', { direct: 1 }); },
    'd-quote': el => go('/quote', { pid: el.dataset.pid, qty: Math.max(parseInt($('#d-qty').value) || 1, 10) }),
    tab: el => { $$('.tabs button').forEach(b => b.classList.toggle('active', b === el)); $$('.tab-panel').forEach(p => p.classList.toggle('hidden', p.id !== el.dataset.t)); },
    cq: el => { const c = cart(); const l = c.find(x => x.pid === el.dataset.pid); if (!l) return; const p = getProduct(l.pid); l.qty = Math.max(1, Math.min(l.qty + +el.dataset.d, p?.review ? 999 : (p?.stock || 1))); saveCart(c); render(); },
    'cart-rm': el => { saveCart(cart().filter(x => x.pid !== el.dataset.pid)); render(); toast('상품을 삭제했습니다.'); },
    'cart-clear': () => { if (confirm('장바구니를 비우시겠습니까?')) { saveCart([]); render(); } },
    'qi-add': () => { quoteItems.push({ pid: '', qty: 1 }); $('#qi-list').innerHTML = quoteRows(); },
    'qi-rm': el => { quoteItems.splice(+el.dataset.i, 1); if (!quoteItems.length) quoteItems.push({ pid: '', qty: 1 }); $('#qi-list').innerHTML = quoteRows(); },
    'demo-fill': el => { const d = { demo: ['demo@example.com', 'demo1234'], admin: ['admin@example.com', 'admin1234'] }[el.dataset.u]; $('#l-email').value = d[0]; $('#l-pw').value = d[1]; },
    reorder: el => {
      const o = orders().find(x => x.id === el.dataset.id); if (!o) return;
      let added = 0, skipped = 0;
      o.items.forEach(it => { const p = getProduct(it.pid); if (p && p.stock > 0) { addToCart(it.pid, it.qty, true); added++; } else skipped++; });
      toast(`${added}개 품목을 장바구니에 담았습니다.${skipped ? ` (${skipped}개 품목은 품절/판매종료)` : ''}`);
      go('/cart');
    },
    'order-cancel': el => {
      if (!confirm('이 주문을 취소하시겠습니까?')) return;
      const os = orders(); const o = os.find(x => x.id === el.dataset.id);
      if (!o || !['입금대기', '결제완료'].includes(o.status)) return;
      o.status = '취소'; LS.set(K.orders, os); restock(o, +1); toast('주문이 취소되었습니다.'); render();
    },
    'reset-data': () => { if (confirm('모든 데모 데이터(상품·주문·회원·견적)를 초기 상태로 되돌립니다. 계속할까요?')) { seed(true); toast('데모 데이터를 초기화했습니다.'); go('/'); render(); } },
    'p-new': () => openProductModal(null),
    'p-edit': el => openProductModal(getProduct(el.dataset.id)),
    'p-del': el => { const p = getProduct(el.dataset.id); if (p && confirm(`'${p.name}' 상품을 삭제하시겠습니까?`)) { saveProducts(products().filter(x => x.id !== p.id)); saveCart(cart().filter(c => c.pid !== p.id)); toast('상품을 삭제했습니다.'); render(); } },
    'p-save': () => saveProductForm(),
    'o-view': el => {
      const o = orders().find(x => x.id === el.dataset.id); const u = users().find(x => x.id === o.userId);
      openModal({ title: `주문 상세 · ${esc(o.id)}`, wide: true, body: `${orderCard(o, true)}
        <table class="spec-table"><tr><th>주문자</th><td>${esc(u?.company)} / ${esc(u?.name)} (${esc(u?.email)})</td></tr><tr><th>받는 분</th><td>${esc(o.shipping.receiver)} · ${esc(o.shipping.phone)}</td></tr>
        <tr><th>배송지</th><td>${esc(o.shipping.addr1)} ${esc(o.shipping.addr2)}</td></tr><tr><th>요청사항</th><td>${esc(o.memo || '-')}</td></tr><tr><th>증빙</th><td>${{ tax: '전자세금계산서', cash: '현금영수증', none: '미발행' }[o.receipt] || '-'}</td></tr>
        <tr><th>금액 내역</th><td>공급가 ${won(o.sums.subtotal)} − 할인 ${won(o.sums.discount)} + 배송비 ${won(o.sums.shipping)} + VAT ${won(o.sums.vat)} = <b>${won(o.sums.total)}</b></td></tr></table>`, foot: '<button class="btn" data-act="modal-close">닫기</button>' });
    },
    'q-view': el => {
      const x = quotes().find(q => q.id === el.dataset.id);
      const est = x.items.reduce((s, it) => { const p = getProduct(it.pid); return s + (p ? p.price * it.qty * (1 - tierRate(it.qty)) : 0); }, 0);
      openModal({ title: `견적 처리 · ${esc(x.id)}`, wide: true, body: `
        <table class="spec-table" style="margin-bottom:16px"><tr><th>회사 / 담당자</th><td>${esc(x.company)} / ${esc(x.name)}</td></tr><tr><th>연락처</th><td>${esc(x.phone)} · ${esc(x.email)}</td></tr><tr><th>희망 납기 / 지역</th><td>${esc(x.due || '-')} / ${esc(x.region || '-')}</td></tr><tr><th>요청 사항</th><td>${esc(x.memo || '-')}</td></tr></table>
        <div class="table-wrap" style="margin-bottom:16px"><table class="data-table"><thead><tr><th>품번</th><th>품목</th><th style="text-align:right">수량</th><th style="text-align:right">정가 기준</th></tr></thead><tbody>
          ${x.items.map(it => { const p = getProduct(it.pid); return `<tr><td class="mono small">${esc(p?.partNo || '-')}</td><td>${esc(p?.name || '기타 품목 (요청사항 참조)')}</td><td style="text-align:right">${esc(it.qty)}</td><td style="text-align:right">${p ? won(p.price * it.qty * (1 - tierRate(it.qty))) : '-'}</td></tr>`; }).join('')}
          <tr><td colspan="3" style="text-align:right"><b>쇼핑몰 할인가 합계 (VAT 별도)</b></td><td style="text-align:right"><b>${won(est)}</b></td></tr></tbody></table></div>
        <form id="q-form" data-id="${x.id}"><div class="grid-2">
          <div class="field"><label>진행 상태</label><select class="input" name="status">${QUOTE_STATUS.map(s => `<option ${x.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
          <div class="field"><label>견적 금액 (VAT 별도)</label><input class="input" type="number" name="amount" value="${x.amount || Math.round(est * 0.95)}"></div></div>
          <div class="field"><label>고객 회신 메모</label><textarea class="input" name="reply" placeholder="고객 마이페이지에 표시됩니다.">${esc(x.reply)}</textarea></div></form>`,
        foot: '<button class="btn outline" data-act="modal-close">취소</button><button class="btn" data-act="q-save">저장</button>' });
    },
    'q-save': () => {
      const f = $('#q-form'); const d = formData(f); const qs = quotes(); const x = qs.find(q => q.id === f.dataset.id);
      Object.assign(x, { status: d.status, amount: Math.max(0, parseInt(d.amount) || 0), reply: d.reply.trim() });
      LS.set(K.quotes, qs); closeModal(); toast('견적 정보를 저장했습니다.'); render();
    }
  };

  function restock(o, sign) {
    const ps = products();
    o.items.forEach(it => { const p = ps.find(x => x.id === it.pid); if (p) p.stock = Math.max(0, p.stock + sign * it.qty); });
    saveProducts(ps);
  }

  function openProductModal(p) {
    openModal({ title: p ? '상품 수정' : '상품 등록', wide: true, body: productForm(p), foot: `<button class="btn outline" data-act="modal-close">취소</button><button class="btn" data-act="p-save">${p ? '저장' : '등록'}</button>` });
  }
  function saveProductForm() {
    const f = $('#p-form'); const fd = new FormData(f); const d = Object.fromEntries(fd.entries());
    const err = m => { $('#p-err').textContent = m; };
    if (!d.name.trim() || !d.partNo.trim()) return err('제품명과 품번을 입력하세요.');
    const price = parseInt(d.price); if (!(price >= 0)) return err('가격을 올바르게 입력하세요.');
    const ps = products(); const id = f.dataset.id;
    if (ps.some(p => p.partNo.toLowerCase() === d.partNo.trim().toLowerCase() && p.id !== id)) return err('이미 사용 중인 품번입니다.');
    const specs = {}; (d.specs || '').split('\n').forEach(line => { const i = line.indexOf(':'); if (i > 0) specs[line.slice(0, i).trim()] = line.slice(i + 1).trim(); });
    const data = { name: d.name.trim(), partNo: d.partNo.trim(), tech: d.tech, category: d.category, price, stock: Math.max(0, parseInt(d.stock) || 0), unit: d.unit.trim() || 'EA', color: d.color, compat: fd.getAll('compat'), desc: d.desc.trim(), specs, featured: !!d.featured };
    if (id) Object.assign(ps.find(x => x.id === id), data);
    else ps.push({ id: uid('n'), ...data });
    saveProducts(ps); closeModal(); toast(id ? '상품을 수정했습니다.' : '상품을 등록했습니다.'); render();
  }

  /* ---------------- 1:1 문의 ----------------
     접수하면 /api/inquiry (Vercel 서버리스 함수, api/inquiry.js) 가 Resend로
     ① 담당자 알림 메일 ② 고객 접수 안내 메일(선택 시) 을 발송합니다. */
  const INQUIRY_TYPES = ['제품 문의', '호환 장비 확인', '주문 · 배송', '기술 지원 · A/S', '거래 · 세금계산서', '기타'];
  function openInquiry(pid = '') {
    const u = me(); const p = pid ? getProduct(pid) : null;
    openModal({
      title: `${ic('chat', 20)} 1:1 문의하기`, wide: true,
      body: `<form id="inq-form" data-submit="inquiry" novalidate>
        <p class="muted small" style="margin:0 0 16px">문의를 남겨주시면 담당자가 확인 후 이메일로 답변드립니다. (평일 09:00 – 18:00, 영업일 기준 1일 이내)</p>
        <div class="hp" aria-hidden="true"><label>웹사이트<input name="website" tabindex="-1" autocomplete="off"></label></div>
        <div class="field"><label>문의 유형<span class="req">*</span></label>
          <div class="inq-types">${INQUIRY_TYPES.map((t, i) => `<label class="inq-type"><input type="radio" name="type" value="${t}" ${(p ? i === 0 : false) ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div></div>
        ${p ? `<div class="inq-product"><div class="td-thumb">${productSvg(p)}</div><div style="min-width:0"><div class="small muted mono">${esc(p.partNo)}</div><b>${esc(p.name)}</b></div><input type="hidden" name="partNo" value="${esc(p.partNo)}"><input type="hidden" name="productName" value="${esc(p.name)}"></div>` : ''}
        <div class="grid-2">
          <div class="field"><label>회사명<span class="req">*</span></label><input class="input" name="company" value="${esc(u?.company || '')}"></div>
          <div class="field"><label>담당자명<span class="req">*</span></label><input class="input" name="name" value="${esc(u?.name || '')}"></div>
          <div class="field"><label>이메일 (답변 받을 주소)<span class="req">*</span></label><input class="input" type="email" name="email" value="${esc(u?.email || '')}" autocomplete="email"></div>
          <div class="field"><label>연락처</label><input class="input" name="phone" value="${esc(u?.phone || '')}" inputmode="tel" placeholder="010-0000-0000"></div>
        </div>
        <div class="field"><label>사용 장비 (선택)</label><input class="input" name="equipment" placeholder="예: DIRECT-JET TP, REA JET UP"></div>
        <div class="field"><label>제목<span class="req">*</span></label><input class="input" name="subject" maxlength="80" value="${p ? esc(`[${p.partNo}] 상품 문의`) : ''}"></div>
        <div class="field"><label>문의 내용<span class="req">*</span> <span class="muted" id="inq-count" style="font-weight:400">0 / 2000</span></label><textarea class="input" name="message" maxlength="2000" style="min-height:130px" placeholder="문의하실 내용을 자세히 적어주세요. 장비 모델, 사용 중인 잉크 품번, 증상 등을 함께 적어주시면 더 빠르게 답변드릴 수 있습니다."></textarea></div>
        <div style="background:var(--bg-soft);border-radius:8px;padding:12px 14px;display:grid;gap:8px">
          <label class="check small"><input type="checkbox" name="notify" checked> ${ic('mail', 16)} 접수 완료 안내 메일 받기</label>
          <label class="check small"><input type="checkbox" name="agree"> [필수] 문의 답변을 위한 개인정보 수집·이용에 동의합니다.</label>
        </div>
        <p id="inq-err" class="small" style="color:var(--danger);min-height:20px;margin:10px 0 0"></p>
      </form>`,
      foot: `<button class="btn outline" data-act="modal-close">취소</button><button class="btn" type="submit" form="inq-form">${ic('mail', 16)} 문의 접수하기</button>`
    });
    const ta = $('#inq-form textarea[name=message]');
    ta.addEventListener('input', () => { $('#inq-count').textContent = `${ta.value.length} / 2000`; });
  }
  async function sendInquiry(data) {
    let res, body = {};
    try {
      res = await fetch('api/inquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      body = await res.json().catch(() => ({}));
    } catch { throw new Error('네트워크 오류로 문의를 보내지 못했습니다. 연결 상태를 확인한 뒤 다시 시도해 주세요.'); }
    if (!res.ok || !body.id) throw new Error((body.error ? body.error + (body.code ? ` (오류 코드: ${body.code})` : '') : null) || '문의 접수 중 오류가 발생했습니다. 잠시 후 다시 시도하거나 CIJ@CIJKOREA.COM으로 연락해 주세요.');
    return body;
  }
  function showInquiryDone(id, d, notified) {
    $('.modal-body').innerHTML = `<div style="text-align:center;padding:16px 4px 6px">
      <div style="width:64px;height:64px;border-radius:50%;background:var(--navy-50);display:grid;place-items:center;margin:0 auto 14px;color:var(--navy-800)">${ic('mail', 30)}</div>
      <h3 style="margin:0 0 6px;font-size:21px;color:var(--navy-800)">문의가 접수되었습니다</h3>
      <p class="muted" style="margin:0 0 18px">접수번호 <b class="mono" style="color:var(--navy-800)">${esc(id)}</b></p>
      <div class="card" style="text-align:left"><div class="card-body" style="padding:14px 18px">
        <div class="sum-row"><span class="muted">문의 유형</span><span>${esc(d.type)}</span></div>
        <div class="sum-row"><span class="muted">제목</span><span style="text-align:right">${esc(d.subject)}</span></div>
        <div class="sum-row"><span class="muted">답변 받을 이메일</span><span>${esc(d.email)}</span></div>
      </div></div>
      ${d.notify ? (notified
        ? `<div class="notice" style="margin-top:14px;text-align:left">${esc(d.email)} 주소로 접수 완료 안내 메일을 보냈습니다. 메일이 보이지 않으면 스팸함을 확인해 주세요.</div>`
        : `<div class="notice" style="margin-top:14px;text-align:left">문의는 정상 접수되었지만 안내 메일은 보내지 못했습니다. 답변은 입력하신 이메일로 드립니다.</div>`) : ''}
      <p class="small muted" style="margin:14px 0 0">담당자가 확인 후 영업일 기준 1일 이내에 답변드립니다.</p></div>`;
    $('.modal-foot').innerHTML = `<button class="btn" data-act="modal-close">확인</button>`;
  }

  /* ---------------- Change handlers ---------------- */
  const C = {
    'finder-mfr': el => {
      const m = window.MANUFACTURERS.find(x => x.id === el.value); const sel = $('#f-model');
      sel.disabled = !m;
      sel.innerHTML = `<option value="">${m ? '전체 모델' : '제조사를 먼저 선택'}</option>` + (m ? m.models.map(md => `<option value="${md.id}">${esc(md.name)} (${md.tech})</option>`).join('') : '');
    },
    'f-tech': el => setQ({ tech: el.value }),
    'f-cat': () => setQ({ cat: $$('[data-change="f-cat"]:checked').map(x => x.value).join(',') }),
    'f-mfr': el => setQ({ mfr: el.value, model: '' }),
    'f-model': el => setQ({ model: el.value }),
    'f-stock': el => setQ({ instock: el.checked ? '1' : '' }),
    'f-sort': el => setQ({ sort: el.value }),
    'cq-set': el => { const c = cart(); const l = c.find(x => x.pid === el.dataset.pid); const p = getProduct(el.dataset.pid); if (l) { l.qty = Math.max(1, Math.min(parseInt(el.value) || 1, p?.review ? 999 : (p?.stock || 1))); saveCart(c); render(); } },
    'qi-pid': el => { quoteItems[+el.dataset.i].pid = el.value; },
    'qi-qty': el => { quoteItems[+el.dataset.i].qty = Math.max(1, parseInt(el.value) || 1); },
    'same-addr': el => { const u = me(); const f = el.closest('form'); if (el.checked) { f.receiver.value = u.name; f.phone.value = u.phone; f.addr1.value = u.address || ''; } else { f.receiver.value = ''; f.phone.value = ''; f.addr1.value = ''; f.addr2.value = ''; } },
    'adm-s': el => go('/admin/products', { ...R.q, s: el.value }),
    'adm-t': el => go('/admin/products', { ...R.q, t: el.value }),
    'adm-st': el => go('/admin/orders', { st: el.value }),
    'p-feat': el => { const ps = products(); const p = ps.find(x => x.id === el.dataset.id); p.featured = el.checked; saveProducts(ps); toast(el.checked ? '추천 상품으로 지정했습니다.' : '추천 상품에서 해제했습니다.'); },
    'o-status': el => {
      const os = orders(); const o = os.find(x => x.id === el.dataset.id); const prev = o.status; const next = el.value;
      if (prev === next) return;
      if (next === '취소' && prev !== '취소') restock(o, +1);
      if (prev === '취소' && next !== '취소') restock(o, -1);
      o.status = next; LS.set(K.orders, os); toast(`주문 상태를 '${next}'(으)로 변경했습니다.`);
    }
  };

  /* ---------------- Submit handlers ---------------- */
  const S = {
    search: f => { const d = formData(f); go('/products', { q: d.q.trim(), field: d.field }); },
    inquiry: f => {
      const d = formData(f); const err = m => { $('#inq-err').textContent = m; };
      if (!d.type) return err('문의 유형을 선택해 주세요.');
      if (!d.company?.trim() || !d.name?.trim()) return err('회사명과 담당자명을 입력해 주세요.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((d.email || '').trim())) return err('답변 받을 이메일 주소를 확인해 주세요.');
      if (!d.subject?.trim() || !d.message?.trim()) return err('제목과 문의 내용을 입력해 주세요.');
      if (!d.agree) return err('개인정보 수집·이용에 동의해 주세요.');
      const btn = $('.modal-foot button[type=submit]'); const label = btn.innerHTML;
      btn.disabled = true; btn.textContent = '접수 중…'; err('');
      const data = { ...d, email: d.email.trim(), subject: d.subject.trim(), notify: !!d.notify, agree: true };
      sendInquiry(data)
        .then(r => showInquiryDone(r.id, data, r.notified))
        .catch(e => { err(e.message); btn.disabled = false; btn.innerHTML = label; });
    },
    finder: f => { const d = formData(f); if (!d.mfr && !d.q.trim()) { toast('제조사를 선택하거나 키워드를 입력하세요.'); return; } go('/products', { mfr: d.mfr, model: d.model, q: d.q.trim() }); },
    login: f => {
      toast('검토용 사이트에서는 로그인 정보를 처리하지 않습니다.'); return;
      const d = formData(f); const u = users().find(x => x.email.toLowerCase() === d.email.trim().toLowerCase());
      if (!u || u.pw !== hash(d.pw)) { $('#login-err').textContent = '이메일 또는 비밀번호가 일치하지 않습니다.'; return; }
      LS.set(K.session, u.id); toast(`${u.name}님, 환영합니다.`);
      const ret = f.dataset.return; location.hash = '#' + (ret || (u.role === 'admin' ? '/admin' : '/'));
    },
    signup: f => {
      toast('검토용 사이트에서는 개인정보를 등록하지 않습니다.'); return;
      const d = formData(f); const err = m => { $('#signup-err').textContent = m; };
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) return err('올바른 이메일을 입력하세요.');
      if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(d.pw)) return err('비밀번호는 영문과 숫자를 포함해 8자 이상이어야 합니다.');
      if (d.pw !== d.pw2) return err('비밀번호 확인이 일치하지 않습니다.');
      if (!d.company.trim() || !d.name.trim() || !d.phone.trim()) return err('회사명, 담당자명, 연락처를 입력하세요.');
      if (d.bizNo && !/^\d{3}-?\d{2}-?\d{5}$/.test(d.bizNo.trim())) return err('사업자등록번호 형식을 확인하세요 (000-00-00000).');
      if (!d.agree1 || !d.agree2) return err('필수 약관에 동의해 주세요.');
      const us = users();
      if (us.some(u => u.email.toLowerCase() === d.email.trim().toLowerCase())) return err('이미 가입된 이메일입니다.');
      const u = { id: uid('u'), email: d.email.trim(), pw: hash(d.pw), company: d.company.trim(), name: d.name.trim(), phone: d.phone.trim(), bizNo: d.bizNo.trim(), address: d.address.trim(), role: 'customer', joined: new Date().toISOString().slice(0, 10) };
      us.push(u); LS.set(K.users, us); LS.set(K.session, u.id);
      toast('회원가입이 완료되었습니다.'); location.hash = '#/';
    },
    checkout: f => {
      const d = formData(f);
      // 무통장입금은 주문이 브라우저에만 저장되고 입금 계좌도 자리표시 값이라 아직 막아 둡니다.
      // 신용카드는 Stripe 테스트 모드(sk_test_ 키만 허용)라 실제 청구 없이 결제 흐름을 확인할 수 있습니다.
      if (d.pay !== 'card') { toast('무통장입금 주문은 준비 중입니다. 신용카드(Stripe 테스트 결제)를 선택해 주세요.'); return; }
      if (!d.receiver.trim() || !d.phone.trim() || !d.addr1.trim()) { toast('배송지 정보를 모두 입력하세요.'); return; }
      if (!d.agree) { toast('주문 내용 확인에 동의해 주세요.'); return; }
      const direct = !!f.dataset.direct;
      const lines = checkoutLines({ direct });
      if (!lines.length) return;
      const u = me();
      const order = {
        id: `CK${ymd()}-${String(Math.floor(Math.random() * 9000) + 1000)}`, userId: u?.id || null, date: new Date().toISOString(),
        items: lines.map(({ pid, name, partNo, price, qty }) => ({ pid, name, partNo, price, qty })), sums: calc(lines),
        pay: d.pay, receipt: d.receipt, status: d.pay === 'bank' ? '입금대기' : '결제완료',
        shipping: { receiver: d.receiver.trim(), phone: d.phone.trim(), zip: '', addr1: d.addr1.trim(), addr2: d.addr2.trim() }, memo: d.memo === '요청사항 없음' ? '' : d.memo
      };
      const finish = () => {
        const os = orders(); os.push(order); LS.set(K.orders, os); restock(order, -1);
        if (direct) sessionStorage.removeItem(DIRECT); else saveCart([]);
        go('/complete/' + order.id);
      };
      if (d.pay === 'card') {
        // Stripe 결제창으로 이동. 주문은 결제 확인 후(verifyPayment) 저장합니다.
        localStorage.setItem(PENDING, JSON.stringify({ order, direct }));
        const btn = f.querySelector('button.btn.lg'); const label = btn.innerHTML; btn.disabled = true; btn.textContent = '결제창 여는 중…';
        fetch('api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderId: order.id, email: (d.email || '').trim(), items: order.items.map(i => ({ pid: i.pid, qty: i.qty })) }) })
          .then(async res => { const j = await res.json().catch(() => ({})); if (!res.ok || !j.url) throw new Error((j.error || '결제창을 열지 못했습니다.') + (j.code ? ` (오류 코드: ${j.code})` : '')); location.href = j.url; })
          .catch(e => { localStorage.removeItem(PENDING); btn.disabled = false; btn.innerHTML = label; toast(e.message.includes('fetch') ? '네트워크 오류로 결제창을 열지 못했습니다.' : e.message); });
      } else finish();
    },
    configure: f => {
      const d = new FormData(f);
      const lines = ['장비 맞춤 견적 문의', '기술방식: '+R.q.tech, ...['model','variant','material','content','width','speed','qty','company','name','email','phone','memo'].map(k=>k+': '+(d.get(k)||'미정')), '추가 옵션: '+d.getAll('option').join(', ')];
      location.href = 'mailto:CIJ@CIJKOREA.COM?subject='+encodeURIComponent('장비 맞춤 견적 문의')+'&body='+encodeURIComponent(lines.join('\n'));
    },
    quote: f => {
      toast('검토용 사이트입니다. 실제 견적은 CIJ@CIJKOREA.COM으로 문의해 주세요.'); return;
      const d = formData(f);
      const items = quoteItems.filter(i => i.pid);
      if (!items.length && !d.memo.trim()) { toast('품목을 선택하거나 요청 사항에 품목을 적어주세요.'); return; }
      if (!d.company.trim() || !d.name.trim() || !d.phone.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) { toast('회사명, 담당자명, 이메일, 연락처를 확인하세요.'); return; }
      if (!d.agree) { toast('개인정보 수집·이용에 동의해 주세요.'); return; }
      const qs = quotes();
      const id = `Q${ymd()}-${String(qs.length + 1).padStart(3, '0')}`;
      qs.push({ id, userId: me()?.id || null, date: new Date().toISOString(), company: d.company.trim(), name: d.name.trim(), email: d.email.trim(), phone: d.phone.trim(), due: d.due, region: d.region.trim(), memo: d.memo.trim(), items, status: '접수', amount: 0, reply: '' });
      LS.set(K.quotes, qs);
      $('#app').innerHTML = `<div class="auth-wrap wide"><div class="auth-card" style="text-align:center">
        <div style="width:64px;height:64px;border-radius:50%;background:var(--navy-50);display:grid;place-items:center;margin:0 auto 14px;color:var(--navy-800)">${ic('doc', 30)}</div>
        <h1>견적 요청이 접수되었습니다</h1><p class="muted">요청번호 <b class="mono" style="color:var(--navy-800)">${id}</b><br>담당자가 확인 후 ${esc(d.email.trim())} 으로 영업일 기준 1일 이내 회신드립니다.</p>
        <div style="display:flex;gap:8px;justify-content:center;margin-top:20px;flex-wrap:wrap">${me() ? '<a class="btn" href="#/mypage/quotes">견적 내역 보기</a>' : ''}<a class="btn outline" href="#/products">쇼핑 계속하기</a></div></div></div>`;
      window.scrollTo(0, 0);
    },
    profile: f => {
      const d = formData(f); const us = users(); const u = us.find(x => x.id === me().id);
      if (d.pw && !/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(d.pw)) { toast('비밀번호는 영문과 숫자를 포함해 8자 이상이어야 합니다.'); return; }
      Object.assign(u, { company: d.company.trim() || u.company, name: d.name.trim() || u.name, phone: d.phone.trim(), bizNo: d.bizNo.trim(), address: d.address.trim() });
      if (d.pw) u.pw = hash(d.pw);
      LS.set(K.users, us); toast('회원 정보를 저장했습니다.'); render();
    }
  };

  /* ---------------- Global listeners ---------------- */
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]'); if (!el) return;
    const fn = A[el.dataset.act]; if (!fn) return;
    if (el.tagName === 'A' || el.tagName === 'BUTTON') e.preventDefault();
    fn(el, e);
  });
  document.addEventListener('change', e => { const el = e.target.closest('[data-change]'); if (el && C[el.dataset.change]) C[el.dataset.change](el, e); });
  document.addEventListener('submit', e => { const f = e.target.closest('form[data-submit]'); if (f) { e.preventDefault(); S[f.dataset.submit](f); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); $('#drawer').classList.remove('open'); } });
  window.addEventListener('hashchange', render);

  seed();
  renderFooter();
  const fab = document.createElement('button');
  fab.className = 'inquiry-fab'; fab.dataset.act = 'inquiry'; fab.setAttribute('aria-label', '1:1 문의하기');
  fab.innerHTML = `${ic('chat', 22)}<span>문의하기</span>`;
  document.body.appendChild(fab);
  render();
})();
