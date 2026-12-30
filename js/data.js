/* ==========================================================================
   Micro Studio — 3호기 Tuck-End Box Dieline Generator (UI v2.8)
   Data: 12 Industry Presets, Paper Specs, Font Metadata, 4-Lang I18N
   ========================================================================== */
(function (root) {
  'use strict';

  const DL = (root.DL = root.DL || {});

  DL.CONSTANTS = {
    STORAGE_KEY: 'micro_dieline_v2_state',
    MM_PER_IN: 25.4,
    GUMROAD_URL: 'https://kdhorizon20.gumroad.com/l/fcpsyr',
    PAYPAL_URL: 'https://paypal.me/kdh8055'
  };

  /* Standard CAD / Print Shop / Monochrome Line Color Schemes */
  DL.COLOR_SCHEMES = {
    standard: {
      cut: '#FF0000',
      fold: '#0055FF',
      bleed: '#00A651',
      label: '#2563EB',
      inch: '#DC2626',
      dimAccent: '#0F172A',
      dimSub: '#475569',
      dimStroke: '#94A3B8',
      dimAccentStroke: '#334155',
      paperOk: '#2563EB',
      paperWarn: '#D97706',
      specCut: 'RED: Cut',
      specFold: 'BLUE DASH: Fold',
      specBleed: 'GREEN'
    },
    print: {
      cut: '#EC008C',
      fold: '#00AEEF',
      bleed: '#00A651',
      label: '#0284C7',
      inch: '#EC008C',
      dimAccent: '#0F172A',
      dimSub: '#475569',
      dimStroke: '#94A3B8',
      dimAccentStroke: '#334155',
      paperOk: '#0284C7',
      paperWarn: '#D97706',
      specCut: 'MAGENTA: Cut',
      specFold: 'CYAN DASH: Fold',
      specBleed: 'GREEN'
    },
    mono: {
      cut: '#111111',
      fold: '#6B7280',
      bleed: '#9CA3AF',
      label: '#4B5563',
      inch: '#374151',
      dimAccent: '#111111',
      dimSub: '#52525B',
      dimStroke: '#A1A1AA',
      dimAccentStroke: '#3F3F46',
      paperOk: '#52525B',
      paperWarn: '#52525B',
      specCut: 'BLACK: Cut',
      specFold: 'GRAY DASH: Fold',
      specBleed: 'LIGHT GRAY'
    }
  };

  /* Standard Printer Sheet Sizes (with 10mm safe margin per side -> -20mm printable) */
  DL.PAPER_SIZES = {
    letter: { id: 'letter', label: 'US Letter', w: 279.4, h: 215.9, margin: 10 },
    a4:     { id: 'a4',     label: 'A4',        w: 297.0, h: 210.0, margin: 10 },
    a3:     { id: 'a3',     label: 'A3',        w: 420.0, h: 297.0, margin: 10 }
  };

  /* Built-in Free Google Fonts used in SVG labels & dimensions */
  DL.FONT_META = {
    'Inter': {
      label: 'Inter',
      sample: 'Panel Labels & Print Guide (BACK · FRONT · 100%)',
      page: 'https://fonts.google.com/specimen/Inter',
      url400: 'https://cdn.jsdelivr.net/fontsource/fonts/inter@latest/latin-400-normal.woff',
      url700: 'https://cdn.jsdelivr.net/fontsource/fonts/inter@latest/latin-700-normal.woff'
    },
    'Roboto Mono': {
      label: 'Roboto Mono',
      sample: 'Engineering Dimensions (FLAT W 208mm · 30mm)',
      page: 'https://fonts.google.com/specimen/Roboto+Mono',
      url400: 'https://cdn.jsdelivr.net/fontsource/fonts/roboto-mono@latest/latin-400-normal.woff',
      url700: 'https://cdn.jsdelivr.net/fontsource/fonts/roboto-mono@latest/latin-700-normal.woff'
    }
  };

  /* 12 Curated Real-World Packaging Presets */
  DL.PRESETS = [
    {
      id: 'small_gift',
      label: 'Small Product / Gift Box',
      meta: 'RTE · Fits A4 & Letter',
      dim: '60×38×82mm',
      boxStyle: 'rte',
      L: 60, W: 38, H: 82, glue: 12, tuck: 12, caliper: 0.4, thumbNotch: true, frictionLock: true
    },
    {
      id: 'serum_30ml',
      label: 'Cosmetic Serum (30ml)',
      meta: 'STE · Dropper Bottle',
      dim: '40×40×110mm',
      boxStyle: 'ste',
      L: 40, W: 40, H: 110, glue: 12, tuck: 13, caliper: 0.4, thumbNotch: true, frictionLock: true
    },
    {
      id: 'perfume_50ml',
      label: 'Perfume Bottle (50ml)',
      meta: 'STE · Luxury Carton',
      dim: '65×45×130mm',
      boxStyle: 'ste',
      L: 65, W: 45, H: 130, glue: 14, tuck: 15, caliper: 0.45, thumbNotch: true, frictionLock: true
    },
    {
      id: 'candle_8oz',
      label: 'Soy Candle Jar (8oz)',
      meta: '1-2-3 Bottom · Heavy Jar',
      dim: '85×85×100mm',
      boxStyle: 'slb',
      L: 85, W: 85, H: 100, glue: 16, tuck: 18, caliper: 0.5, thumbNotch: true, frictionLock: true
    },
    {
      id: 'soap_bar',
      label: 'Handmade Soap Bar',
      meta: 'RTE · Fits A4 & Letter',
      dim: '85×32×60mm',
      boxStyle: 'rte',
      L: 85, W: 32, H: 60, glue: 12, tuck: 12, caliper: 0.4, thumbNotch: true, frictionLock: true
    },
    {
      id: 'lipstick',
      label: 'Lipstick / Lip Gloss',
      meta: 'STE · Compact Tube',
      dim: '24×24×85mm',
      boxStyle: 'ste',
      L: 24, W: 24, H: 85, glue: 10, tuck: 11, caliper: 0.35, thumbNotch: false, frictionLock: true
    },
    {
      id: 'cream_jar',
      label: 'Skincare Cream Jar',
      meta: '1-2-3 Bottom · Square',
      dim: '70×70×65mm',
      boxStyle: 'slb',
      L: 70, W: 70, H: 65, glue: 15, tuck: 15, caliper: 0.45, thumbNotch: true, frictionLock: true
    },
    {
      id: 'essential_oil',
      label: 'Essential Oil (15ml)',
      meta: 'RTE · Fits A4 & Letter',
      dim: '32×32×82mm',
      boxStyle: 'rte',
      L: 32, W: 32, H: 82, glue: 10, tuck: 11, caliper: 0.35, thumbNotch: false, frictionLock: true
    },
    {
      id: 'poker_deck',
      label: 'Playing Card Tuck Box',
      meta: 'RTE · Standard Poker Deck',
      dim: '66×20×92mm',
      boxStyle: 'rte',
      L: 66, W: 20, H: 92, glue: 10, tuck: 14, caliper: 0.35, thumbNotch: true, frictionLock: true
    },
    {
      id: 'tarot_deck',
      label: 'Tarot Card Deck (78)',
      meta: 'RTE · Standard Tarot',
      dim: '74×34×124mm',
      boxStyle: 'rte',
      L: 74, W: 34, H: 124, glue: 12, tuck: 15, caliper: 0.4, thumbNotch: true, frictionLock: true
    },
    {
      id: 'chocolate_bar',
      label: 'Artisan Chocolate Bar',
      meta: 'RTE · Slim Flat Carton',
      dim: '80×18×160mm',
      boxStyle: 'rte',
      L: 80, W: 18, H: 160, glue: 12, tuck: 12, caliper: 0.35, thumbNotch: true, frictionLock: true
    },
    {
      id: 'jewelry_gift',
      label: 'Jewelry Gift Box',
      meta: 'STE · Low Profile',
      dim: '90×90×35mm',
      boxStyle: 'ste',
      L: 90, W: 90, H: 35, glue: 12, tuck: 14, caliper: 0.45, thumbNotch: true, frictionLock: true
    }
  ];

  DL.DEFAULT_STATE = {
    presetId: 'small_gift',
    unit: 'mm',             // 'mm' | 'in'
    boxStyle: 'rte',        // 'rte' | 'ste' | 'slb'
    L: 60,                  // Front/Back Length (mm)
    W: 38,                  // Side Width / Depth (mm)
    H: 82,                  // Box Height (mm)
    glue: 12,               // Glue flap width (mm)
    tuck: 12,               // Tuck flap height (mm)
    dustRatio: 65,          // Dust flap height % of W (45..85)
    caliper: 0.4,           // Paperboard thickness / caliper (0.2..1.0 mm)
    bleedMm: 3.0,           // Outer bleed offset (2..5 mm)
    strokePt: 0.5,          // Illustrator line weight in pt (0.25 | 0.5 | 0.75)
    colorScheme: 'standard',// 'standard' | 'print' | 'mono'
    thumbNotch: true,       // Semicircular thumb opening notch
    frictionLock: true,     // Side tuck lock slits + dust flap relief
    showBleed: true,        // Green outer bleed line (#00A651)
    showDims: true,         // Engineering dimension callouts
    showLabels: true,       // Panel names (BACK / SIDE / FRONT / GLUE)
    showCalib: true,        // 30mm / 1" scale verification bar & 100% print guide
    paperGuide: 'none'      // 'none' | 'a4' | 'letter' | 'a3'
  };

  /* 4-Language I18N Dictionary (EN / KO / JA / ZH — 100% Reviewed) */
  DL.I18N = {
    en: {
      toolTitle: 'Tuck-End Box Dieline',
      brandSub: 'RTE · STE · 1-2-3 Bottom · Print-Ready Vector',
      promoHook: '48 Box Structures · Window, Pillow & Mailer',
      promoTag: '182 Files · Cricut · PDF · DXF',
      btnGumroad: 'Master Pack · $4.99 →',
      btnPaypal: 'PayPal ♥',
      modeBasic: 'Basic Mode',
      modeDetail: 'Detail Mode',

      sec1: '1. Preset & Box Structure',
      lblPreset: 'Packaging Preset',
      presetCustom: 'Custom Carton Size',
      lblBoxStyle: 'Box Structure',
      styleRte: 'Reverse Tuck',
      styleSte: 'Straight Tuck',
      styleSlb: '1-2-3 Bottom',
      lblUnit: 'Unit',

      sec2: '2. Dimensions & Flaps',
      lblLength: 'Length',
      lblWidth: 'Width',
      lblHeight: 'Height',
      lblGlue: 'Glue Flap',
      lblTuck: 'Tuck Flap',
      lblDustRatio: 'Dust Flap',
      lblCaliper: 'Paper Thick',
      lblBleedMm: 'Bleed Width',

      sec3: '3. Print Guides & Layers',
      lblStrokePt: 'Line Weight (Illustrator)',
      lblColorScheme: 'Line Colors',
      optColorStd: 'Standard',
      optColorPrint: 'Print CMYK',
      optColorMono: 'Mono',
      lblPaperGuide: 'Printer Sheet Overlay',
      optNone: 'Off',
      optA4: 'A4',
      optLetter: 'Letter',
      optA3: 'A3',
      chkThumbNotch: 'Thumb Opening Notch (Half-Circle)',
      chkFrictionLock: 'Friction Tuck Slits & Dust Relief',
      chkBleed: 'Bleed Line',
      chkDims: 'Dimension Callouts',
      chkLabels: 'Panel Labels (Front / Back / Side)',
      chkCalib: '30mm / 1" Scale Bar & 100% Guide',
      legendCut: 'Cut',
      legendFold: 'Fold',
      legendBleed: 'Bleed',

      fitA4Letter: 'Fits A4 & Letter',
      fitA4Only: 'Fits A4 Sheet',
      fitLetterOnly: 'Fits US Letter',
      fitA3Only: 'Fits A3 / Tabloid',
      fitLarge: 'Large Format / Print Shop',
      warnSmallDim: 'Clamped to minimum printable carton dimensions.',
      warnTightTuck: 'Tuck flap auto-capped to fit neatly inside box height.',

      btnReset: 'Reset',
      btnSave: 'Save',
      btnLoad: 'Load',
      btnDownload: 'Download',
      btnPreview: 'Preview Dieline',
      btnBackEdit: 'Back to Edit',

      dlModalTitle: 'Download Box Dieline',
      dlScopeFmt: '1:1 True-Scale Vector Dieline · Flat {flat} · Box {box}.',
      dlPdfTitle: '1. Print-Ready PDF (1:1 Vector)',
      dlPdfDesc: 'True-scale vector cut & crease lines. Print at "Actual Size (100%)" and check the 30mm / 1" scale bar.',
      dlPdfBtn: 'Download PDF',
      dlJpgTitle: '2. JPG Preview Image (300dpi)',
      dlJpgDesc: 'High-resolution white-background blueprint image for client approval, mockups, or quick reference.',
      dlJpgBtn: 'Download JPG',
      svgEditTitle: '3. Editable Text SVG (Layered CAD)',
      svgEditDesc: 'True 1:1 scale, transparent artboard, separated CUT / FOLD / BLEED layers for Illustrator, Inkscape & Cricut.',
      svgEditBtn: 'Download Editable SVG',
      btnGetFonts: 'Get Used Free Fonts',
      svgOutlineTitle: '4. Outline Path SVG (Zero Missing Fonts)',
      svgOutlineDesc: 'All labels & dimensions converted to vector paths — opens identically in print shops & cutters.',
      svgOutlineBtn: 'Download Outline SVG',
      dlNotePdf: '✓ 1:1 Vector PDF saved — print at "Actual Size (100%)" (Do NOT Fit to Page).',
      dlNoteJpg: '✓ 300dpi JPG image downloaded (white background, ready for review).',
      dlNoteSvgEdit: '✓ Editable Layered SVG saved ({unit} 1:1 scale · CUT / FOLD / BLEED layers).',
      dlNoteSvgOut: '✓ Outline Path SVG saved — all labels & dimensions converted to pure vector paths.',
      modalPromoTitle: 'Packaging Box Dieline Master Pack (48 Boxes · 182 Files)',
      modalPromoSub: 'Window · Pillow · Gable · Sleeve/Drawer · E-Flute Mailer · Euro-Slot · Cricut SVG, PDF & DXF',
      modalPromoBtn: 'Master Pack →',

      fontsModalTitle: 'Get Used Free Google Fonts',
      fontsModalHint: 'Install these free fonts on your computer so Editable SVG labels & dimensions open identically in Illustrator or Figma.',
      fontsUsedLabel: 'Used in Current Dieline',

      confirmResetTitle: 'Reset Dieline Settings',
      confirmResetMsg: 'Reset box style, dimensions, flaps, and print guide options to defaults?',
      confirmOk: 'Reset',
      confirmCancel: 'Cancel',
      toastReset: 'Dieline settings reset to defaults',
      toastSaved: 'Dieline project (.json) saved',
      toastLoaded: 'Dieline project loaded',
      toastLoadErr: 'Invalid project JSON file'
    },
    ko: {
      toolTitle: '단상자 칼선 전개도 생성기',
      brandSub: '맞뚜껑(RTE/STE) · 십자조립(1-2-3) · 실측 벡터',
      promoHook: '48종 특수 박스 칼선 (윈도우·필로우·메일러)',
      promoTag: '182파일 · Cricut · PDF · DXF',
      btnGumroad: '마스터 팩 · $4.99 →',
      btnPaypal: 'PayPal ♥',
      modeBasic: '기본 모드',
      modeDetail: '상세 모드',

      sec1: '1. 업종 프리셋 & 박스 구조',
      lblPreset: '패키징 프리셋',
      presetCustom: '사용자 지정 단상자',
      lblBoxStyle: '박스 구조',
      styleRte: '엇갈린 맞뚜껑',
      styleSte: '일자형 맞뚜껑',
      styleSlb: '십자 조립바닥',
      lblUnit: '단위',

      sec2: '2. 박스 치수 & 날개 설정',
      lblLength: '가로',
      lblWidth: '깊이',
      lblHeight: '높이',
      lblGlue: '접착 날개',
      lblTuck: '끼움 날개',
      lblDustRatio: '속날개 비율',
      lblCaliper: '종이 두께',
      lblBleedMm: '도련 여백',

      sec3: '3. 인쇄 가이드 & 레이어',
      lblStrokePt: '선 굵기 (Illustrator 기준)',
      lblColorScheme: '라인 컬러',
      optColorStd: '표준',
      optColorPrint: '인쇄소',
      optColorMono: '흑백',
      lblPaperGuide: '프린터 용지 크기 비교',
      optNone: '끔',
      optA4: 'A4',
      optLetter: 'Letter',
      optA3: 'A3',
      chkThumbNotch: '반원 손톱홈 (개봉 노치)',
      chkFrictionLock: '뚜껑 잠금 칼집 & 속날개 여유',
      chkBleed: '도련선 (인쇄 여백)',
      chkDims: '치수선 표기',
      chkLabels: '면 명칭 표기 (앞면 / 뒷면 / 측면)',
      chkCalib: '30mm / 1인치 실측 검증바 & 100% 안내',
      legendCut: '재단선',
      legendFold: '오시선',
      legendBleed: '도련선',

      fitA4Letter: 'A4 · Letter 인쇄 가능',
      fitA4Only: 'A4 용지 인쇄 가능',
      fitLetterOnly: 'US Letter 인쇄 가능',
      fitA3Only: 'A3 용지 인쇄 가능',
      fitLarge: '대형 출력 / 인쇄소용',
      warnSmallDim: '제작 가능한 최소 단상자 치수로 자동 보정되었습니다.',
      warnTightTuck: '끼움 날개가 박스 높이에 맞게 자동 조정되었습니다.',

      btnReset: '초기화',
      btnSave: '저장',
      btnLoad: '불러오기',
      btnDownload: '다운로드',
      btnPreview: '칼선 미리보기',
      btnBackEdit: '편집으로 돌아가기',

      dlModalTitle: '단상자 칼선 다운로드',
      dlScopeFmt: '1:1 실측 벡터 칼선 · 전개도 {flat} · 완성 박스 {box}.',
      dlPdfTitle: '1. 인쇄용 PDF (1:1 벡터)',
      dlPdfDesc: '실측 벡터 재단선·오시선 PDF입니다. 반드시 "실제 크기(100%)"로 인쇄 후 30mm / 1인치 검증바를 확인하세요.',
      dlPdfBtn: 'PDF 다운로드',
      dlJpgTitle: '2. JPG 고화질 이미지 (300dpi)',
      dlJpgDesc: '시안 검토, 클라이언트 공유, 제작 스펙 확인용 고해상도 흰 배경 도면 이미지입니다.',
      dlJpgBtn: 'JPG 다운로드',
      svgEditTitle: '3. 수정 가능한 SVG (레이어 분리 CAD)',
      svgEditDesc: '1:1 실측 스케일, 투명 대지, CUT / FOLD / BLEED 레이어 분리 — Illustrator·Inkscape·Cricut 바로 작업 가능.',
      svgEditBtn: '편집용 SVG 다운로드',
      btnGetFonts: '사용된 무료 폰트 받기',
      svgOutlineTitle: '4. 아웃라인 SVG (폰트 깨짐 0%)',
      svgOutlineDesc: '모든 치수와 면 라벨을 순수 벡터 패스로 변환 — 인쇄소·커팅기 어디서나 100% 동일하게 열립니다.',
      svgOutlineBtn: '아웃라인 SVG 다운로드',
      dlNotePdf: '✓ 1:1 벡터 PDF 저장 완료 — 인쇄 시 반드시 "실제 크기(100%)"로 설정하세요.',
      dlNoteJpg: '✓ 300dpi JPG 고화질 이미지 다운로드 완료.',
      dlNoteSvgEdit: '✓ 레이어 분리 편집용 SVG 저장 완료 ({unit} 1:1 실측 · CUT / FOLD / BLEED).',
      dlNoteSvgOut: '✓ 아웃라인 SVG 저장 완료 — 모든 텍스트·치수가 순수 벡터 패스로 변환되었습니다.',
      modalPromoTitle: '패키징 박스 칼선 마스터 팩 (48종 구조 · 182파일)',
      modalPromoSub: '윈도우 · 필로우 · 게이블 손잡이 · 서랍 · 메일러 · 유로슬롯 · Cricut SVG, PDF & DXF',
      modalPromoBtn: '마스터 팩 →',

      fontsModalTitle: '사용된 무료 Google Fonts 받기',
      fontsModalHint: '아래 무료 폰트를 설치하면 Illustrator나 Figma에서도 편집용 SVG의 치수·라벨이 100% 동일하게 열립니다.',
      fontsUsedLabel: '현재 칼선에 사용된 폰트',

      confirmResetTitle: '칼선 설정 초기화',
      confirmResetMsg: '박스 구조, 치수, 날개 및 인쇄 가이드 설정을 모두 기본값으로 되돌릴까요?',
      confirmOk: '초기화',
      confirmCancel: '취소',
      toastReset: '기본 칼선 설정으로 초기화되었습니다',
      toastSaved: '칼선 프로젝트(.json) 저장됨',
      toastLoaded: '칼선 프로젝트 불러옴',
      toastLoadErr: '올바른 프로젝트 JSON 파일이 아닙니다'
    },
    ja: {
      toolTitle: '化粧箱・展開図ジェネレーター',
      brandSub: 'キャラメル箱(RTE/STE) · 地獄底 · 実寸ベクター',
      promoHook: '48種特殊パッケージ展開図 (窓付・ピロー・発送箱)',
      promoTag: '182ファイル · Cricut · PDF · DXF',
      btnGumroad: 'マスターパック · $4.99 →',
      btnPaypal: 'PayPal ♥',
      modeBasic: '基本モード',
      modeDetail: '詳細モード',

      sec1: '1. プリセット & 箱の構造',
      lblPreset: 'パッケージプリセット',
      presetCustom: 'カスタム箱サイズ',
      lblBoxStyle: '箱の形式',
      styleRte: 'キャラメル(逆)',
      styleSte: 'キャラメル(正)',
      styleSlb: '地獄底 (組底)',
      lblUnit: '単位',

      sec2: '2. 寸法 & フラップ設定',
      lblLength: '幅',
      lblWidth: '奥行',
      lblHeight: '高さ',
      lblGlue: 'のりしろ',
      lblTuck: '差し込み',
      lblDustRatio: 'ダスト比率',
      lblCaliper: '紙厚',
      lblBleedMm: '塗り足し',

      sec3: '3. 印刷ガイド & レイヤー',
      lblStrokePt: '線幅 (Illustrator基準)',
      lblColorScheme: 'ライン配色',
      optColorStd: '標準',
      optColorPrint: '印刷所',
      optColorMono: 'モノクロ',
      lblPaperGuide: '用紙サイズ比較枠',
      optNone: 'なし',
      optA4: 'A4',
      optLetter: 'Letter',
      optA3: 'A3',
      chkThumbNotch: '指掛けノッチ (半円カット)',
      chkFrictionLock: 'ロック切り込み & 内フラップ逃げ',
      chkBleed: '塗り足し線',
      chkDims: '寸法線を表示',
      chkLabels: '面ラベル表示 (正面 / 背面 / 側面)',
      chkCalib: '30mm / 1" 実寸確認バー & 100%案内',
      legendCut: 'カット',
      legendFold: '折り罫',
      legendBleed: '塗り足し',

      fitA4Letter: 'A4・Letter 印刷可',
      fitA4Only: 'A4 用紙に収まる',
      fitLetterOnly: 'US Letter に収まる',
      fitA3Only: 'A3 用紙に収まる',
      fitLarge: '大判出力 / 印刷所向け',
      warnSmallDim: '製作可能な最小寸法に自動補正されました。',
      warnTightTuck: '差し込み長さを箱の高さに合わせて調整しました。',

      btnReset: 'リセット',
      btnSave: '保存',
      btnLoad: '読込',
      btnDownload: 'ダウンロード',
      btnPreview: '展開図プレビュー',
      btnBackEdit: '編集に戻る',

      dlModalTitle: '化粧箱展開図ダウンロード',
      dlScopeFmt: '1:1 実寸ベクター展開図 · 展開 {flat} · 完成 {box}。',
      dlPdfTitle: '1. 印刷用 PDF (1:1 ベクター)',
      dlPdfDesc: '実寸カット・折り罫ベクターPDF。印刷時は必ず「実際のサイズ(100%)」にして実寸バーを確認してください。',
      dlPdfBtn: 'PDFダウンロード',
      dlJpgTitle: '2. JPG 画像 (300dpi)',
      dlJpgDesc: 'クライアント確認やモックアップ用の高解像度・白背景図面画像です。',
      dlJpgBtn: 'JPGダウンロード',
      svgEditTitle: '3. 編集可能 SVG (レイヤー分離)',
      svgEditDesc: '1:1実寸スケール・透明アートボード・CUT/FOLD/BLEED分離済み。Illustrator / Inkscape / Cricut対応。',
      svgEditBtn: '編集用SVGダウンロード',
      btnGetFonts: '使用中の無料フォント',
      svgOutlineTitle: '4. アウトライン SVG (文字化けゼロ)',
      svgOutlineDesc: '全テキストと寸法を純粋パス化。印刷所やカッティングマシンでも完全に再現されます。',
      svgOutlineBtn: 'アウトラインSVG',
      dlNotePdf: '✓ 1:1ベクターPDFを保存しました（「実際のサイズ100%」で印刷してください）。',
      dlNoteJpg: '✓ 300dpi JPG画像をダウンロードしました。',
      dlNoteSvgEdit: '✓ 編集用レイヤーSVGを保存しました（{unit} 1:1実寸・CUT / FOLD / BLEED）。',
      dlNoteSvgOut: '✓ アウトラインSVGを保存しました — 全テキストを純粋パスに変換済みです。',
      modalPromoTitle: 'パッケージ展開図マスターパック (48構造・182ファイル)',
      modalPromoSub: '窓付き · ピロー · ゲーブル · 引き出し · メーラー · ユーロフック · Cricut SVG / PDF / DXF',
      modalPromoBtn: 'マスターパック →',

      fontsModalTitle: '使用中の無料 Google Fonts',
      fontsModalHint: '下記フォントをインストールすると、Illustrator等で編集用SVGの文字・寸法が完全一致します。',
      fontsUsedLabel: '現在の展開図で使用中',

      confirmResetTitle: '展開図設定のリセット',
      confirmResetMsg: '箱の形式・寸法・フラップ・ガイド設定を初期値に戻しますか？',
      confirmOk: 'リセット',
      confirmCancel: 'キャンセル',
      toastReset: '初期設定に戻しました',
      toastSaved: '展開図プロジェクト(.json)を保存しました',
      toastLoaded: '展開図プロジェクトを読み込みました',
      toastLoadErr: '無効なJSONファイルです'
    },
    zh: {
      toolTitle: '彩盒刀版展开图生成器',
      brandSub: '双插盒(RTE/STE) · 扣底盒(1-2-3) · 1:1矢量',
      promoHook: '48款商业包装盒刀版 (开窗·枕头·飞机盒)',
      promoTag: '182文件 · Cricut · PDF · DXF',
      btnGumroad: '大师套装 · $4.99 →',
      btnPaypal: 'PayPal ♥',
      modeBasic: '基础模式',
      modeDetail: '专业模式',

      sec1: '1. 行业预设与盒型结构',
      lblPreset: '包装盒预设',
      presetCustom: '自定义彩盒尺寸',
      lblBoxStyle: '盒型结构',
      styleRte: '正反双插盒',
      styleSte: '同向双插盒',
      styleSlb: '插底扣底盒',
      lblUnit: '单位',

      sec2: '2. 尺寸与舌片参数',
      lblLength: '长度',
      lblWidth: '宽度',
      lblHeight: '高度',
      lblGlue: '粘口位',
      lblTuck: '插舌长',
      lblDustRatio: '防尘翼比例',
      lblCaliper: '纸张厚度',
      lblBleedMm: '出血宽度',

      sec3: '3. 印刷辅助与图层',
      lblStrokePt: '线宽 (Illustrator 标准)',
      lblColorScheme: '线条配色',
      optColorStd: '标准',
      optColorPrint: '印刷厂',
      optColorMono: '黑白',
      lblPaperGuide: '打印纸张尺寸参考',
      optNone: '关闭',
      optA4: 'A4',
      optLetter: 'Letter',
      optA3: 'A3',
      chkThumbNotch: '半圆开启指扣位',
      chkFrictionLock: '插舌防松卡口与防尘避让',
      chkBleed: '出血线',
      chkDims: '尺寸标注',
      chkLabels: '盒面名称标注 (正面 / 背面 / 侧面)',
      chkCalib: '30mm / 1英寸校准尺 & 100%提示',
      legendCut: '模切线',
      legendFold: '压痕线',
      legendBleed: '出血线',

      fitA4Letter: '适配 A4 / Letter 打印',
      fitA4Only: '适配 A4 纸打印',
      fitLetterOnly: '适配 US Letter 打印',
      fitA3Only: '适配 A3 纸打印',
      fitLarge: '大幅面 / 印刷厂专用',
      warnSmallDim: '已自动修正至可制作的最小彩盒尺寸。',
      warnTightTuck: '插舌长度已自动适配盒身高度。',

      btnReset: '重置',
      btnSave: '保存',
      btnLoad: '载入',
      btnDownload: '下载',
      btnPreview: '预览刀版图',
      btnBackEdit: '返回编辑',

      dlModalTitle: '下载包装盒刀版图',
      dlScopeFmt: '1:1 真实比例矢量刀版 · 展开 {flat} · 成品 {box}。',
      dlPdfTitle: '1. 打印版 PDF (1:1 矢量)',
      dlPdfDesc: '1:1 实寸模切线与压痕线矢量PDF。打印时请务必选择“实际大小 (100%)”并核对校准尺。',
      dlPdfBtn: '下载 PDF',
      dlJpgTitle: '2. JPG 高清预览图 (300dpi)',
      dlJpgDesc: '白底300dpi高清刀版图，适合客户确认、打样核对或快速分享。',
      dlJpgBtn: '下载 JPG',
      svgEditTitle: '3. 可编辑文字 SVG (分层CAD)',
      svgEditDesc: '1:1真实比例、透明画板，清晰分离 CUT / FOLD / BLEED 图层，直入 Illustrator / Inkscape / Cricut。',
      svgEditBtn: '下载可编辑 SVG',
      btnGetFonts: '获取所用免费字体',
      svgOutlineTitle: '4. 转曲路径 SVG (零缺字)',
      svgOutlineDesc: '所有文字与尺寸转为纯矢量路径，印刷厂与模切机打开零偏差。',
      svgOutlineBtn: '下载转曲 SVG',
      dlNotePdf: '✓ 1:1矢量PDF已保存 — 打印时请务必选择“实际大小 (100%)”。',
      dlNoteJpg: '✓ 300dpi JPG高清预览图已下载。',
      dlNoteSvgEdit: '✓ 分层可编辑SVG已保存（{unit} 1:1实寸 · CUT / FOLD / BLEED）。',
      dlNoteSvgOut: '✓ 转曲路径SVG已保存 — 全部文字与尺寸已转为纯矢量路径。',
      modalPromoTitle: '包装盒刀版大师套装 (48款结构 · 182文件)',
      modalPromoSub: '开窗盒 · 枕头盒 · 手提盒 · 抽屉盒 · E坑飞机盒 · 飞机孔挂盒 · Cricut SVG / PDF / DXF',
      modalPromoBtn: '大师套装 →',

      fontsModalTitle: '获取所用免费 Google Fonts',
      fontsModalHint: '安装下方免费字体后，可编辑SVG中的尺寸和盒面标注在 Illustrator 与 Figma 中显示完全一致。',
      fontsUsedLabel: '当前刀版已用字体',

      confirmResetTitle: '重置刀版设置',
      confirmResetMsg: '确定将盒型、尺寸、舌片与印刷辅助选项恢复为默认值吗？',
      confirmOk: '重置',
      confirmCancel: '取消',
      toastReset: '已重置为默认刀版设置',
      toastSaved: '刀版项目 (.json) 已保存',
      toastLoaded: '刀版项目已载入',
      toastLoadErr: '无效的项目 JSON 文件'
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
