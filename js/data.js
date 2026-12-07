/* CIJ KOREA STORE — 예시 데이터 (실제 운영 시 서버/DB 데이터로 교체) */
window.SEED_VERSION = 3;

window.TECHS = [
  { id: 'TIJ', name: 'TIJ', full: 'Thermal Inkjet', desc: '열전사 잉크젯 · 카트리지 교체형, 고해상도 박스·포장 코딩' },
  { id: 'CIJ', name: 'CIJ', full: 'Continuous Inkjet', desc: '연속식 잉크젯 · 고속 라인의 유통기한·로트 마킹' },
  { id: 'DOD', name: 'DOD', full: 'Drop on Demand', desc: '밸브젯 대문자 마킹 · 박스·팔레트 외부 표기' },
  { id: 'PIEZO', name: 'PIEZO', full: 'Piezo Inkjet', desc: '피에조 헤드 · UV/오일 잉크 고해상도 산업 인쇄' }
];

window.CATEGORIES = [
  { id: 'ink', name: '잉크' },
  { id: 'makeup', name: '메이크업(솔벤트)' },
  { id: 'cartridge', name: '카트리지' },
  { id: 'cleaning', name: '세척액·클리닝' },
  { id: 'parts', name: '유지보수 부품' },
  { id: 'etc', name: '기타 소모품' }
];

window.MANUFACTURERS = [
  { id: 'videojet', name: 'Videojet', models: [
    { id: 'vj-1580', name: '1580', tech: 'CIJ' },
    { id: 'vj-1860', name: '1860', tech: 'CIJ' },
    { id: 'vj-1280', name: '1280', tech: 'CIJ' },
    { id: 'vj-8610', name: '8610', tech: 'TIJ' } ] },
  { id: 'domino', name: 'Domino', models: [
    { id: 'dm-ax350i', name: 'Ax350i', tech: 'CIJ' },
    { id: 'dm-ax550i', name: 'Ax550i', tech: 'CIJ' },
    { id: 'dm-gx150i', name: 'Gx150i', tech: 'TIJ' },
    { id: 'dm-k600i', name: 'K600i', tech: 'PIEZO' } ] },
  { id: 'markem', name: 'Markem-Imaje', models: [
    { id: 'mi-9450', name: '9450', tech: 'CIJ' },
    { id: 'mi-9750', name: '9750', tech: 'CIJ' },
    { id: 'mi-5800', name: '5800', tech: 'DOD' } ] },
  { id: 'linx', name: 'Linx', models: [
    { id: 'lx-8900', name: '8900', tech: 'CIJ' },
    { id: 'lx-cj400', name: 'CJ400', tech: 'CIJ' },
    { id: 'lx-tj725', name: 'TJ725', tech: 'TIJ' } ] },
  { id: 'hitachi', name: 'Hitachi', models: [
    { id: 'ht-uxd', name: 'UX-D160W', tech: 'CIJ' },
    { id: 'ht-ux2', name: 'UX2 시리즈', tech: 'CIJ' } ] },
  { id: 'hp', name: 'HP TIJ 2.5 기반', models: [
    { id: 'hp-tij25', name: 'TIJ 2.5 범용 코더', tech: 'TIJ' } ] },
  { id: 'reajet', name: 'REA JET', models: [
    { id: 'rj-dod', name: 'DOD 2.0', tech: 'DOD' } ] },
  { id: 'ricoh', name: 'Ricoh', models: [
    { id: 'rc-gen5', name: 'Gen5 헤드 시스템', tech: 'PIEZO' } ] }
];

