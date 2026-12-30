/* ==========================================================================
   Micro Studio — 3호기 Tuck-End Box Dieline Generator (UI v2.8)
   Engine: Print-Shop Precision Folding Carton CAD (RTE / STE / 1-2-3 Bottom)
   Layers: PAPER_GUIDE, BLEED_LINE (#00A651), FOLD_LINES (#0055FF),
           CUT_LINES (#FF0000), DIMENSIONS, LABELS, CALIBRATION
   ========================================================================== */
(function (root) {
  'use strict';

  const DL = (root.DL = root.DL || {});
  const MM_PER_IN = 25.4;

  function f(n) {
    return (Math.round(n * 100) / 100).toString();
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function fmtVal(mm, unit) {
    if (unit === 'in') return (mm / MM_PER_IN).toFixed(2) + '"';
    const r = Math.round(mm * 10) / 10;
    return (r % 1 === 0 ? r.toFixed(0) : r.toFixed(1)) + 'mm';
  }

  /* Evaluate whether flat dieline fits inside standard printer sheets (either orientation, 10mm safe margin) */
  function evaluateSheetFit(flatW, flatH) {
    function fits(paper) {
      const pw = paper.w - paper.margin * 2;
      const ph = paper.h - paper.margin * 2;
      return (flatW <= pw && flatH <= ph) || (flatH <= pw && flatW <= ph);
    }
    const a4 = fits(DL.PAPER_SIZES.a4);
    const letter = fits(DL.PAPER_SIZES.letter);
    const a3 = fits(DL.PAPER_SIZES.a3);

    if (a4 && letter) return { status: 'ok', key: 'fitA4Letter', a4, letter, a3 };
    if (a4) return { status: 'ok', key: 'fitA4Only', a4, letter, a3 };
    if (letter) return { status: 'ok', key: 'fitLetterOnly', a4, letter, a3 };
    if (a3) return { status: 'info', key: 'fitA3Only', a4, letter, a3 };
    return { status: 'warn', key: 'fitLarge', a4, letter, a3 };
  }

  /* Build horizontal dimension callout SVG snippet (fine Illustrator drafting weights) */
  function dimH(x1, x2, y, label, tickYFrom, fontSize, accent, baseSw, scheme) {
    const color = accent ? scheme.dimAccent : scheme.dimSub;
    const stroke = accent ? scheme.dimAccentStroke : scheme.dimStroke;
    const sw = accent ? baseSw * 0.82 : baseSw * 0.62;
    const mid = (x1 + x2) / 2;
    const tick = 1.15;
    const extDir = y < tickYFrom ? -1 : 1;
    const extStart = tickYFrom + extDir * 1.4;
    const extEnd = y + extDir * 1.5;
    const labelW = Math.max(8, label.length * fontSize * 0.62 + 2.4);
    const showGap = (x2 - x1) > labelW + 3.5;

    let parts = [];
    parts.push(`<line x1="${f(x1)}" y1="${f(extStart)}" x2="${f(x1)}" y2="${f(extEnd)}" stroke="${stroke}" stroke-width="${f(sw * 0.85)}" stroke-dasharray="1.0,0.9" />`);
    parts.push(`<line x1="${f(x2)}" y1="${f(extStart)}" x2="${f(x2)}" y2="${f(extEnd)}" stroke="${stroke}" stroke-width="${f(sw * 0.85)}" stroke-dasharray="1.0,0.9" />`);
    if (showGap) {
      parts.push(`<line x1="${f(x1)}" y1="${f(y)}" x2="${f(mid - labelW / 2)}" y2="${f(y)}" stroke="${stroke}" stroke-width="${f(sw)}" />`);
      parts.push(`<line x1="${f(mid + labelW / 2)}" y1="${f(y)}" x2="${f(x2)}" y2="${f(y)}" stroke="${stroke}" stroke-width="${f(sw)}" />`);
    } else {
      parts.push(`<line x1="${f(x1)}" y1="${f(y)}" x2="${f(x2)}" y2="${f(y)}" stroke="${stroke}" stroke-width="${f(sw)}" />`);
    }
    parts.push(`<line x1="${f(x1 - tick * 0.6)}" y1="${f(y + tick * 0.6)}" x2="${f(x1 + tick * 0.6)}" y2="${f(y - tick * 0.6)}" stroke="${color}" stroke-width="${f(sw * 1.2)}" />`);
    parts.push(`<line x1="${f(x2 - tick * 0.6)}" y1="${f(y + tick * 0.6)}" x2="${f(x2 + tick * 0.6)}" y2="${f(y - tick * 0.6)}" stroke="${color}" stroke-width="${f(sw * 1.2)}" />`);
    const textY = showGap ? (y + fontSize * 0.35) : (y + (extDir < 0 ? -1.4 : fontSize + 1.1));
    parts.push(`<text x="${f(mid)}" y="${f(textY)}" fill="${color}" font-family="Roboto Mono" font-size="${f(fontSize)}" font-weight="${accent ? '700' : '500'}" text-anchor="middle">${label}</text>`);
    return parts.join('\n    ');
  }

  /* Build vertical dimension callout SVG snippet (fine Illustrator drafting weights) */
  function dimV(y1, y2, x, label, tickXFrom, fontSize, accent, baseSw, scheme) {
    const color = accent ? scheme.dimAccent : scheme.dimSub;
    const stroke = accent ? scheme.dimAccentStroke : scheme.dimStroke;
    const sw = accent ? baseSw * 0.82 : baseSw * 0.62;
    const mid = (y1 + y2) / 2;
    const tick = 1.15;
    const extDir = x > tickXFrom ? 1 : -1;
    const extStart = tickXFrom + extDir * 1.4;
    const extEnd = x + extDir * 1.5;
    const labelW = Math.max(8, label.length * fontSize * 0.62 + 2.4);
    const showGap = (y2 - y1) > labelW + 3.5;

    let parts = [];
    parts.push(`<line x1="${f(extStart)}" y1="${f(y1)}" x2="${f(extEnd)}" y2="${f(y1)}" stroke="${stroke}" stroke-width="${f(sw * 0.85)}" stroke-dasharray="1.0,0.9" />`);
    parts.push(`<line x1="${f(extStart)}" y1="${f(y2)}" x2="${f(extEnd)}" y2="${f(y2)}" stroke="${stroke}" stroke-width="${f(sw * 0.85)}" stroke-dasharray="1.0,0.9" />`);
    if (showGap) {
      parts.push(`<line x1="${f(x)}" y1="${f(y1)}" x2="${f(x)}" y2="${f(mid - labelW / 2)}" stroke="${stroke}" stroke-width="${f(sw)}" />`);
      parts.push(`<line x1="${f(x)}" y1="${f(mid + labelW / 2)}" x2="${f(x)}" y2="${f(y2)}" stroke="${stroke}" stroke-width="${f(sw)}" />`);
    } else {
      parts.push(`<line x1="${f(x)}" y1="${f(y1)}" x2="${f(x)}" y2="${f(y2)}" stroke="${stroke}" stroke-width="${f(sw)}" />`);
    }
    parts.push(`<line x1="${f(x - tick * 0.6)}" y1="${f(y1 + tick * 0.6)}" x2="${f(x + tick * 0.6)}" y2="${f(y1 - tick * 0.6)}" stroke="${color}" stroke-width="${f(sw * 1.2)}" />`);
    parts.push(`<line x1="${f(x - tick * 0.6)}" y1="${f(y2 + tick * 0.6)}" x2="${f(x + tick * 0.6)}" y2="${f(y2 - tick * 0.6)}" stroke="${color}" stroke-width="${f(sw * 1.2)}" />`);
    const tx = showGap ? x : (x + extDir * (fontSize + 1.4));
    parts.push(`<text x="${f(tx)}" y="${f(mid)}" fill="${color}" font-family="Roboto Mono" font-size="${f(fontSize)}" font-weight="${accent ? '700' : '500'}" text-anchor="middle" dominant-baseline="central" transform="rotate(-90 ${f(tx)} ${f(mid)})">${label}</text>`);
    return parts.join('\n    ');
  }

  /**
   * Build Top Tuck Lid path segments (left -> right across [xa, xb], crease at yBase, extending UP)
   * Returns { cutSegs: string[], foldLines: string[], extraCuts: string[], bleedPts: [x,y][] }
   */
  function buildTuckLidTop(xa, xb, yBase, W, tf, cal, frictionLock) {
    const lidH = W + cal;
    const yLid = yBase - lidH;
    const yTip = yLid - tf;
    const span = xb - xa;
    const r = clamp(Math.min(tf * 0.58, span * 0.16, 7.5), 2, 8);
    const tuckInset = clamp(cal * 1.2, 0.3, 1.0);
    const slitLen = frictionLock ? clamp(Math.min(5.0, span * 0.085), 2.2, 5.5) : 0;
    const lockDip = frictionLock ? clamp(Math.min(1.6, tf * 0.14), 0.7, 1.8) : 0;

    const cutSegs = [];
    const foldLines = [];
    const extraCuts = [];

    // Left vertical edge of lid up to lid crease
    cutSegs.push(`L ${f(xa)} ${f(yLid)}`);
    if (frictionLock) {
      // Slight relief step inward at tuck base for smooth insertion
      cutSegs.push(`L ${f(xa + tuckInset)} ${f(yLid - lockDip)}`);
      cutSegs.push(`L ${f(xa + tuckInset)} ${f(yTip + r)}`);
    } else {
      cutSegs.push(`L ${f(xa + tuckInset)} ${f(yTip + r)}`);
    }
    // Rounded top-left corner of tuck flap
    cutSegs.push(`Q ${f(xa + tuckInset)} ${f(yTip)} ${f(xa + tuckInset + r)} ${f(yTip)}`);
    // Top flat edge of tuck flap
    cutSegs.push(`L ${f(xb - tuckInset - r)} ${f(yTip)}`);
    // Rounded top-right corner of tuck flap
    cutSegs.push(`Q ${f(xb - tuckInset)} ${f(yTip)} ${f(xb - tuckInset)} ${f(yTip + r)}`);
    if (frictionLock) {
      cutSegs.push(`L ${f(xb - tuckInset)} ${f(yLid - lockDip)}`);
    }
    cutSegs.push(`L ${f(xb)} ${f(yLid)}`);
    cutSegs.push(`L ${f(xb)} ${f(yBase)}`);

    // Lid-to-tuck fold crease + friction slits
    if (frictionLock) {
      // Red friction lock slits at left & right of crease
      extraCuts.push(`<path d="M ${f(xa)} ${f(yLid)} L ${f(xa + slitLen)} ${f(yLid)} L ${f(xa + slitLen)} ${f(yLid + lockDip)}" />`);
      extraCuts.push(`<path d="M ${f(xb)} ${f(yLid)} L ${f(xb - slitLen)} ${f(yLid)} L ${f(xb - slitLen)} ${f(yLid + lockDip)}" />`);
      foldLines.push(`<line x1="${f(xa + slitLen)}" y1="${f(yLid)}" x2="${f(xb - slitLen)}" y2="${f(yLid)}" />`);
    } else {
      foldLines.push(`<line x1="${f(xa)}" y1="${f(yLid)}" x2="${f(xb)}" y2="${f(yLid)}" />`);
    }

    return { cutSegs, foldLines, extraCuts, topY: yTip };
  }

  /**
   * Build Bottom Tuck Lid path segments (right -> left across [xb, xa], crease at yBase, extending DOWN)
   */
  function buildTuckLidBottom(xa, xb, yBase, W, tf, cal, frictionLock) {
    const lidH = W + cal;
    const yLid = yBase + lidH;
    const yTip = yLid + tf;
    const span = xb - xa;
    const r = clamp(Math.min(tf * 0.58, span * 0.16, 7.5), 2, 8);
    const tuckInset = clamp(cal * 1.2, 0.3, 1.0);
    const slitLen = frictionLock ? clamp(Math.min(5.0, span * 0.085), 2.2, 5.5) : 0;
    const lockDip = frictionLock ? clamp(Math.min(1.6, tf * 0.14), 0.7, 1.8) : 0;

    const cutSegs = [];
    const foldLines = [];
    const extraCuts = [];

    // Coming from right (xb, yBase) going down, across bottom, and back up to (xa, yBase)
    cutSegs.push(`L ${f(xb)} ${f(yLid)}`);
    if (frictionLock) {
      cutSegs.push(`L ${f(xb - tuckInset)} ${f(yLid + lockDip)}`);
      cutSegs.push(`L ${f(xb - tuckInset)} ${f(yTip - r)}`);
    } else {
      cutSegs.push(`L ${f(xb - tuckInset)} ${f(yTip - r)}`);
    }
    cutSegs.push(`Q ${f(xb - tuckInset)} ${f(yTip)} ${f(xb - tuckInset - r)} ${f(yTip)}`);
    cutSegs.push(`L ${f(xa + tuckInset + r)} ${f(yTip)}`);
    cutSegs.push(`Q ${f(xa + tuckInset)} ${f(yTip)} ${f(xa + tuckInset)} ${f(yTip - r)}`);
    if (frictionLock) {
      cutSegs.push(`L ${f(xa + tuckInset)} ${f(yLid + lockDip)}`);
    }
    cutSegs.push(`L ${f(xa)} ${f(yLid)}`);
    cutSegs.push(`L ${f(xa)} ${f(yBase)}`);

    if (frictionLock) {
      extraCuts.push(`<path d="M ${f(xa)} ${f(yLid)} L ${f(xa + slitLen)} ${f(yLid)} L ${f(xa + slitLen)} ${f(yLid - lockDip)}" />`);
      extraCuts.push(`<path d="M ${f(xb)} ${f(yLid)} L ${f(xb - slitLen)} ${f(yLid)} L ${f(xb - slitLen)} ${f(yLid - lockDip)}" />`);
      foldLines.push(`<line x1="${f(xa + slitLen)}" y1="${f(yLid)}" x2="${f(xb - slitLen)}" y2="${f(yLid)}" />`);
    } else {
      foldLines.push(`<line x1="${f(xa)}" y1="${f(yLid)}" x2="${f(xb)}" y2="${f(yLid)}" />`);
    }

    return { cutSegs, foldLines, extraCuts, botY: yTip };
  }

  /**
   * Build Top Dust Flap (left -> right across [xa, xb], extending UP)
   * reliefSide: 'left' | 'right' (which edge faces the tuck lid panel so it gets the shoulder relief!)
   */
  function buildDustFlapTop(xa, xb, yBase, dustH, cal, reliefSide, frictionLock) {
    const span = xb - xa;
    const gap = clamp(cal * 1.1, 0.35, 0.9);
    const xL = xa + gap;
    const xR = xb - gap;
    const innerSpan = Math.max(4, xR - xL);
    const shoulderW = frictionLock ? clamp(innerSpan * 0.14, 1.5, 4.5) : clamp(innerSpan * 0.08, 1.0, 2.5);
    const shoulderH = frictionLock ? clamp(dustH * 0.22, 2.0, 5.5) : clamp(dustH * 0.12, 1.2, 3.0);
    const outerSlopeW = clamp(innerSpan * 0.18, 2.0, 7.0);
    const r = clamp(Math.min(dustH * 0.22, innerSpan * 0.16, 4.0), 1.2, 4.0);
    const yTop = yBase - dustH;

    const segs = [];
    segs.push(`L ${f(xL)} ${f(yBase)}`);

    if (reliefSide === 'left') {
      // Relief shoulder on LEFT, gentle bevel on RIGHT
      segs.push(`L ${f(xL)} ${f(yBase - shoulderH)}`);
      segs.push(`L ${f(xL + shoulderW)} ${f(yTop + r)}`);
      segs.push(`Q ${f(xL + shoulderW)} ${f(yTop)} ${f(xL + shoulderW + r)} ${f(yTop)}`);
      segs.push(`L ${f(xR - outerSlopeW)} ${f(yTop)}`);
      segs.push(`Q ${f(xR - outerSlopeW * 0.35)} ${f(yTop)} ${f(xR)} ${f(yBase - dustH * 0.55)}`);
      segs.push(`L ${f(xR)} ${f(yBase)}`);
    } else {
      // Gentle bevel on LEFT, relief shoulder on RIGHT
      segs.push(`L ${f(xL)} ${f(yBase - dustH * 0.55)}`);
      segs.push(`Q ${f(xL + outerSlopeW * 0.35)} ${f(yTop)} ${f(xL + outerSlopeW)} ${f(yTop)}`);
      segs.push(`L ${f(xR - shoulderW - r)} ${f(yTop)}`);
      segs.push(`Q ${f(xR - shoulderW)} ${f(yTop)} ${f(xR - shoulderW)} ${f(yTop + r)}`);
      segs.push(`L ${f(xR)} ${f(yBase - shoulderH)}`);
      segs.push(`L ${f(xR)} ${f(yBase)}`);
    }
    segs.push(`L ${f(xb)} ${f(yBase)}`);
    return segs;
  }

  /**
   * Build Bottom Dust Flap (right -> left across [xb, xa], extending DOWN)
   */
  function buildDustFlapBottom(xa, xb, yBase, dustH, cal, reliefSide, frictionLock) {
    const span = xb - xa;
    const gap = clamp(cal * 1.1, 0.35, 0.9);
    const xL = xa + gap;
    const xR = xb - gap;
    const innerSpan = Math.max(4, xR - xL);
    const shoulderW = frictionLock ? clamp(innerSpan * 0.14, 1.5, 4.5) : clamp(innerSpan * 0.08, 1.0, 2.5);
    const shoulderH = frictionLock ? clamp(dustH * 0.22, 2.0, 5.5) : clamp(dustH * 0.12, 1.2, 3.0);
    const outerSlopeW = clamp(innerSpan * 0.18, 2.0, 7.0);
    const r = clamp(Math.min(dustH * 0.22, innerSpan * 0.16, 4.0), 1.2, 4.0);
    const yBot = yBase + dustH;

    const segs = [];
    segs.push(`L ${f(xR)} ${f(yBase)}`);

    if (reliefSide === 'right') {
      // Relief shoulder on RIGHT, gentle bevel on LEFT (traversing right -> left)
      segs.push(`L ${f(xR)} ${f(yBase + shoulderH)}`);
      segs.push(`L ${f(xR - shoulderW)} ${f(yBot - r)}`);
      segs.push(`Q ${f(xR - shoulderW)} ${f(yBot)} ${f(xR - shoulderW - r)} ${f(yBot)}`);
      segs.push(`L ${f(xL + outerSlopeW)} ${f(yBot)}`);
      segs.push(`Q ${f(xL + outerSlopeW * 0.35)} ${f(yBot)} ${f(xL)} ${f(yBase + dustH * 0.55)}`);
      segs.push(`L ${f(xL)} ${f(yBase)}`);
    } else {
      // Gentle bevel on RIGHT, relief shoulder on LEFT
      segs.push(`L ${f(xR)} ${f(yBase + dustH * 0.55)}`);
      segs.push(`Q ${f(xR - outerSlopeW * 0.35)} ${f(yBot)} ${f(xR - outerSlopeW)} ${f(yBot)}`);
      segs.push(`L ${f(xL + shoulderW + r)} ${f(yBot)}`);
      segs.push(`Q ${f(xL + shoulderW)} ${f(yBot)} ${f(xL + shoulderW)} ${f(yBot - r)}`);
      segs.push(`L ${f(xL)} ${f(yBase + shoulderH)}`);
      segs.push(`L ${f(xL)} ${f(yBase)}`);
    }
    segs.push(`L ${f(xa)} ${f(yBase)}`);
    return segs;
  }

  /**
   * Build Straight Lip Edge with optional semicircular Thumb Notch
   * dir: 'top' (left->right, notch curves DOWN into panel) or 'bottom' (right->left, notch curves UP into panel)
   */
  function buildLipEdge(xa, xb, yBase, dir, thumbNotch) {
    const span = xb - xa;
    const r = clamp(Math.min(7.0, span * 0.14), 3.0, 7.5);
    const mid = (xa + xb) / 2;
    if (!thumbNotch || span < 22) {
      return dir === 'top' ? [`L ${f(xb)} ${f(yBase)}`] : [`L ${f(xa)} ${f(yBase)}`];
    }
    if (dir === 'top') {
      // Left -> right, semicircle dipping downward (sweep-flag = 0 -> counter-clockwise -> dips into +Y)
      return [
        `L ${f(mid - r)} ${f(yBase)}`,
        `A ${f(r)} ${f(r)} 0 0 0 ${f(mid + r)} ${f(yBase)}`,
        `L ${f(xb)} ${f(yBase)}`
      ];
    }
    // Bottom edge: Right -> left, semicircle dipping upward into -Y (sweep-flag = 0)
    return [
      `L ${f(mid + r)} ${f(yBase)}`,
      `A ${f(r)} ${f(r)} 0 0 0 ${f(mid - r)} ${f(yBase)}`,
      `L ${f(xa)} ${f(yBase)}`
    ];
  }

  /**
   * Build Authentic 1-2-3 Snap-Lock Bottom (SLB) across all 4 panels (right -> left from x4 to x0)
   * Panel 4 (SIDE L: x3..x4): Interlocking Side Flap #3 (hook faces Panel 3)
   * Panel 3 (FRONT: x2..x3): Tuck-In Push Flap #4
   * Panel 2 (SIDE R: x1..x2): Interlocking Side Flap #2 (hook faces Panel 3)
   * Panel 1 (BACK: x0..x1): Primary Base Lock Panel #1 (stepped locking tongue)
   */
  function buildSnapLockBottom(x0, x1, x2, x3, x4, yBot, L, W, cal) {
    const gap = clamp(cal * 1.1, 0.4, 0.9);
    const halfW = W * 0.52;
    const baseDepth = Math.min(W * 0.78, Math.max(halfW + 10, W * 0.68));
    const sideDepth = halfW + clamp(W * 0.08, 2, 6);
    const hookDepth = halfW * 0.72;
    const frontDepth = halfW + clamp(W * 0.06, 2, 5);
    const segs = [];

    // --- Panel 4 (SIDE L: x3..x4, right -> left) ---
    {
      const xL = x3 + gap;
      const xR = x4 - gap;
      const wSpan = xR - xL;
      const bevelOuter = clamp(wSpan * 0.24, 3, 12);
      const hookInset = clamp(wSpan * 0.34, 4, 16);
      segs.push(`L ${f(xR)} ${f(yBot)}`);
      segs.push(`L ${f(xR)} ${f(yBot + sideDepth * 0.45)}`);
      segs.push(`L ${f(xR - bevelOuter)} ${f(yBot + sideDepth)}`);
      segs.push(`L ${f(xL + hookInset)} ${f(yBot + sideDepth)}`);
      // Interlocking hook step facing Panel 3 (left side of Panel 4)
      segs.push(`L ${f(xL + hookInset * 0.65)} ${f(yBot + hookDepth)}`);
      segs.push(`L ${f(xL)} ${f(yBot + hookDepth)}`);
      segs.push(`L ${f(xL)} ${f(yBot)}`);
      segs.push(`L ${f(x3)} ${f(yBot)}`);
    }

    // --- Panel 3 (FRONT: x2..x3, right -> left) ---
    // Push-in lock flap that slides behind the two side hooks
    {
      const xL = x2 + gap;
      const xR = x3 - gap;
      const lSpan = xR - xL;
      const bevel = clamp(lSpan * 0.16, 4, 12);
      const r = clamp(Math.min(frontDepth * 0.2, 4), 1.5, 4);
      segs.push(`L ${f(xR)} ${f(yBot)}`);
      segs.push(`L ${f(xR)} ${f(yBot + frontDepth * 0.35)}`);
      segs.push(`L ${f(xR - bevel)} ${f(yBot + frontDepth - r)}`);
      segs.push(`Q ${f(xR - bevel)} ${f(yBot + frontDepth)} ${f(xR - bevel - r)} ${f(yBot + frontDepth)}`);
      segs.push(`L ${f(xL + bevel + r)} ${f(yBot + frontDepth)}`);
      segs.push(`Q ${f(xL + bevel)} ${f(yBot + frontDepth)} ${f(xL + bevel)} ${f(yBot + frontDepth - r)}`);
      segs.push(`L ${f(xL)} ${f(yBot + frontDepth * 0.35)}`);
      segs.push(`L ${f(xL)} ${f(yBot)}`);
      segs.push(`L ${f(x2)} ${f(yBot)}`);
    }

    // --- Panel 2 (SIDE R: x1..x2, right -> left) ---
    // Mirror of Panel 4: interlocking hook faces Panel 3 (right side of Panel 2)
    {
      const xL = x1 + gap;
      const xR = x2 - gap;
      const wSpan = xR - xL;
      const bevelOuter = clamp(wSpan * 0.24, 3, 12);
      const hookInset = clamp(wSpan * 0.34, 4, 16);
      segs.push(`L ${f(xR)} ${f(yBot)}`);
      segs.push(`L ${f(xR)} ${f(yBot + hookDepth)}`);
      segs.push(`L ${f(xR - hookInset * 0.65)} ${f(yBot + hookDepth)}`);
      segs.push(`L ${f(xR - hookInset)} ${f(yBot + sideDepth)}`);
      segs.push(`L ${f(xL + bevelOuter)} ${f(yBot + sideDepth)}`);
      segs.push(`L ${f(xL)} ${f(yBot + sideDepth * 0.45)}`);
      segs.push(`L ${f(xL)} ${f(yBot)}`);
      segs.push(`L ${f(x1)} ${f(yBot)}`);
    }

    // --- Panel 1 (BACK: x0..x1, right -> left) ---
    // Primary Base Lock Flap #1 with stepped center locking tongue
    {
      const xL = x0 + gap;
      const xR = x1 - gap;
      const lSpan = xR - xL;
      const stepIn = clamp(lSpan * 0.20, 5, 18);
      const midY = yBot + halfW;
      const r = clamp(Math.min((baseDepth - halfW) * 0.4, 3.5), 1.5, 3.5);
      segs.push(`L ${f(xR)} ${f(yBot)}`);
      segs.push(`L ${f(xR)} ${f(midY)}`);
      segs.push(`L ${f(xR - stepIn)} ${f(midY)}`);
      segs.push(`L ${f(xR - stepIn - 2)} ${f(yBot + baseDepth - r)}`);
      segs.push(`Q ${f(xR - stepIn - 2)} ${f(yBot + baseDepth)} ${f(xR - stepIn - 2 - r)} ${f(yBot + baseDepth)}`);
      segs.push(`L ${f(xL + stepIn + 2 + r)} ${f(yBot + baseDepth)}`);
      segs.push(`Q ${f(xL + stepIn + 2)} ${f(yBot + baseDepth)} ${f(xL + stepIn + 2)} ${f(yBot + baseDepth - r)}`);
      segs.push(`L ${f(xL + stepIn)} ${f(midY)}`);
      segs.push(`L ${f(xL)} ${f(midY)}`);
      segs.push(`L ${f(xL)} ${f(yBot)}`);
      segs.push(`L ${f(x0)} ${f(yBot)}`);
    }

    return { segs, bottomExt: baseDepth };
  }

  /**
   * Round every polygon vertex smoothly by radius r (clamped to 45% of adjacent segment lengths)
   * Produces a clean uniform-offset rounded bleed contour with zero self-intersection
   */
  function roundedPolyPath(rawPts, radius) {
    // Deduplicate consecutive identical points & collinear intermediate points
    const pts = [];
    for (let i = 0; i < rawPts.length; i++) {
      const p = rawPts[i];
      const prev = pts[pts.length - 1];
      if (!prev || Math.hypot(p[0] - prev[0], p[1] - prev[1]) > 0.05) {
        pts.push(p);
      }
    }
    if (pts.length > 1 && Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) <= 0.05) {
      pts.pop();
    }
    const clean = [];
    const n0 = pts.length;
    for (let i = 0; i < n0; i++) {
      const a = pts[(i - 1 + n0) % n0];
      const b = pts[i];
      const c = pts[(i + 1) % n0];
      const cross = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
      if (Math.abs(cross) > 0.01) clean.push(b);
    }

    const n = clean.length;
    if (n < 3) return '';
    const segs = [];
    for (let i = 0; i < n; i++) {
      const prev = clean[(i - 1 + n) % n];
      const curr = clean[i];
      const next = clean[(i + 1) % n];
      const d1 = Math.hypot(curr[0] - prev[0], curr[1] - prev[1]);
      const d2 = Math.hypot(next[0] - curr[0], next[1] - curr[1]);
      const r = Math.min(radius, d1 * 0.42, d2 * 0.42);
      const pInX = curr[0] - ((curr[0] - prev[0]) / d1) * r;
      const pInY = curr[1] - ((curr[1] - prev[1]) / d1) * r;
      const pOutX = curr[0] + ((next[0] - curr[0]) / d2) * r;
      const pOutY = curr[1] + ((next[1] - curr[1]) / d2) * r;
      if (i === 0) {
        segs.push(`M ${f(pInX)} ${f(pInY)}`);
      } else {
        segs.push(`L ${f(pInX)} ${f(pInY)}`);
      }
      segs.push(`Q ${f(curr[0])} ${f(curr[1])} ${f(pOutX)} ${f(pOutY)}`);
    }
    segs.push('Z');
    return segs.join(' ');
  }

  /**
   * Build clean outer Bleed Envelope with rounded corners & zero self-intersection
   */
  function buildBleedPath(geo, b) {
    const { x0, x1, x2, x3, x4, yTop, yBot, g, topLidExt, botLidExt, dustH, boxStyle, slbExt } = geo;
    const topP1 = yTop - topLidExt - b;
    const topDust = yTop - dustH - b;
    const topP3 = yTop - b;

    let botP1, botP2, botP3, botP4;
    if (boxStyle === 'rte') {
      botP1 = yBot + b;
      botP2 = yBot + dustH + b;
      botP3 = yBot + botLidExt + b;
      botP4 = yBot + dustH + b;
    } else if (boxStyle === 'ste') {
      botP1 = yBot + botLidExt + b;
      botP2 = yBot + dustH + b;
      botP3 = yBot + b;
      botP4 = yBot + dustH + b;
    } else {
      const sideW = x2 - x1;
      const slbSideMax = sideW * 0.52 + clamp(sideW * 0.08, 2, 6);
      botP1 = yBot + slbExt + b;
      botP2 = yBot + slbSideMax + b;
      botP3 = yBot + slbSideMax + b;
      botP4 = yBot + slbSideMax + b;
    }

    const xGlueL = x0 - g - b;
    const xRight = x4 + b;

    const poly = [
      [x0 - b, topP1],
      [x1 + b, topP1],
      [x1 + b, topDust],
      [x2 + b, topDust],
      [x2 + b, topP3],
      [x3 - b, topP3],
      [x3 - b, topDust],
      [xRight, topDust],
      [xRight, botP4],
      [x3 + (botP3 > botP4 ? b : -b), botP4],
      [x3 + (botP3 > botP4 ? b : -b), botP3],
      [x2 + (botP3 > botP2 ? -b : b), botP3],
      [x2 + (botP3 > botP2 ? -b : b), botP2],
      [x1 + (botP1 > botP2 ? b : -b), botP2],
      [x1 + (botP1 > botP2 ? b : -b), botP1],
      [x0 - b, botP1],
      [x0 - b, yBot + b],
      [xGlueL, yBot - 2],
      [xGlueL, yTop + 2],
      [x0 - b, yTop - b]
    ];
    return roundedPolyPath(poly, clamp(b * 0.95, 1.8, 3.8));
  }

  /**
   * Main Dieline Generator
   */
  DL.buildDieline = function buildDieline(rawState, t) {
    const warnings = [];
    let L = clamp(parseFloat(rawState.L) || 60, 18, 350);
    let W = clamp(parseFloat(rawState.W) || 40, 14, 260);
    let H = clamp(parseFloat(rawState.H) || 90, 22, 420);
    if ((parseFloat(rawState.L) || 0) < 18 || (parseFloat(rawState.W) || 0) < 14 || (parseFloat(rawState.H) || 0) < 22) {
      warnings.push('warnSmallDim');
    }

    const g = clamp(parseFloat(rawState.glue) || 12, 8, Math.min(35, L * 0.6));
    const maxTuck = Math.min(38, H * 0.48);
    let tf = clamp(parseFloat(rawState.tuck) || 14, 8, 38);
    if (tf > maxTuck) {
      tf = Math.max(8, Math.floor(maxTuck));
      warnings.push('warnTightTuck');
    }

    const cal = clamp(parseFloat(rawState.caliper) || 0.4, 0.2, 1.2);
    const dustRatio = clamp(parseFloat(rawState.dustRatio) || 65, 45, 85);
    const dustH = clamp(Math.min(W * (dustRatio / 100), L * 0.72), 8, W * 0.92);
    const bleedMm = clamp(parseFloat(rawState.bleedMm) || 3.0, 1.5, 6.0);
    // Illustrator standard pt -> mm conversion (1pt = 0.352778mm): 0.25pt = 0.088mm, 0.5pt = 0.176mm, 0.75pt = 0.265mm
    const strokePt = clamp(parseFloat(rawState.strokePt) || 0.5, 0.25, 1.0);
    const cutSw = Math.round(strokePt * 0.352778 * 1000) / 1000;
    const foldSw = Math.round(cutSw * 0.85 * 1000) / 1000;
    const bleedSw = Math.round(cutSw * 0.72 * 1000) / 1000;
    const dimBaseSw = Math.max(0.10, Math.min(0.18, cutSw));
    const scheme = (DL.COLOR_SCHEMES && DL.COLOR_SCHEMES[rawState.colorScheme]) || DL.COLOR_SCHEMES.standard;
    const boxStyle = rawState.boxStyle || 'rte';
    const unit = rawState.unit || 'mm';
    const thumbNotch = !!rawState.thumbNotch;
    const frictionLock = !!rawState.frictionLock;
    const showBleed = !!rawState.showBleed;
    const showDims = !!rawState.showDims;
    const showLabels = !!rawState.showLabels;
    const showCalib = !!rawState.showCalib;
    const paperGuide = rawState.paperGuide || 'none';

    const topLidExt = W + cal + tf;
    const botLidExt = boxStyle === 'slb' ? Math.min(W * 0.78, Math.max(W * 0.52 + 10, W * 0.68)) : (W + cal + tf);

    const flatW = g + 2 * L + 2 * W;
    const flatH = topLidExt + H + botLidExt;

    // Clean balanced artboard margins
    const bleedPad = showBleed ? bleedMm : 0;
    const dimTopPad = showDims ? 16 : 6;
    const dimRightPad = showDims ? 22 : 8;
    const dimBotPad = (showDims ? 16 : 6) + (showCalib ? 16 : 0);
    const dimLeftPad = showDims ? 10 : 8;

    const padL = dimLeftPad + bleedPad;
    const padT = dimTopPad + bleedPad;
    const padR = dimRightPad + bleedPad;
    const padB = dimBotPad + bleedPad;

    const baseW = padL + g + 2 * L + 2 * W + padR;
    const baseH = padT + topLidExt + H + botLidExt + padB;
    let totalW = baseW;
    let totalH = baseH;

    // Optional Paper Sheet Overlay Guide: expand canvas if sheet is larger than dieline so zero clipping
    let shiftX = 0;
    let shiftY = 0;
    let paperRect = null;
    if (paperGuide !== 'none' && DL.PAPER_SIZES[paperGuide]) {
      const p = DL.PAPER_SIZES[paperGuide];
      const flatIsLandscape = flatW >= flatH;
      const pw = flatIsLandscape ? p.w : p.h;
      const ph = flatIsLandscape ? p.h : p.w;
      const targetW = Math.max(baseW, pw + 8);
      const targetH = Math.max(baseH, ph + 8);
      shiftX = (targetW - baseW) / 2;
      shiftY = (targetH - baseH) / 2;
      totalW = targetW;
      totalH = targetH;
      paperRect = {
        x: (totalW - pw) / 2,
        y: (totalH - ph) / 2,
        w: pw,
        h: ph,
        margin: p.margin,
        label: p.label
      };
    }

    const x0 = padL + g + shiftX;
    const x1 = x0 + L;
    const x2 = x1 + W;
    const x3 = x2 + L;
    const x4 = x3 + W;

    const yTop = padT + topLidExt + shiftY;
    const yBot = yTop + H;

    // --- Assemble Continuous Outer Cut Path + Extra Cut Slits + Fold Creases ---
    const cutSegs = [`M ${f(x0)} ${f(yTop)}`];
    const foldLines = [];
    const extraCuts = [];

    // 1. TOP EDGE (left -> right across Panels 1..4)
    // Panel 1 (BACK): Top Tuck Lid
    const topLid = buildTuckLidTop(x0, x1, yTop, W, tf, cal, frictionLock);
    cutSegs.push(...topLid.cutSegs);
    foldLines.push(...topLid.foldLines);
    extraCuts.push(...topLid.extraCuts);

    // Panel 2 (SIDE R): Top Dust Flap (relief on left, adjacent to Panel 1 lid)
    cutSegs.push(...buildDustFlapTop(x1, x2, yTop, dustH, cal, 'left', frictionLock));

    // Panel 3 (FRONT): Straight lip + optional Thumb Notch
    cutSegs.push(...buildLipEdge(x2, x3, yTop, 'top', thumbNotch));

    // Panel 4 (SIDE L): Top Dust Flap (relief on right — wraps around to meet Panel 1 lid when glued!)
    cutSegs.push(...buildDustFlapTop(x3, x4, yTop, dustH, cal, 'right', frictionLock));

    // 2. RIGHT EDGE (top -> bottom)
    cutSegs.push(`L ${f(x4)} ${f(yBot)}`);

    // 3. BOTTOM EDGE (right -> left across Panels 4..1)
    if (boxStyle === 'rte') {
      // Reverse Tuck End: Bottom lid on Panel 3 (FRONT), dust flaps on Panel 4 & Panel 2, lip on Panel 1
      cutSegs.push(...buildDustFlapBottom(x3, x4, yBot, dustH, cal, 'left', frictionLock));
      const botLid = buildTuckLidBottom(x2, x3, yBot, W, tf, cal, frictionLock);
      cutSegs.push(...botLid.cutSegs);
      foldLines.push(...botLid.foldLines);
      extraCuts.push(...botLid.extraCuts);
      cutSegs.push(...buildDustFlapBottom(x1, x2, yBot, dustH, cal, 'right', frictionLock));
      cutSegs.push(...buildLipEdge(x0, x1, yBot, 'bottom', thumbNotch));
    } else if (boxStyle === 'ste') {
      // Straight Tuck End: Bottom lid on Panel 1 (BACK), dust flaps on Panel 4 & Panel 2, lip on Panel 3
      cutSegs.push(...buildDustFlapBottom(x3, x4, yBot, dustH, cal, 'right', frictionLock));
      cutSegs.push(...buildLipEdge(x2, x3, yBot, 'bottom', thumbNotch));
      cutSegs.push(...buildDustFlapBottom(x1, x2, yBot, dustH, cal, 'left', frictionLock));
      const botLid = buildTuckLidBottom(x0, x1, yBot, W, tf, cal, frictionLock);
      cutSegs.push(...botLid.cutSegs);
      foldLines.push(...botLid.foldLines);
      extraCuts.push(...botLid.extraCuts);
    } else {
      // 1-2-3 Snap-Lock Bottom
      const slb = buildSnapLockBottom(x0, x1, x2, x3, x4, yBot, L, W, cal);
      cutSegs.push(...slb.segs);
    }

    // 4. LEFT GLUE FLAP (bottom -> top)
    const glueTaper = clamp(Math.min(7.5, H * 0.14), 3.0, 8.0);
    cutSegs.push(`L ${f(x0 - g)} ${f(yBot - glueTaper)}`);
    cutSegs.push(`L ${f(x0 - g)} ${f(yTop + glueTaper)}`);
    cutSegs.push('Z');

    // Main Vertical Panel Creases
    foldLines.push(`<line x1="${f(x0)}" y1="${f(yTop)}" x2="${f(x0)}" y2="${f(yBot)}" />`);
    foldLines.push(`<line x1="${f(x1)}" y1="${f(yTop)}" x2="${f(x1)}" y2="${f(yBot)}" />`);
    foldLines.push(`<line x1="${f(x2)}" y1="${f(yTop)}" x2="${f(x2)}" y2="${f(yBot)}" />`);
    foldLines.push(`<line x1="${f(x3)}" y1="${f(yTop)}" x2="${f(x3)}" y2="${f(yBot)}" />`);

    // Main Top Crease Lines (only where flaps attach!)
    foldLines.push(`<line x1="${f(x0)}" y1="${f(yTop)}" x2="${f(x2)}" y2="${f(yTop)}" />`);
    foldLines.push(`<line x1="${f(x3)}" y1="${f(yTop)}" x2="${f(x4)}" y2="${f(yTop)}" />`);

    // Main Bottom Crease Lines (only where flaps attach!)
    if (boxStyle === 'rte') {
      foldLines.push(`<line x1="${f(x1)}" y1="${f(yBot)}" x2="${f(x4)}" y2="${f(yBot)}" />`);
    } else if (boxStyle === 'ste') {
      foldLines.push(`<line x1="${f(x0)}" y1="${f(yBot)}" x2="${f(x2)}" y2="${f(yBot)}" />`);
      foldLines.push(`<line x1="${f(x3)}" y1="${f(yBot)}" x2="${f(x4)}" y2="${f(yBot)}" />`);
    } else {
      // Snap-Lock Bottom: all 4 panels have bottom flaps
      foldLines.push(`<line x1="${f(x0)}" y1="${f(yBot)}" x2="${f(x4)}" y2="${f(yBot)}" />`);
    }

    // --- Optional Paper Sheet Overlay Guide ---
    let paperGuideMarkup = '';
    if (paperRect) {
      const { x: px, y: py, w: pw, h: ph, margin, label } = paperRect;
      const fits = (flatW <= pw - margin * 2) && (flatH <= ph - margin * 2);
      const col = fits ? scheme.paperOk : scheme.paperWarn;
      const paperSpec = unit === 'in'
        ? `${label} (${(pw / MM_PER_IN).toFixed(2)}×${(ph / MM_PER_IN).toFixed(2)}" · ${(margin / MM_PER_IN).toFixed(2)}" margin)`
        : `${label} (${f(pw)}×${f(ph)}mm · ${margin}mm margin)`;
      paperGuideMarkup = `
  <g id="PAPER_GUIDE" fill="none">
    <rect x="${f(px)}" y="${f(py)}" width="${f(pw)}" height="${f(ph)}" stroke="${col}" stroke-width="${f(Math.max(0.14, cutSw * 0.9))}" stroke-dasharray="3.2,2.0" opacity="0.55" />
    <rect x="${f(px + margin)}" y="${f(py + margin)}" width="${f(pw - margin * 2)}" height="${f(ph - margin * 2)}" stroke="${col}" stroke-width="${f(Math.max(0.09, cutSw * 0.55))}" stroke-dasharray="1.4,1.4" opacity="0.35" />
    <text x="${f(px + pw - 3)}" y="${f(py + ph - 2.6)}" fill="${col}" font-family="Inter" font-size="3.0" font-weight="600" text-anchor="end" opacity="0.78">${paperSpec}</text>
  </g>`;
    }

    // --- Optional Rounded Bleed Layer ---
    let bleedMarkup = '';
    if (showBleed) {
      const bleedD = buildBleedPath({
        x0, x1, x2, x3, x4, yTop, yBot, g, topLidExt, botLidExt, dustH, boxStyle, slbExt: botLidExt
      }, bleedMm);
      bleedMarkup = `
  <g id="BLEED_LINE" fill="none" stroke="${scheme.bleed}" stroke-width="${bleedSw}" stroke-dasharray="1.8,1.2" stroke-linecap="round" stroke-linejoin="round">
    <path d="${bleedD}" />
  </g>`;
    }

    // --- Optional Panel Labels ---
    let labelsMarkup = '';
    if (showLabels) {
      const fs = clamp(Math.min(L, W, H) * 0.13, 3.2, 6.8);
      const subFs = fs * 0.62;
      const midY = yTop + H / 2;
      const styleTag = boxStyle === 'rte' ? 'RTE' : (boxStyle === 'ste' ? 'STE' : '1-2-3 LOCK');
      const labels = [
        `<text x="${f(x0 - g / 2)}" y="${f(midY)}" font-size="${f(Math.max(2.6, subFs))}" font-weight="600" transform="rotate(-90 ${f(x0 - g / 2)} ${f(midY)})" dominant-baseline="central">GLUE</text>`,
        `<text x="${f(x0 + L / 2)}" y="${f(midY - subFs * 0.2)}" font-size="${f(fs)}" font-weight="700">BACK</text>`,
        `<text x="${f(x0 + L / 2)}" y="${f(midY + subFs * 1.15)}" font-size="${f(subFs)}" opacity="0.75">${fmtVal(L, unit)} × ${fmtVal(H, unit)}</text>`,
        `<text x="${f(x1 + W / 2)}" y="${f(midY)}" font-size="${f(fs * 0.85)}" font-weight="600">SIDE</text>`,
        `<text x="${f(x2 + L / 2)}" y="${f(midY - subFs * 0.2)}" font-size="${f(fs)}" font-weight="700">FRONT</text>`,
        `<text x="${f(x2 + L / 2)}" y="${f(midY + subFs * 1.15)}" font-size="${f(subFs)}" opacity="0.75">${styleTag}</text>`,
        `<text x="${f(x3 + W / 2)}" y="${f(midY)}" font-size="${f(fs * 0.85)}" font-weight="600">SIDE</text>`,
        // Top lid label
        `<text x="${f(x0 + L / 2)}" y="${f(yTop - (W + cal) / 2)}" font-size="${f(Math.max(2.6, subFs))}" font-weight="600" opacity="0.7">TOP LID</text>`
      ];
      if (boxStyle === 'rte') {
        labels.push(`<text x="${f(x2 + L / 2)}" y="${f(yBot + (W + cal) / 2)}" font-size="${f(Math.max(2.6, subFs))}" font-weight="600" opacity="0.7">BOTTOM LID</text>`);
      } else if (boxStyle === 'ste') {
        labels.push(`<text x="${f(x0 + L / 2)}" y="${f(yBot + (W + cal) / 2)}" font-size="${f(Math.max(2.6, subFs))}" font-weight="600" opacity="0.7">BOTTOM LID</text>`);
      } else {
        labels.push(`<text x="${f(x0 + L / 2)}" y="${f(yBot + botLidExt * 0.42)}" font-size="${f(Math.max(2.5, subFs * 0.9))}" font-weight="600" opacity="0.7">LOCK BASE #1</text>`);
        labels.push(`<text x="${f(x2 + L / 2)}" y="${f(yBot + W * 0.28)}" font-size="${f(Math.max(2.4, subFs * 0.85))}" font-weight="600" opacity="0.65">PUSH LOCK</text>`);
      }

      labelsMarkup = `
  <g id="LABELS" fill="${scheme.label}" font-family="Inter" text-anchor="middle" opacity="0.74">
    ${labels.join('\n    ')}
  </g>`;
    }

    // --- Optional Engineering Dimension Callouts ---
    let dimsMarkup = '';
    if (showDims) {
      const df = clamp(Math.min(flatW, flatH) * 0.019, 2.8, 4.2);
      const yTopDim1 = yTop - topLidExt - bleedPad - 4.5;
      const yTopDimTotal = yTop - topLidExt - bleedPad - 10.5;
      const xRightDim1 = x4 + bleedPad + 6.0;
      const xRightDimTotal = x4 + bleedPad + 14.0;
      const yBotDim = yBot + botLidExt + bleedPad + 5.5;

      const dims = [
        // Top overall flat width
        dimH(x0 - g, x4, yTopDimTotal, `FLAT W ${fmtVal(flatW, unit)}`, yTop - topLidExt, df, true, dimBaseSw, scheme),
        // Bottom per-panel breakdown
        dimH(x0 - g, x0, yBotDim, fmtVal(g, unit), yBot, df * 0.88, false, dimBaseSw, scheme),
        dimH(x0, x1, yBotDim, `L ${fmtVal(L, unit)}`, yBot, df * 0.92, false, dimBaseSw, scheme),
        dimH(x1, x2, yBotDim, `W ${fmtVal(W, unit)}`, yBot, df * 0.92, false, dimBaseSw, scheme),
        dimH(x2, x3, yBotDim, `L ${fmtVal(L, unit)}`, yBot, df * 0.92, false, dimBaseSw, scheme),
        dimH(x3, x4, yBotDim, `W ${fmtVal(W, unit)}`, yBot, df * 0.92, false, dimBaseSw, scheme),
        // Right vertical breakdown + overall flat height
        dimV(yTop - topLidExt, yTop, xRightDim1, fmtVal(topLidExt, unit), x4, df * 0.88, false, dimBaseSw, scheme),
        dimV(yTop, yBot, xRightDim1, `H ${fmtVal(H, unit)}`, x4, df * 0.95, false, dimBaseSw, scheme),
        dimV(yBot, yBot + botLidExt, xRightDim1, fmtVal(botLidExt, unit), x4, df * 0.88, false, dimBaseSw, scheme),
        dimV(yTop - topLidExt, yBot + botLidExt, xRightDimTotal, `FLAT H ${fmtVal(flatH, unit)}`, x4, df, true, dimBaseSw, scheme)
      ];
      // Subtle top tick showing tuck flap width on Panel 1
      dims.push(dimH(x0, x1, yTopDim1, `L ${fmtVal(L, unit)}`, yTop - topLidExt, df * 0.88, false, dimBaseSw, scheme));

      dimsMarkup = `
  <g id="DIMENSIONS">
    ${dims.join('\n    ')}
  </g>`;
    }

    // --- Optional 30mm / 1" Real-Scale Verification Bar & Print Legend ---
    let calibMarkup = '';
    if (showCalib) {
      const cy = yBot + botLidExt + bleedPad + (showDims ? 11.5 : 3.5);
      const cx = padL + shiftX;
      const barW = 30;
      const inW = 25.4;
      const legendX = cx + barW + 8;
      const boxSpecText = `${boxStyle.toUpperCase()} ${fmtVal(L, unit)}×${fmtVal(W, unit)}×${fmtVal(H, unit)} · Caliper ${cal}mm · Stroke ${strokePt}pt`;
      const calSw = Math.max(0.12, Math.min(0.18, cutSw));
      calibMarkup = `
  <g id="CALIBRATION" font-family="Inter">
    <!-- 30mm & 1 inch Dual Scale Verification Bar -->
    <rect x="${f(cx)}" y="${f(cy)}" width="${f(barW)}" height="5.5" fill="none" stroke="${scheme.dimAccent}" stroke-width="${calSw}" />
    <rect x="${f(cx)}" y="${f(cy)}" width="10" height="2.75" fill="${scheme.dimAccent}" />
    <rect x="${f(cx + 20)}" y="${f(cy)}" width="10" height="2.75" fill="${scheme.dimAccent}" />
    <line x1="${f(cx + inW)}" y1="${f(cy - 1.3)}" x2="${f(cx + inW)}" y2="${f(cy + 5.8)}" stroke="${scheme.inch}" stroke-width="${calSw}" />
    <text x="${f(cx + inW)}" y="${f(cy - 1.9)}" fill="${scheme.inch}" font-family="Roboto Mono" font-size="2.3" font-weight="700" text-anchor="middle">1"</text>
    <text x="${f(cx)}" y="${f(cy + 8.6)}" fill="${scheme.dimAccent}" font-family="Roboto Mono" font-size="2.5" font-weight="700">0</text>
    <text x="${f(cx + barW)}" y="${f(cy + 8.6)}" fill="${scheme.dimAccent}" font-family="Roboto Mono" font-size="2.5" font-weight="700" text-anchor="end">30mm</text>
    <!-- Print Scale & Legend -->
    <text x="${f(legendX)}" y="${f(cy + 2.4)}" fill="${scheme.dimAccent}" font-size="2.9" font-weight="700">PRINT AT 100% / ACTUAL SIZE (DO NOT FIT TO PAGE)</text>
    <text x="${f(legendX)}" y="${f(cy + 5.7)}" fill="${scheme.dimSub}" font-size="2.5" font-weight="500">${boxSpecText}  ·  ${scheme.specCut}  ·  ${scheme.specFold}${showBleed ? `  ·  ${scheme.specBleed}: ${bleedMm}mm Bleed` : ''}</text>
  </g>`;
    }

    const svgWAttr = unit === 'in' ? `${(totalW / MM_PER_IN).toFixed(4)}in` : `${f(totalW)}mm`;
    const svgHAttr = unit === 'in' ? `${(totalH / MM_PER_IN).toFixed(4)}in` : `${f(totalH)}mm`;
    const svgString = `<svg xmlns="http://www.w3.org/2000/svg" width="${svgWAttr}" height="${svgHAttr}" viewBox="0 0 ${f(totalW)} ${f(totalH)}">
  <rect data-preview-bg="true" x="0" y="0" width="${f(totalW)}" height="${f(totalH)}" fill="#ffffff" />${paperGuideMarkup}${bleedMarkup}
  <g id="FOLD_LINES" fill="none" stroke="${scheme.fold}" stroke-width="${foldSw}" stroke-dasharray="1.8,1.2">
    ${foldLines.join('\n    ')}
  </g>
  <g id="CUT_LINES" fill="none" stroke="${scheme.cut}" stroke-width="${cutSw}" stroke-linecap="round" stroke-linejoin="round">
    <path d="${cutSegs.join(' ')}" />
    ${extraCuts.join('\n    ')}
  </g>${dimsMarkup}${labelsMarkup}${calibMarkup}
</svg>`;

    const usedFonts = [];
    if (showLabels || showCalib || paperGuide !== 'none') usedFonts.push('Inter');
    if (showDims || showCalib) usedFonts.push('Roboto Mono');

    return {
      svgString,
      widthMm: totalW,
      heightMm: totalH,
      flatW,
      flatH,
      boxL: L,
      boxW: W,
      boxH: H,
      sheetFit: evaluateSheetFit(flatW, flatH),
      warnings,
      usedFonts
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);
