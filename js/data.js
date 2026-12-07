/* Phase 1 review catalog — provisional prices; no verified stock or SKU */
window.SEED_VERSION = 5;
window.TECHS = [
  {
    "id": "TIJ",
    "name": "TIJ",
    "full": "Thermal Inkjet",
    "desc": "카트리지형 고해상도 인쇄"
  },
  {
    "id": "CIJ",
    "name": "CIJ",
    "full": "Continuous Inkjet",
    "desc": "연속식 잉크젯"
  },
  {
    "id": "DOD",
    "name": "DOD",
    "full": "Drop on Demand",
    "desc": "대문자 마킹"
  },
  {
    "id": "PIEZO",
    "name": "PIEZO",
    "full": "Piezo Inkjet",
    "desc": "고해상도 직인쇄"
  },
  {
    "id": "ST",
    "name": "ST",
    "full": "Spray Technology",
    "desc": "스프레이 마킹"
  },
  {
    "id": "LASER",
    "name": "LASER",
    "full": "Laser Marking",
    "desc": "광학 및 교체 부품"
  },
  {
    "id": "HANDHELD",
    "name": "HANDHELD",
    "full": "Handheld",
    "desc": "휴대용 마킹"
  },
  {
    "id": "LABELER",
    "name": "LABELER",
    "full": "Auto Labeler",
    "desc": "라벨러 교체 부품"
  },
  {
    "id": "SPECIAL",
    "name": "SPECIAL",
    "full": "Special Ink",
    "desc": "산업용 특수잉크"
  },
  {
    "id": "COMMON",
    "name": "COMMON",
    "full": "Parts & Accessories",
    "desc": "공통 부품"
  }
];
window.CATEGORIES = [{"id":"ink","name":"잉크"},{"id":"makeup","name":"메이크업(솔벤트)"},{"id":"cartridge","name":"카트리지"},{"id":"cleaning","name":"세척액·클리닝"},{"id":"parts","name":"유지보수 부품"},{"id":"etc","name":"기타 소모품"}];
window.MANUFACTURERS = [
  {
    "id": "directjet",
    "name": "DIRECT-JET",
    "models": [
      {
        "id": "dj-tp",
        "name": "TP Series",
        "tech": "TIJ"
      },
      {
        "id": "dj-laser",
        "name": "레이저 마킹기",
        "tech": "LASER"
      },
      {
        "id": "dj-hand",
        "name": "Hand-Jet",
        "tech": "HANDHELD"
      }
    ]
  },
  {
    "id": "reajet",
    "name": "REA JET",
    "models": [
      {
        "id": "rj-dod",
        "name": "DOD 2.0",
        "tech": "DOD"
      },
      {
        "id": "rj-up",
        "name": "UP",
        "tech": "PIEZO"
      },
      {
        "id": "rj-gk",
        "name": "GK",
        "tech": "PIEZO"
      },
      {
        "id": "rj-st",
        "name": "ST",
        "tech": "ST"
      }
    ]
  },
  {
    "id": "rottweil",
    "name": "ROTTWEIL",
    "models": [
      {
        "id": "rw-ijet",
        "name": "I-JET",
        "tech": "CIJ"
      }
    ]
  },
  {
    "id": "ubs",
    "name": "UBS",
    "models": [
      {
        "id": "ubs-piezo",
        "name": "PIEZO 제품군",
        "tech": "PIEZO"
      },
      {
        "id": "ubs-apl",
        "name": "APL",
        "tech": "LABELER"
      }
    ]
  },
  {
    "id": "reiner",
    "name": "REINER",
    "models": [
      {
        "id": "re-1025",
        "name": "jetStamp 1025 / sense",
        "tech": "HANDHELD"
      }
    ]
  },
  {
    "id": "cijkorea",
    "name": "CIJ KOREA",
    "models": [
      {
        "id": "ck-special",
        "name": "특수잉크",
        "tech": "SPECIAL"
      },
      {
        "id": "ck-common",
        "name": "공통 부품",
        "tech": "COMMON"
      }
    ]
  }
];
window.SEED_PRODUCTS = [
  {
    "id": "p401",
    "partNo": "검토-001",
    "name": "DIRECT-JET 솔벤트 블랙 카트리지",
    "tech": "TIJ",
    "category": "cartridge",
    "price": 85000,
    "compat": [
      "dj-tp"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "black",
    "featured": true,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p402",
    "partNo": "검토-002",
    "name": "DIRECT-JET 수성 블랙 카트리지",
    "tech": "TIJ",
    "category": "cartridge",
    "price": 55000,
    "compat": [
      "dj-tp"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "black",
    "featured": true,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p405",
    "partNo": "검토-003",
    "name": "DIRECT-JET 보안 인쇄용 카트리지",
    "tech": "TIJ",
    "category": "cartridge",
    "price": 95000,
    "compat": [
      "dj-tp"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "black",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p303",
    "partNo": "검토-004",
    "name": "DIRECT-JET 클리닝 와이프",
    "tech": "TIJ",
    "category": "cleaning",
    "price": 20000,
    "compat": [
      "dj-tp"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "clear",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p101",
    "partNo": "검토-005",
    "name": "ROTTWEIL 블랙 잉크",
    "tech": "CIJ",
    "category": "ink",
    "price": 120000,
    "compat": [
      "rw-ijet"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "black",
    "featured": true,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p104",
    "partNo": "검토-006",
    "name": "ROTTWEIL 안료 잉크",
    "tech": "CIJ",
    "category": "ink",
    "price": 180000,
    "compat": [
      "rw-ijet"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "black",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p201",
    "partNo": "검토-007",
    "name": "ROTTWEIL 메이크업",
    "tech": "CIJ",
    "category": "makeup",
    "price": 65000,
    "compat": [
      "rw-ijet"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "clear",
    "featured": true,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p301",
    "partNo": "검토-008",
    "name": "ROTTWEIL 세척액",
    "tech": "CIJ",
    "category": "cleaning",
    "price": 45000,
    "compat": [
      "rw-ijet"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "clear",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p701",
    "partNo": "검토-009",
    "name": "ROTTWEIL 잉크 필터",
    "tech": "CIJ",
    "category": "parts",
    "price": 90000,
    "compat": [
      "rw-ijet"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "part",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p501",
    "partNo": "검토-010",
    "name": "REA JET DOD 마킹 잉크",
    "tech": "DOD",
    "category": "ink",
    "price": 200000,
    "compat": [
      "rj-dod"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "black",
    "featured": true,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p502",
    "partNo": "검토-011",
    "name": "REA JET DOD 세척액",
    "tech": "DOD",
    "category": "cleaning",
    "price": 80000,
    "compat": [
      "rj-dod"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "clear",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p503",
    "partNo": "검토-012",
    "name": "REA JET DOD 노즐 부품",
    "tech": "DOD",
    "category": "parts",
    "price": 250000,
    "compat": [
      "rj-dod"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "part",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p601",
    "partNo": "검토-013",
    "name": "REA JET UP 잉크",
    "tech": "PIEZO",
    "category": "ink",
    "price": 250000,
    "compat": [
      "rj-up"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "black",
    "featured": true,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p602",
    "partNo": "검토-014",
    "name": "REA JET GK 잉크",
    "tech": "PIEZO",
    "category": "ink",
    "price": 200000,
    "compat": [
      "rj-gk"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "black",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p603",
    "partNo": "검토-015",
    "name": "REA JET UP 세척액",
    "tech": "PIEZO",
    "category": "cleaning",
    "price": 90000,
    "compat": [
      "rj-up"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "clear",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p604",
    "partNo": "검토-016",
    "name": "UBS 고해상도 인쇄용 잉크",
    "tech": "PIEZO",
    "category": "ink",
    "price": 220000,
    "compat": [
      "ubs-piezo"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "black",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p605",
    "partNo": "검토-017",
    "name": "UBS 세척액",
    "tech": "PIEZO",
    "category": "cleaning",
    "price": 85000,
    "compat": [
      "ubs-piezo"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "clear",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p606",
    "partNo": "검토-018",
    "name": "REA JET 프린트헤드",
    "tech": "PIEZO",
    "category": "parts",
    "price": 2500000,
    "compat": [
      "rj-up"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "part",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p801",
    "partNo": "검토-019",
    "name": "REA JET ST 스프레이 잉크",
    "tech": "ST",
    "category": "ink",
    "price": 180000,
    "compat": [
      "rj-st"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "black",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p802",
    "partNo": "검토-020",
    "name": "REA JET ST 노즐",
    "tech": "ST",
    "category": "parts",
    "price": 150000,
    "compat": [
      "rj-st"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "part",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p901",
    "partNo": "검토-021",
    "name": "DIRECT-JET F-Theta 렌즈",
    "tech": "LASER",
    "category": "parts",
    "price": 450000,
    "compat": [
      "dj-laser"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "part",
    "featured": true,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p902",
    "partNo": "검토-022",
    "name": "DIRECT-JET 보호 렌즈",
    "tech": "LASER",
    "category": "parts",
    "price": 90000,
    "compat": [
      "dj-laser"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "part",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p903",
    "partNo": "검토-023",
    "name": "DIRECT-JET 레이저 소스",
    "tech": "LASER",
    "category": "parts",
    "price": 3000000,
    "compat": [
      "dj-laser"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "part",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p904",
    "partNo": "검토-024",
    "name": "DIRECT-JET Galvo 스캐너",
    "tech": "LASER",
    "category": "parts",
    "price": 1500000,
    "compat": [
      "dj-laser"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "part",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p905",
    "partNo": "검토-025",
    "name": "레이저 집진기 필터",
    "tech": "LASER",
    "category": "parts",
    "price": 150000,
    "compat": [
      "dj-laser"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "part",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p1001",
    "partNo": "검토-026",
    "name": "REINER 전용 카트리지",
    "tech": "HANDHELD",
    "category": "cartridge",
    "price": 120000,
    "compat": [
      "re-1025"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "black",
    "featured": true,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p1002",
    "partNo": "검토-027",
    "name": "DIRECT-JET 휴대용 카트리지",
    "tech": "HANDHELD",
    "category": "cartridge",
    "price": 85000,
    "compat": [
      "dj-hand"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "black",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p1003",
    "partNo": "검토-028",
    "name": "REINER 충전 관련 부품",
    "tech": "HANDHELD",
    "category": "parts",
    "price": 90000,
    "compat": [
      "re-1025"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "part",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p1101",
    "partNo": "검토-029",
    "name": "UBS 라벨러 리본",
    "tech": "LABELER",
    "category": "etc",
    "price": 45000,
    "compat": [
      "ubs-apl"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "black",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p1102",
    "partNo": "검토-030",
    "name": "UBS 라벨러 교체 롤러",
    "tech": "LABELER",
    "category": "parts",
    "price": 180000,
    "compat": [
      "ubs-apl"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "part",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p120",
    "partNo": "검토-031",
    "name": "CIJ KOREA 고온 내열 잉크",
    "tech": "SPECIAL",
    "category": "ink",
    "price": 180000,
    "compat": [
      "ck-special"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "black",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p121",
    "partNo": "검토-032",
    "name": "CIJ KOREA 식용 잉크",
    "tech": "SPECIAL",
    "category": "ink",
    "price": 180000,
    "compat": [
      "ck-special"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "black",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p122",
    "partNo": "검토-033",
    "name": "CIJ KOREA 보안 잉크",
    "tech": "SPECIAL",
    "category": "ink",
    "price": 180000,
    "compat": [
      "ck-special"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "black",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p123",
    "partNo": "검토-034",
    "name": "CIJ KOREA 고접착 잉크",
    "tech": "SPECIAL",
    "category": "ink",
    "price": 180000,
    "compat": [
      "ck-special"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "black",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p124",
    "partNo": "검토-035",
    "name": "CIJ KOREA 내알코올 잉크",
    "tech": "SPECIAL",
    "category": "ink",
    "price": 180000,
    "compat": [
      "ck-special"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "black",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p125",
    "partNo": "검토-036",
    "name": "CIJ KOREA 할로겐 프리 잉크",
    "tech": "SPECIAL",
    "category": "ink",
    "price": 180000,
    "compat": [
      "ck-special"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "black",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p130",
    "partNo": "검토-037",
    "name": "포토센서",
    "tech": "COMMON",
    "category": "parts",
    "price": 100000,
    "compat": [
      "ck-common"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "part",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p131",
    "partNo": "검토-038",
    "name": "엔코더",
    "tech": "COMMON",
    "category": "parts",
    "price": 100000,
    "compat": [
      "ck-common"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "part",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p132",
    "partNo": "검토-039",
    "name": "헤드 브라켓",
    "tech": "COMMON",
    "category": "parts",
    "price": 100000,
    "compat": [
      "ck-common"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "part",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p133",
    "partNo": "검토-040",
    "name": "잉크 공급 튜브",
    "tech": "COMMON",
    "category": "parts",
    "price": 100000,
    "compat": [
      "ck-common"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "part",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p134",
    "partNo": "검토-041",
    "name": "펌프",
    "tech": "COMMON",
    "category": "parts",
    "price": 100000,
    "compat": [
      "ck-common"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "part",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "p135",
    "partNo": "검토-042",
    "name": "통신 케이블",
    "tech": "COMMON",
    "category": "parts",
    "price": 100000,
    "compat": [
      "ck-common"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "part",
    "featured": false,
    "desc": "등록 검토용 상품군입니다. 실제 품번, 용량, 호환성, 공급 가능 여부 및 가격은 담당자 확인이 필요합니다.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true
  },
  {
    "id": "rea42",
    "partNo": "검토-043",
    "name": "REA JET DOD 흡수성 소재용 잉크",
    "tech": "DOD",
    "category": "ink",
    "price": 200000,
    "compat": [
      "rj-dod"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "black",
    "featured": false,
    "desc": "제조사 공식 제품군 기준. 실제 품번, 용량, 공급 가능 여부 및 가격 확인 필요.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true,
    "sourceTitle": "DOD inks absorbent surfaces",
    "sourceUrl": "https://www.rea-jet.com/en/products/consumables"
  },
  {
    "id": "rea43",
    "partNo": "검토-044",
    "name": "REA JET DOD 비흡수성 소재용 잉크",
    "tech": "DOD",
    "category": "ink",
    "price": 200000,
    "compat": [
      "rj-dod"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "black",
    "featured": false,
    "desc": "제조사 공식 제품군 기준. 실제 품번, 용량, 공급 가능 여부 및 가격 확인 필요.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true,
    "sourceTitle": "DOD inks non-absorbent surfaces",
    "sourceUrl": "https://www.rea-jet.com/en/products/consumables"
  },
  {
    "id": "rea44",
    "partNo": "검토-045",
    "name": "REA JET DOD 내열 잉크",
    "tech": "DOD",
    "category": "ink",
    "price": 250000,
    "compat": [
      "rj-dod"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "black",
    "featured": false,
    "desc": "제조사 공식 제품군 기준. 실제 품번, 용량, 공급 가능 여부 및 가격 확인 필요.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true,
    "sourceTitle": "DOD inks temperature resistant",
    "sourceUrl": "https://www.rea-jet.com/en/products/consumables"
  },
  {
    "id": "rea45",
    "partNo": "검토-046",
    "name": "REA JET DOD 유분 침투형 잉크",
    "tech": "DOD",
    "category": "ink",
    "price": 250000,
    "compat": [
      "rj-dod"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "black",
    "featured": false,
    "desc": "제조사 공식 제품군 기준. 실제 품번, 용량, 공급 가능 여부 및 가격 확인 필요.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true,
    "sourceTitle": "DOD inks oil penetrating",
    "sourceUrl": "https://www.rea-jet.com/en/products/consumables"
  },
  {
    "id": "rea46",
    "partNo": "검토-047",
    "name": "REA JET DOD 형광 잉크",
    "tech": "DOD",
    "category": "ink",
    "price": 250000,
    "compat": [
      "rj-dod"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "black",
    "featured": false,
    "desc": "제조사 공식 제품군 기준. 실제 품번, 용량, 공급 가능 여부 및 가격 확인 필요.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true,
    "sourceTitle": "DOD fluorescent inks",
    "sourceUrl": "https://www.rea-jet.com/en/products/consumables"
  },
  {
    "id": "rea47",
    "partNo": "검토-048",
    "name": "REA JET PIEZO 흡수성 소재용 잉크",
    "tech": "PIEZO",
    "category": "ink",
    "price": 250000,
    "compat": [
      "rj-up"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "black",
    "featured": false,
    "desc": "제조사 공식 제품군 기준. 실제 품번, 용량, 공급 가능 여부 및 가격 확인 필요.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true,
    "sourceTitle": "UP Inks absorbent surfaces",
    "sourceUrl": "https://www.rea-jet.com/en/products/consumables"
  },
  {
    "id": "rea48",
    "partNo": "검토-049",
    "name": "REA JET PIEZO 속건성 잉크",
    "tech": "PIEZO",
    "category": "ink",
    "price": 250000,
    "compat": [
      "rj-up"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "black",
    "featured": false,
    "desc": "제조사 공식 제품군 기준. 실제 품번, 용량, 공급 가능 여부 및 가격 확인 필요.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true,
    "sourceTitle": "UP inks quick-drying",
    "sourceUrl": "https://www.rea-jet.com/en/products/consumables"
  },
  {
    "id": "rea49",
    "partNo": "검토-050",
    "name": "REA JET ST 고온 내열 마킹 잉크",
    "tech": "ST",
    "category": "ink",
    "price": 250000,
    "compat": [
      "rj-st"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "black",
    "featured": false,
    "desc": "제조사 공식 제품군 기준. 실제 품번, 용량, 공급 가능 여부 및 가격 확인 필요.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true,
    "sourceTitle": "ST Marking inks resistant to high temperatures",
    "sourceUrl": "https://www.rea-jet.com/en/products/consumables"
  },
  {
    "id": "rea50",
    "partNo": "검토-051",
    "name": "REA JET ST 제거형 마킹 잉크",
    "tech": "ST",
    "category": "ink",
    "price": 180000,
    "compat": [
      "rj-st"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "black",
    "featured": false,
    "desc": "제조사 공식 제품군 기준. 실제 품번, 용량, 공급 가능 여부 및 가격 확인 필요.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true,
    "sourceTitle": "ST marking inks removable",
    "sourceUrl": "https://www.rea-jet.com/en/products/consumables"
  },
  {
    "id": "rea51",
    "partNo": "검토-052",
    "name": "REA JET ST 형광 마킹 잉크",
    "tech": "ST",
    "category": "ink",
    "price": 220000,
    "compat": [
      "rj-st"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "black",
    "featured": false,
    "desc": "제조사 공식 제품군 기준. 실제 품번, 용량, 공급 가능 여부 및 가격 확인 필요.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true,
    "sourceTitle": "ST fluorescent marking inks",
    "sourceUrl": "https://www.rea-jet.com/en/products/consumables"
  },
  {
    "id": "rea52",
    "partNo": "검토-053",
    "name": "REA JET ST 레이저 감응 잉크",
    "tech": "ST",
    "category": "ink",
    "price": 250000,
    "compat": [
      "rj-st"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "black",
    "featured": false,
    "desc": "제조사 공식 제품군 기준. 실제 품번, 용량, 공급 가능 여부 및 가격 확인 필요.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true,
    "sourceTitle": "ST marking inks laser sensitive",
    "sourceUrl": "https://www.rea-jet.com/en/products/consumables"
  },
  {
    "id": "rea53",
    "partNo": "검토-054",
    "name": "REA JET PIEZO 무용제 잉크",
    "tech": "PIEZO",
    "category": "ink",
    "price": 200000,
    "compat": [
      "rj-gk"
    ],
    "stock": 0,
    "unit": "EA",
    "color": "black",
    "featured": false,
    "desc": "제조사 공식 제품군 기준. 실제 품번, 용량, 공급 가능 여부 및 가격 확인 필요.",
    "specs": {
      "가격": "임시 검토가 (VAT 별도)",
      "공급": "확인 후 견적"
    },
    "review": true,
    "sourceTitle": "GK inks solvent-free",
    "sourceUrl": "https://www.rea-jet.com/en/products/consumables"
  }
];