(function () {
  const VJ = ['vj-1580', 'vj-1860', 'vj-1280'];
  const DM = ['dm-ax350i', 'dm-ax550i'];
  const MI = ['mi-9450', 'mi-9750'];
  const LX = ['lx-8900', 'lx-cj400'];
  const HT = ['ht-uxd', 'ht-ux2'];
  const ALL_CIJ = [...VJ, ...DM, ...MI, ...LX, ...HT];
  const TIJ = ['vj-8610', 'dm-gx150i', 'lx-tj725', 'hp-tij25'];
  const PZ = ['rc-gen5', 'dm-k600i'];
  const DOD = ['mi-5800', 'rj-dod'];

  const P = (id, partNo, name, tech, category, price, compat, o = {}) => Object.assign({
    id, partNo, name, tech, category, price, compat,
    stock: 120, unit: 'EA', color: 'black', featured: false,
    desc: '', specs: {}
  }, o);

  window.SEED_PRODUCTS = [
    P('p101', 'CK-I101-BK', 'MEK 베이스 블랙 잉크 800ml', 'CIJ', 'ink', 98000, VJ, { featured: true, badge: 'BEST', stock: 240,
      desc: '고속 생산 라인에 최적화된 MEK 베이스 범용 블랙 잉크입니다. 빠른 건조와 높은 대비로 PET·캔·필름 등 다양한 소재에 선명한 유통기한·로트번호 인쇄가 가능합니다.',
      specs: { '용량': '800ml', '색상': '블랙', '베이스': 'MEK', '건조시간': '약 1초', '적합 소재': 'PET, 금속캔, 필름, 코팅지', '보관기간': '제조일로부터 12개월' } }),
    P('p102', 'CK-I102-BK', '에탄올 베이스 블랙 잉크 800ml (저취)', 'CIJ', 'ink', 92000, DM, { featured: true, stock: 180,
      desc: 'MEK 대비 냄새가 적은 에탄올 베이스 잉크로 식품·제약 공장 작업 환경 개선에 적합합니다.',
      specs: { '용량': '800ml', '색상': '블랙', '베이스': '에탄올', '건조시간': '약 2초', '적합 소재': '종이, 골판지, PE 필름', '보관기간': '12개월' } }),
    P('p103', 'CK-I103-BK', '고밀착 블랙 잉크 (플라스틱·유리용) 800ml', 'CIJ', 'ink', 105000, MI, { stock: 90,
      desc: '비흡수 소재에 대한 밀착력을 강화한 고성능 잉크입니다. 냉장·냉동 환경, 결로 표면에서도 우수한 내구성을 보입니다.',
      specs: { '용량': '800ml', '색상': '블랙', '베이스': 'MEK/아세톤', '건조시간': '약 1초', '적합 소재': 'PP, PE, 유리, 결로 표면', '보관기간': '12개월' } }),
    P('p104', 'CK-I111-WH', '화이트 피그먼트 잉크 800ml', 'CIJ', 'ink', 148000, ['vj-1580', 'vj-1860', 'lx-8900'], { color: 'white', featured: true, badge: 'NEW', stock: 45,
      desc: '어두운 색상 소재·케이블·전선에 선명하게 인쇄되는 고은폐 화이트 피그먼트 잉크. 사용 전 충분히 흔들어 주십시오.',
      specs: { '용량': '800ml', '색상': '화이트', '베이스': 'MEK', '건조시간': '약 2초', '적합 소재': '흑색 케이블, 고무, 짙은 색 PE', '보관기간': '9개월' } }),
    P('p105', 'CK-I121-TC', '열변색 레토르트 잉크 800ml', 'CIJ', 'ink', 128000, HT, { color: 'blue', stock: 30,
      desc: '레토르트 살균 공정 후 색상이 변하여 살균 여부를 육안으로 확인할 수 있는 특수 잉크입니다.',
      specs: { '용량': '800ml', '색상': '청색 → 흑색 (살균 후)', '베이스': 'MEK', '적합 소재': '레토르트 파우치, 캔', '보관기간': '9개월' } }),
    P('p106', 'CK-I131-YL', '옐로우 잉크 800ml', 'CIJ', 'ink', 112000, LX, { color: 'yellow', stock: 60,
      desc: '어두운 배경에 높은 시인성을 제공하는 옐로우 잉크.',
      specs: { '용량': '800ml', '색상': '옐로우', '베이스': 'MEK', '건조시간': '약 1.5초', '보관기간': '12개월' } }),

    P('p201', 'CK-M201', 'MEK 메이크업(솔벤트) 800ml', 'CIJ', 'makeup', 52000, VJ, { color: 'clear', featured: true, stock: 300,
      desc: 'MEK 베이스 잉크의 점도 유지를 위한 전용 메이크업 솔벤트입니다. 잉크와 동일 계열 제품을 사용해 주십시오.',
      specs: { '용량': '800ml', '베이스': 'MEK', '용도': '잉크 점도 보정', '보관기간': '24개월' } }),
    P('p202', 'CK-M202', '에탄올 메이크업(솔벤트) 800ml', 'CIJ', 'makeup', 49000, DM, { color: 'clear', stock: 210,
      specs: { '용량': '800ml', '베이스': '에탄올', '용도': '잉크 점도 보정', '보관기간': '24개월' },
      desc: '에탄올 베이스 잉크 전용 메이크업.' }),
    P('p203', 'CK-M203', '메이크업 솔벤트 1L', 'CIJ', 'makeup', 55000, MI, { color: 'clear', stock: 150,
      specs: { '용량': '1L', '베이스': 'MEK', '보관기간': '24개월' }, desc: 'Markem-Imaje 9000 시리즈 호환 메이크업.' }),
    P('p204', 'CK-M204', '메이크업 솔벤트 800ml (Linx·Hitachi용)', 'CIJ', 'makeup', 50000, [...LX, ...HT], { color: 'clear', stock: 170,
      specs: { '용량': '800ml', '베이스': 'MEK', '보관기간': '24개월' }, desc: 'Linx, Hitachi CIJ 장비 호환 메이크업 솔벤트.' }),

    P('p301', 'CK-C301', 'MEK 세척액 1L', 'CIJ', 'cleaning', 38000, [...VJ, ...LX, ...MI], { color: 'clear', featured: true, stock: 260,
      desc: '프린트헤드, 노즐, 거터 세척용 MEK 세척액. 장비 정지 전·후 노즐 막힘을 예방합니다.',
      specs: { '용량': '1L', '베이스': 'MEK', '용도': '헤드·노즐·거터 세척', '보관기간': '24개월' } }),
    P('p302', 'CK-C302', '에탄올 세척액 1L', 'CIJ', 'cleaning', 35000, [...DM, ...HT], { color: 'clear', stock: 190,
      specs: { '용량': '1L', '베이스': '에탄올', '보관기간': '24개월' }, desc: '에탄올 계열 장비 전용 세척액.' }),
    P('p303', 'CK-C303', 'TIJ 노즐 클리닝 와이프 (100매)', 'TIJ', 'cleaning', 18000, TIJ, { color: 'clear', stock: 400, unit: 'BOX',
      specs: { '구성': '100매/박스', '재질': '무진 폴리에스터', '용도': 'TIJ 카트리지 노즐면 세척' }, desc: '보풀이 없는 무진 와이프로 TIJ 노즐면을 안전하게 닦아냅니다.' }),
    P('p304', 'CK-C304', '프린트헤드 세척 스프레이 400ml', 'CIJ', 'cleaning', 22000, ALL_CIJ, { color: 'clear', stock: 320,
      specs: { '용량': '400ml', '형태': '에어로졸', '용도': '헤드 외부·편향판 세척' }, desc: '분사형으로 헤드 내부 구조물에 손쉽게 사용할 수 있는 세척 스프레이.' }),

    P('p401', 'CK-T401-BK', 'TIJ 2.5 솔벤트 블랙 카트리지 42ml', 'TIJ', 'cartridge', 45000, TIJ, { featured: true, badge: 'BEST', stock: 500,
      desc: '비흡수 소재에도 빠르게 건조되는 솔벤트 잉크 카트리지. 600dpi 고해상도 바코드·2D 코드 인쇄 가능.',
      specs: { '용량': '42ml', '색상': '블랙', '잉크 타입': '솔벤트', '해상도': '최대 600dpi', '디캡 타임': '약 30분', '적합 소재': '코팅지, 필름, 블리스터' } }),
    P('p402', 'CK-T402-BK', 'TIJ 2.5 수성 블랙 카트리지 (종이·박스용)', 'TIJ', 'cartridge', 32000, ['hp-tij25', 'lx-tj725'], { stock: 620,
      specs: { '용량': '42ml', '색상': '블랙', '잉크 타입': '수성', '적합 소재': '골판지, 종이, 목재' }, desc: '흡수성 소재 전용 경제형 수성 카트리지.' }),
    P('p403', 'CK-T403-BK', 'TIJ 2.5 속건성 블랙 카트리지 (비흡수 소재)', 'TIJ', 'cartridge', 52000, ['vj-8610', 'dm-gx150i'], { stock: 210,
      specs: { '용량': '42ml', '색상': '블랙', '잉크 타입': '속건 솔벤트', '건조시간': '1초 이내' }, desc: '고속 라인 및 비흡수 소재에 최적화된 속건 카트리지.' }),
    P('p404', 'CK-T404-RD', 'TIJ 2.5 레드 카트리지', 'TIJ', 'cartridge', 38000, ['hp-tij25'], { color: 'red', stock: 140,
      specs: { '용량': '42ml', '색상': '레드', '잉크 타입': '수성' }, desc: '구분 표기용 레드 카트리지.' }),
    P('p405', 'CK-T405-UV', 'TIJ UV 형광 카트리지 (보안 인쇄)', 'TIJ', 'cartridge', 58000, ['hp-tij25', 'lx-tj725'], { color: 'uv', badge: 'NEW', stock: 80,
      specs: { '용량': '42ml', '색상': '무색 (UV 365nm 발광)', '용도': '위변조 방지 보안 코드' }, desc: '일반 조명에서는 보이지 않고 UV 조사 시 발광하는 보안 인쇄용 카트리지.' }),

    P('p501', 'CK-D501-BK', 'DOD 대문자 블랙 잉크 1L (박스 마킹)', 'DOD', 'ink', 89000, DOD, { featured: true, stock: 110,
      specs: { '용량': '1L', '색상': '블랙', '베이스': '오일/솔벤트', '적합 소재': '골판지, 목재 팔레트' }, desc: '외부 박스·팔레트용 대문자 마킹 잉크. 노즐 막힘이 적어 유지보수가 간편합니다.' }),
    P('p502', 'CK-D502', 'DOD 밸브젯 세척액 1L', 'DOD', 'cleaning', 42000, DOD, { color: 'clear', stock: 95,
      specs: { '용량': '1L', '용도': '밸브·노즐 세척' }, desc: 'DOD 밸브젯 헤드 플러싱 및 보관용 세척액.' }),

    P('p601', 'CK-P601-BK', '피에조 UV 경화 잉크 블랙 1L', 'PIEZO', 'ink', 210000, PZ, { featured: true, stock: 40,
      specs: { '용량': '1L', '색상': '블랙', '경화방식': 'UV LED 395nm', '적합 소재': '플라스틱, 금속, 유리' }, desc: '즉시 경화되는 UV 잉크로 내마모·내화학성이 우수합니다.' }),
    P('p602', 'CK-P602-BK', '피에조 오일 베이스 고해상도 잉크 1L', 'PIEZO', 'ink', 175000, PZ, { stock: 55,
      specs: { '용량': '1L', '색상': '블랙', '베이스': '오일', '적합 소재': '골판지, 종이 포장재' }, desc: '흡수성 포장재용 고해상도 오일 잉크. 장시간 헤드 개방에도 안정적입니다.' }),
    P('p603', 'CK-P603', '피에조 헤드 플러싱액 1L', 'PIEZO', 'cleaning', 68000, PZ, { color: 'clear', stock: 70,
      specs: { '용량': '1L', '용도': '헤드 플러싱·장기 보관' }, desc: '잉크 교체 및 장기 정지 시 헤드 보호를 위한 플러싱액.' }),

    P('p701', 'CK-S701', 'CIJ 메인 잉크 필터', 'CIJ', 'parts', 76000, ['vj-1580', 'vj-1860'], { stock: 85, color: 'part',
      specs: { '여과 등급': '10µm', '교체 주기': '약 6개월 / 4,000시간', '재질': 'PP 하우징' }, desc: '잉크 시스템 오염물을 걸러내 노즐 막힘을 방지하는 메인 필터.' }),
    P('p702', 'CK-S702', '노즐 어셈블리 60µm', 'CIJ', 'parts', 420000, DM, { stock: 12, color: 'part',
      specs: { '노즐 구경': '60µm', '재질': '스테인리스/세라믹' }, desc: '표준 문자 높이용 60µm 노즐 어셈블리. 장착 후 위상 조정이 필요합니다.' }),
    P('p703', 'CK-S703', '프리필터 세트 (5개입)', 'CIJ', 'parts', 58000, LX, { stock: 140, color: 'part', unit: 'SET',
      specs: { '구성': '5개입', '여과 등급': '40µm' }, desc: '잉크·메이크업 흡입 라인용 프리필터.' }),
    P('p704', 'CK-S704', '6개월 정기 유지보수 키트', 'CIJ', 'parts', 285000, MI, { featured: true, stock: 25, color: 'part', unit: 'KIT',
      specs: { '구성': '메인필터, 프리필터, 오링 세트, 세척액 1L', '교체 주기': '6개월' }, desc: '정기 점검에 필요한 소모 부품을 한 번에 구성한 유지보수 키트.' }),
    P('p705', 'CK-S705', '펌프 다이어프램', 'CIJ', 'parts', 132000, HT, { stock: 18, color: 'part',
      specs: { '재질': 'PTFE', '교체 주기': '약 12개월' }, desc: '잉크 순환 펌프용 교체 다이어프램.' }),
    P('p706', 'CK-S706', '차지 전극·편향판 세트', 'CIJ', 'parts', 195000, ['vj-1280'], { stock: 8, color: 'part', unit: 'SET',
      specs: { '구성': '차지 전극 1, 편향판 1', '재질': '스테인리스' }, desc: '인쇄 품질 저하 시 교체하는 헤드 핵심 부품 세트.' }),

    P('p801', 'CK-E801', '잉크 보충 깔대기·보호장갑 세트', 'CIJ', 'etc', 15000, ALL_CIJ, { stock: 300, color: 'part', unit: 'SET',
      specs: { '구성': '깔대기 2, 니트릴 장갑 10쌍' }, desc: '잉크·솔벤트 보충 작업용 안전 세트.' }),
    P('p802', 'CK-E802', '솔벤트 폐액 회수통 5L', 'CIJ', 'etc', 27000, ALL_CIJ, { stock: 75, color: 'part',
      specs: { '용량': '5L', '재질': 'HDPE, 내용제성' }, desc: '세척 후 발생하는 폐솔벤트를 안전하게 보관하는 회수통.' })
  ];
})();
