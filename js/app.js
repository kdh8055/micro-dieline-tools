/* ==========================================================================
   Micro Studio — 3호기 Tuck-End Box Dieline Generator (app.js)
   Integrates MicroShell + MicroExport + Preset Picker + 4-Lang I18N
   ========================================================================== */
(function () {
  'use strict';

  const DL = window.DL;
  const MM_PER_IN = DL.CONSTANTS.MM_PER_IN;
  const PX_PER_MM = 96 / 25.4;

  let state = loadState();
  let lastBuild = null;
  let currentZoom = 1;
  let confirmCallback = null;
  let presetPicker = null;

  const $ = (id) => document.getElementById(id);

  function getLang() {
    const lang = (document.documentElement.lang || 'en').toLowerCase();
    return DL.I18N[lang] ? lang : 'en';
  }

  function t(key, vars) {
    const dict = DL.I18N[getLang()] || DL.I18N.en;
    let str = dict[key] != null ? dict[key] : (DL.I18N.en[key] || key);
    if (vars) {
      Object.keys(vars).forEach((k) => {
        str = str.replace(new RegExp('\\{' + k + '\\}', 'g'), vars[k]);
      });
    }
    return str;
  }

  function showToast(msg) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._tid);
    showToast._tid = setTimeout(() => el.classList.remove('show'), 2200);
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(DL.CONSTANTS.STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return Object.assign({}, DL.DEFAULT_STATE, parsed);
      }
    } catch (_) {}
    return Object.assign({}, DL.DEFAULT_STATE);
  }

  function saveState() {
    try {
      localStorage.setItem(DL.CONSTANTS.STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function fmtDisplayDim(mm) {
    if (state.unit === 'in') return (mm / MM_PER_IN).toFixed(2);
    const r = Math.round(mm * 10) / 10;
    return r % 1 === 0 ? String(r) : r.toFixed(1);
  }

  function fmtShortPair(wMm, hMm) {
    if (state.unit === 'in') {
      return `${(wMm / MM_PER_IN).toFixed(2)}×${(hMm / MM_PER_IN).toFixed(2)}"`;
    }
    return `${Math.round(wMm)}×${Math.round(hMm)}mm`;
  }

  function fmtBoxTriple(L, W, H) {
    if (state.unit === 'in') {
      return `${(L / MM_PER_IN).toFixed(2)}×${(W / MM_PER_IN).toFixed(2)}×${(H / MM_PER_IN).toFixed(2)}"`;
    }
    return `${Math.round(L)}×${Math.round(W)}×${Math.round(H)}mm`;
  }

  /* Hybrid Preset Picker via MicroShell.createPicker (exact 1호기/2호기 style) */
  function refreshPresetPicker() {
    if (!window.MicroShell || !window.MicroShell.createPicker) return;
    const title = t('lblPreset');
    const items = DL.PRESETS.map((p) => ({
      value: p.id,
      label: p.label,
      meta: p.meta,
      dim: fmtBoxTriple(p.L, p.W, p.H)
    }));
    items.push({
      value: 'custom',
      label: t('presetCustom'),
      meta: `${state.boxStyle.toUpperCase()} · ${fmtBoxTriple(state.L, state.W, state.H)}`,
      dim: fmtBoxTriple(state.L, state.W, state.H)
    });
    const curVal = DL.PRESETS.some((p) => p.id === state.presetId) ? state.presetId : 'custom';

    if (!presetPicker) {
      presetPicker = window.MicroShell.createPicker({
        triggerId: 'btnPresetPicker',
        title,
        items,
        selectedValue: curVal,
        onSelect: (picked) => {
          const preset = DL.PRESETS.find((p) => p.id === picked);
          if (!preset) {
            state.presetId = 'custom';
            saveState();
            return;
          }
          state.presetId = preset.id;
          state.boxStyle = preset.boxStyle;
          state.L = preset.L;
          state.W = preset.W;
          state.H = preset.H;
          state.glue = preset.glue;
          state.tuck = preset.tuck;
          state.caliper = preset.caliper;
          state.thumbNotch = preset.thumbNotch;
          state.frictionLock = preset.frictionLock;
          syncControlsFromState();
          render(true);
        }
      });
    } else {
      presetPicker.setOptions(items, title);
      presetPicker.setValue(curVal);
    }
  }

  /* Sync UI Controls from State */
  function syncControlsFromState() {
    const isIn = state.unit === 'in';
    const dimStep = isIn ? 0.1 : 1;

    const mapDim = [
      ['numL', state.L, isIn ? 0.7 : 18, isIn ? 13.78 : 350],
      ['numW', state.W, isIn ? 0.55 : 14, isIn ? 10.24 : 260],
      ['numH', state.H, isIn ? 0.87 : 22, isIn ? 16.54 : 420],
      ['numGlue', state.glue, isIn ? 0.31 : 8, isIn ? 1.38 : 35],
      ['numTuck', state.tuck, isIn ? 0.31 : 8, isIn ? 1.50 : 38]
    ];
    mapDim.forEach(([id, valMm, minV, maxV]) => {
      const inp = $(id);
      if (!inp) return;
      inp.min = String(minV);
      inp.max = String(maxV);
      inp.step = String(dimStep);
      inp.value = fmtDisplayDim(valMm);
    });

    document.querySelectorAll('.unit-dyn').forEach((el) => {
      el.textContent = isIn ? 'in' : 'mm';
    });

    $('numDustRatio').value = String(state.dustRatio);
    $('numCaliper').value = String(state.caliper);
    $('numBleed').value = String(state.bleedMm);

    $('chkThumbNotch').checked = !!state.thumbNotch;
    $('chkFrictionLock').checked = !!state.frictionLock;
    $('chkBleed').checked = !!state.showBleed;
    $('chkDims').checked = !!state.showDims;
    $('chkLabels').checked = !!state.showLabels;
    $('chkCalib').checked = !!state.showCalib;

    // Style cards
    document.querySelectorAll('#styleGrid .style-card').forEach((btn) => {
      const on = btn.dataset.val === state.boxStyle;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', String(on));
    });

    // Segmented controls
    document.querySelectorAll('#segUnit button').forEach((b) => {
      b.classList.toggle('active', b.dataset.val === state.unit);
    });
    document.querySelectorAll('#segStrokePt button').forEach((b) => {
      b.classList.toggle('active', parseFloat(b.dataset.val) === parseFloat(state.strokePt));
    });
    document.querySelectorAll('#segColorScheme button').forEach((b) => {
      b.classList.toggle('active', b.dataset.val === state.colorScheme);
    });
    document.querySelectorAll('#segPaperGuide button').forEach((b) => {
      b.classList.toggle('active', b.dataset.val === state.paperGuide);
    });

    // Sync live swatch CSS variables with selected color scheme
    const appEl = $('appRoot');
    const scheme = (DL.COLOR_SCHEMES && DL.COLOR_SCHEMES[state.colorScheme]) || DL.COLOR_SCHEMES.standard;
    if (appEl && scheme) {
      appEl.style.setProperty('--dl-cut', scheme.cut);
      appEl.style.setProperty('--dl-fold', scheme.fold);
      appEl.style.setProperty('--dl-bleed', scheme.bleed);
    }

    refreshPresetPicker();
    if (window.MicroShell && window.MicroShell.syncSegments) {
      window.MicroShell.syncSegments();
    }
  }

  /* Apply Zoom to Rendered Sheet Page */
  function applyZoom(zoom) {
    currentZoom = zoom || 1;
    const page = document.querySelector('#canvasScroll .sheet-page');
    if (!page || !lastBuild) return;
    const wPx = Math.floor(lastBuild.widthMm * PX_PER_MM * currentZoom);
    const hPx = Math.floor(lastBuild.heightMm * PX_PER_MM * currentZoom);
    page.style.width = wPx + 'px';
    page.style.height = hPx + 'px';
  }

  /* Update Dynamic Labels (telemetry, toolbar badge, modal scope banner) */
  function updateDynamicLabels() {
    if (!lastBuild) return;
    refreshPresetPicker();

    const fit = lastBuild.sheetFit;
    const fitText = t(fit.key);
    const flatStr = fmtShortPair(lastBuild.flatW, lastBuild.flatH);
    const boxStr = fmtBoxTriple(lastBuild.boxL, lastBuild.boxW, lastBuild.boxH);
    const styleCode = state.boxStyle === 'rte' ? 'RTE' : (state.boxStyle === 'ste' ? 'STE' : '1-2-3');

    const fitStrip = $('fitStrip');
    if (fitStrip) {
      fitStrip.dataset.status = fit.status;
      $('fitMsg').textContent = fitText;
      $('fitMetrics').textContent = flatStr;
    }

    const warnStrip = $('warnStrip');
    if (warnStrip) {
      if (lastBuild.warnings.length > 0) {
        warnStrip.textContent = lastBuild.warnings.map((k) => t(k)).join(' ');
        warnStrip.hidden = false;
      } else {
        warnStrip.hidden = true;
      }
    }

    const pageInfo = $('pageInfo');
    if (pageInfo) pageInfo.textContent = `${styleCode} · ${boxStr}`;

    const badge = $('toolbarFitBadge');
    if (badge) {
      badge.dataset.status = fit.status;
      badge.textContent = (fit.status === 'ok' ? '✓ ' : '') + fitText;
    }

    const scope = $('dlScopeBanner');
    if (scope) {
      scope.textContent = t('dlScopeFmt', { flat: flatStr, box: boxStr });
    }

    const unitLabel = state.unit === 'in' ? 'inch' : 'mm';
    const badgeSvgEdit = $('badgeSvgEdit');
    if (badgeSvgEdit) {
      badgeSvgEdit.textContent = `${unitLabel} Vector`;
    }
    const svgEditDesc = $('svgEditDesc');
    if (svgEditDesc) {
      svgEditDesc.textContent = t('svgEditDesc', { unit: unitLabel });
    }
  }

  /* Main Render Pipeline */
  function render(fitAfter) {
    saveState();
    lastBuild = DL.buildDieline(state, t);

    const scroll = $('canvasScroll');
    if (scroll) {
      scroll.innerHTML = `<div class="sheet-page" data-page="1">${lastBuild.svgString}</div>`;
    }
    updateDynamicLabels();

    if (window.MicroShell) {
      if (fitAfter && window.MicroShell.fitToView) {
        window.MicroShell.fitToView();
      } else {
        applyZoom(currentZoom);
      }
      if (window.MicroShell.refreshPages) {
        window.MicroShell.refreshPages();
      }
    } else {
      applyZoom(currentZoom);
    }
  }

  /* Read Dimension Input back to mm */
  function readDimInput(id, fallbackMm) {
    const val = parseFloat($(id).value);
    if (isNaN(val)) return fallbackMm;
    return state.unit === 'in' ? val * MM_PER_IN : val;
  }

  /* Open Custom Confirm Modal */
  function openConfirm(title, message, okLabel, onOk) {
    $('confirmTitle').textContent = title;
    $('confirmMessage').textContent = message;
    $('btnConfirmOk').textContent = okLabel || t('confirmOk');
    $('btnConfirmCancel').textContent = t('confirmCancel');
    confirmCallback = onOk;
    $('confirmModal').classList.add('open');
  }

  function closeConfirm() {
    $('confirmModal').classList.remove('open');
    confirmCallback = null;
  }

  /* Open Used Free Fonts Modal (exact 2호기 / 12호기 .font-item + .btn style) */
  function openFontsModal() {
    const list = $('fontsUsedList');
    if (!list) return;
    const used = (lastBuild && lastBuild.usedFonts && lastBuild.usedFonts.length)
      ? lastBuild.usedFonts
      : ['Inter', 'Roboto Mono'];
    list.innerHTML = used.map((name) => {
      const meta = DL.FONT_META[name];
      if (!meta) return '';
      return `<div class="font-item">
        <div class="font-item-info">
          <div class="font-item-name">${meta.label}</div>
          <div class="font-item-sample">${meta.sample}</div>
        </div>
        <a class="btn" href="${meta.page}" target="_blank" rel="noopener noreferrer">Google Fonts ↗</a>
      </div>`;
    }).join('');
    $('fontsModal').classList.add('open');
  }

  /* Project Save / Load JSON */
  function saveProjectJson() {
    const payload = {
      tool: 'micro-dieline-tools',
      version: '2.8',
      state
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    const dimSlug = state.unit === 'in'
      ? `${(state.L / MM_PER_IN).toFixed(2)}x${(state.W / MM_PER_IN).toFixed(2)}x${(state.H / MM_PER_IN).toFixed(2)}in`
      : `${Math.round(state.L)}x${Math.round(state.W)}x${Math.round(state.H)}mm`;
    a.download = `MicroStudio_Dieline_${state.boxStyle.toUpperCase()}_${dimSlug}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    showToast(t('toastSaved'));
  }

  function loadProjectJson(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        const next = parsed && parsed.state ? parsed.state : parsed;
        if (!next || typeof next.L !== 'number' || typeof next.W !== 'number' || typeof next.H !== 'number') {
          throw new Error('bad');
        }
        state = Object.assign({}, DL.DEFAULT_STATE, next);
        syncControlsFromState();
        render(true);
        showToast(t('toastLoaded'));
      } catch (_) {
        showToast(t('toastLoadErr'));
      }
    };
    reader.readAsText(file);
  }

  function triggerReset() {
    openConfirm(t('confirmResetTitle'), t('confirmResetMsg'), t('confirmOk'), () => {
      state = Object.assign({}, DL.DEFAULT_STATE);
      syncControlsFromState();
      render(true);
      showToast(t('toastReset'));
    });
  }

  /* Wire All Tool Event Listeners */
  function wireControls() {
    // Box Style Cards
    $('styleGrid').addEventListener('click', (e) => {
      const card = e.target.closest('.style-card');
      if (!card) return;
      state.boxStyle = card.dataset.val;
      state.presetId = 'custom';
      syncControlsFromState();
      render(true);
    });

    // Unit Segment
    $('segUnit').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-val]');
      if (!btn || btn.dataset.val === state.unit) return;
      state.unit = btn.dataset.val;
      syncControlsFromState();
      render(false);
    });

    // Line Weight Segment (Illustrator pt)
    $('segStrokePt').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-val]');
      if (!btn) return;
      const val = parseFloat(btn.dataset.val);
      if (isNaN(val) || val === state.strokePt) return;
      state.strokePt = val;
      syncControlsFromState();
      render(false);
    });

    // Line Color Scheme Segment (Standard / Print CMYK / Mono)
    $('segColorScheme').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-val]');
      if (!btn || btn.dataset.val === state.colorScheme) return;
      state.colorScheme = btn.dataset.val;
      syncControlsFromState();
      render(false);
    });

    // Paper Guide Segment
    $('segPaperGuide').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-val]');
      if (!btn || btn.dataset.val === state.paperGuide) return;
      state.paperGuide = btn.dataset.val;
      syncControlsFromState();
      render(true);
    });

    // Numeric Dimension Inputs
    const dimBindings = [
      ['numL', 'L'],
      ['numW', 'W'],
      ['numH', 'H'],
      ['numGlue', 'glue'],
      ['numTuck', 'tuck']
    ];
    dimBindings.forEach(([id, key]) => {
      $(id).addEventListener('input', () => {
        state[key] = readDimInput(id, state[key]);
        state.presetId = 'custom';
        render(false);
      });
    });

    $('numDustRatio').addEventListener('input', () => {
      const v = parseFloat($('numDustRatio').value);
      if (!isNaN(v)) { state.dustRatio = v; render(false); }
    });
    $('numCaliper').addEventListener('input', () => {
      const v = parseFloat($('numCaliper').value);
      if (!isNaN(v)) { state.caliper = v; render(false); }
    });
    $('numBleed').addEventListener('input', () => {
      const v = parseFloat($('numBleed').value);
      if (!isNaN(v)) { state.bleedMm = v; render(false); }
    });

    // Checkboxes
    const chkBindings = [
      ['chkThumbNotch', 'thumbNotch'],
      ['chkFrictionLock', 'frictionLock'],
      ['chkBleed', 'showBleed'],
      ['chkDims', 'showDims'],
      ['chkLabels', 'showLabels'],
      ['chkCalib', 'showCalib']
    ];
    chkBindings.forEach(([id, key]) => {
      $(id).addEventListener('change', () => {
        state[key] = $(id).checked;
        render(false);
      });
    });

    // Note: MicroShell already binds .num-stepper .step-btn automatically.
    // Open / Close Download Modal (always reset stale status notes from previous downloads)
    function openDownloadModal() {
      updateDynamicLabels();
      ['pdfStatus', 'jpgStatus', 'svgEditStatus', 'svgOutlineStatus'].forEach((id) => {
        const el = $(id);
        if (el) { el.textContent = ''; el.style.display = 'none'; }
      });
      const modal = $('downloadModal');
      if (modal) modal.classList.add('open');
    }
    function closeDownloadModal() {
      const modal = $('downloadModal');
      if (modal) modal.classList.remove('open');
    }
    $('btnOpenDownload').addEventListener('click', openDownloadModal);
    $('btnMobileDownload').addEventListener('click', openDownloadModal);
    document.querySelectorAll('[data-close="downloadModal"]').forEach((btn) => {
      btn.addEventListener('click', closeDownloadModal);
    });
    $('downloadModal').addEventListener('click', (e) => {
      if (e.target === $('downloadModal')) closeDownloadModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeDownloadModal();
        $('fontsModal').classList.remove('open');
        closeConfirm();
      }
    });

    // Toolbar & Mobile Reset / Save / Load
    $('btnReset').addEventListener('click', triggerReset);
    $('btnMobileReset').addEventListener('click', triggerReset);
    $('btnSaveJson').addEventListener('click', saveProjectJson);
    $('btnMobileSave').addEventListener('click', saveProjectJson);
    $('btnLoadJson').addEventListener('click', () => $('fileLoadJson').click());
    $('btnMobileLoad').addEventListener('click', () => $('fileLoadJson').click());
    $('fileLoadJson').addEventListener('change', (e) => {
      loadProjectJson(e.target.files && e.target.files[0]);
      e.target.value = '';
    });

    // Confirm Modal
    $('btnConfirmClose').addEventListener('click', closeConfirm);
    $('btnConfirmCancel').addEventListener('click', closeConfirm);
    $('btnConfirmOk').addEventListener('click', () => {
      const cb = confirmCallback;
      closeConfirm();
      if (cb) cb();
    });
    $('confirmModal').addEventListener('click', (e) => {
      if (e.target === $('confirmModal')) closeConfirm();
    });

    // Fonts Modal
    $('btnGetFonts').addEventListener('click', openFontsModal);
    document.querySelectorAll('[data-close="fontsModal"]').forEach((btn) => {
      btn.addEventListener('click', () => $('fontsModal').classList.remove('open'));
    });
    $('fontsModal').addEventListener('click', (e) => {
      if (e.target === $('fontsModal')) $('fontsModal').classList.remove('open');
    });

    // Refresh dynamic strings on language switch
    $('langBar').addEventListener('click', () => {
      requestAnimationFrame(() => updateDynamicLabels());
    });
  }

  /* Initialize Application */
  document.addEventListener('DOMContentLoaded', () => {
    if (window.MicroShell && window.MicroShell.init) {
      window.MicroShell.init({
        i18n: DL.I18N,
        showPcBannerOnMobile: false,
        getContentSize: () => {
          if (!lastBuild) return { width: 800, height: 700 };
          return {
            width: lastBuild.widthMm * PX_PER_MM,
            height: lastBuild.heightMm * PX_PER_MM
          };
        },
        onZoomChange: (zoom) => applyZoom(zoom),
        onActivePageChange: () => {}
      });
    }

    syncControlsFromState();
    wireControls();
    render(true);

    // Upgrade terse MicroExport "Done (...)" status text into friendly localized notes (12호기 style)
    const statusMap = [
      ['pdfStatus', 'dlNotePdf'],
      ['jpgStatus', 'dlNoteJpg'],
      ['svgEditStatus', 'dlNoteSvgEdit'],
      ['svgOutlineStatus', 'dlNoteSvgOut']
    ];
    statusMap.forEach(([elId, i18nKey]) => {
      const el = $(elId);
      if (!el) return;
      const obs = new MutationObserver(() => {
        const txt = (el.textContent || '').trim();
        if (/^Done\b/i.test(txt)) {
          el.textContent = t(i18nKey, { unit: state.unit === 'in' ? 'inch' : 'mm' });
        }
      });
      obs.observe(el, { childList: true, characterData: true, subtree: true });
    });

    if (window.MicroExport && window.MicroExport.wireModal) {
      window.MicroExport.wireModal({
        getPages: () => {
          const svgEl = document.querySelector('#canvasScroll .sheet-page svg');
          if (!svgEl || !lastBuild) return [];
          return [{ svg: svgEl, widthMm: lastBuild.widthMm, heightMm: lastBuild.heightMm }];
        },
        getPrefix: () => {
          const st = state.boxStyle.toUpperCase();
          if (state.unit === 'in') {
            const li = (state.L / MM_PER_IN).toFixed(2);
            const wi = (state.W / MM_PER_IN).toFixed(2);
            const hi = (state.H / MM_PER_IN).toFixed(2);
            return `MicroStudio_BoxDieline_${st}_${li}x${wi}x${hi}in`;
          }
          return `MicroStudio_BoxDieline_${st}_${Math.round(state.L)}x${Math.round(state.W)}x${Math.round(state.H)}mm`;
        },
        fontUrlMap: {
          'inter_400': DL.FONT_META['Inter'].url400,
          'inter_600': DL.FONT_META['Inter'].url700,
          'inter_700': DL.FONT_META['Inter'].url700,
          'roboto mono_400': DL.FONT_META['Roboto Mono'].url400,
          'roboto mono_500': DL.FONT_META['Roboto Mono'].url400,
          'roboto mono_700': DL.FONT_META['Roboto Mono'].url700
        }
      });
    }
  });
})();
