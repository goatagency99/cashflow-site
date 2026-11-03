/* CashFlow — export: PDF, Word (.docx), HTML, șabloane și trimitere pe e-mail.
   Bibliotecile se încarcă la cerere de pe cdnjs, doar când clientul apasă un buton de export. */
window.CF_EXPORT = (() => {
  const LIBS = {
    jszip: 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js',
    html2canvas: 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js',
    jspdf: 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'
  };
  const loaded = {};
  const loadLib = (key) => loaded[key] || (loaded[key] = new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = LIBS[key]; s.async = true;
    s.onload = () => res(); s.onerror = () => { delete loaded[key]; rej(new Error('lib:' + key)); };
    document.head.appendChild(s);
  }));

  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();

  /* ---------- salvare ---------- */
  async function saveFile(filename, data) {
    try {
      const dl = window.claude && window.claude.use ? await window.claude.use('downloads') : null;
      if (dl) { await dl.save({ filename, data }); return 'saved'; }
    } catch (err) { if (err && err.code === 'declined') return 'declined'; if (err && err.code === 'rejected_extension') return 'unsupported'; }
    try {
      const blob = data instanceof Blob ? data : new Blob([data]);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      return 'saved';
    } catch (_) { return 'failed'; }
  }

  /* ---------- DOM -> blocuri ---------- */
  function domToBlocks(root) {
    const out = [];
    const skipCls = ['no-export', 'rp-tools', 'rp-packbox'];
    const walk = (n) => {
      if (n.nodeType !== 1) return;
      const tag = n.tagName;
      if (['SCRIPT', 'STYLE', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'SVG', 'FORM'].includes(tag)) return;
      if (skipCls.some(c => n.classList.contains(c))) return;
      if (tag === 'H3') { out.push({ t: 'title', text: clean(n.textContent) }); return; }
      if (tag === 'H4') { out.push({ t: 'h1', text: clean(n.textContent) }); return; }
      if (tag === 'H5') { out.push({ t: 'h2', text: clean(n.textContent) }); return; }
      if (tag === 'H6') { out.push({ t: 'h3', text: clean(n.textContent) }); return; }
      if (tag === 'SUMMARY') { out.push({ t: 'h2', text: clean(n.textContent) }); return; }
      if (tag === 'P') { const t = clean(n.textContent); if (t) out.push({ t: n.classList.contains('rp-small') ? 'note' : 'p', text: t }); return; }
      if (tag === 'UL' || tag === 'OL') { [...n.children].forEach(li => { const t = clean(li.textContent); if (t) out.push({ t: 'li', text: t }); }); return; }
      if (tag === 'TABLE') {
        const rows = [...n.querySelectorAll('tr')].map(tr => ({ head: !!tr.closest('thead'), phase: tr.classList.contains('rp-phase-row'), cells: [...tr.children].map(c => clean(c.textContent)) }));
        out.push({ t: 'table', rows }); return;
      }
      if (tag === 'DL') { [...n.children].forEach(d => { const dt = d.querySelector('dt'), dd = d.querySelector('dd'); if (dt && dd) out.push({ t: 'kv', k: clean(dt.textContent), v: clean(dd.textContent) }); }); return; }
      if (tag === 'FIGURE') { out.push({ t: 'note', text: TR('[Graficul este disponibil în versiunea de pe pagină.]') }); return; }
      [...n.children].forEach(walk);
    };
    [...root.children].forEach(walk);
    return out;
  }

  /* ---------- DOCX ---------- */
  const run = (text, o = {}) => `<w:r><w:rPr>${o.b ? '<w:b/>' : ''}${o.i ? '<w:i/>' : ''}${o.color ? `<w:color w:val="${o.color}"/>` : ''}<w:sz w:val="${o.sz || 21}"/></w:rPr><w:t xml:space="preserve">${esc(text)}</w:t></w:r>`;
  const para = (inner, o = {}) => `<w:p><w:pPr>${o.keep ? '<w:keepNext/>' : ''}${o.ind ? `<w:ind w:left="${o.ind}" w:hanging="${o.hang || 0}"/>` : ''}<w:spacing w:before="${o.before || 0}" w:after="${o.after ?? 100}" w:line="276" w:lineRule="auto"/></w:pPr>${inner}</w:p>`;
  function tableXml(rows) {
    const cols = Math.max(...rows.map(r => r.cells.length), 1);
    const w = Math.floor(9600 / cols);
    const b = '<w:tblBorders>' + ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(s => `<w:${s} w:val="single" w:sz="4" w:space="0" w:color="BBBBAA"/>`).join('') + '</w:tblBorders>';
    const body = rows.map(r => {
      if (r.phase) return `<w:tr><w:tc><w:tcPr><w:tcW w:w="9600" w:type="dxa"/><w:gridSpan w:val="${cols}"/><w:shd w:val="clear" w:color="auto" w:fill="181815"/></w:tcPr>${para(run(r.cells.join(' '), { b: 1, color: 'FFFFFF', sz: 18 }), { after: 40 })}</w:tc></w:tr>`;
      const cells = [...r.cells]; while (cells.length < cols) cells.push('');
      return `<w:tr>${cells.map(c => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${r.head ? '<w:shd w:val="clear" w:color="auto" w:fill="EFEEE5"/>' : ''}</w:tcPr>${para(run(c, { b: r.head, sz: 18 }), { after: 40 })}</w:tc>`).join('')}</w:tr>`;
    }).join('');
    return `<w:tbl><w:tblPr><w:tblW w:w="9600" w:type="dxa"/>${b}<w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="40" w:type="dxa"/><w:left w:w="80" w:type="dxa"/><w:bottom w:w="40" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${Array.from({ length: cols }, () => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${body}</w:tbl>${para('', { after: 120 })}`;
  }
  function blocksToXml(blocks) {
    return blocks.map(b => {
      switch (b.t) {
        case 'title': return para(run(b.text, { b: 1, sz: 36 }), { after: 200, keep: 1 });
        case 'h1': return para(run(b.text, { b: 1, sz: 28 }), { before: 280, after: 120, keep: 1 });
        case 'h': case 'h2': return para(run(b.text, { b: 1, sz: 24 }), { before: 200, after: 80, keep: 1 });
        case 'h3': return para(run(b.text, { b: 1, i: 1, sz: 21, color: '555544' }), { before: 120, after: 60, keep: 1 });
        case 'li': return para(run('•  ') + run(b.text), { ind: 360, hang: 240, after: 60 });
        case 'kv': return para(run(b.k + ': ', { b: 1 }) + run(b.v), { after: 60 });
        case 'note': return para(run(b.text, { i: 1, sz: 18, color: '666655' }), { after: 100 });
        case 'table': return tableXml(b.rows);
        default: return para(run(b.text));
      }
    }).join('');
  }
  async function buildDocx(blocks) {
    await loadLib('jszip');
    const zip = new window.JSZip();
    zip.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
    zip.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
    zip.file('word/document.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${blocksToXml(blocks)}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1000" w:right="1000" w:bottom="1000" w:left="1000" w:header="500" w:footer="500" w:gutter="0"/></w:sectPr></w:body></w:document>`);
    return zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }

  /* ---------- PDF ---------- */
  async function buildPdf(root, onProgress) {
    await Promise.all([loadLib('html2canvas'), loadLib('jspdf')]);
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
    const PW = 595.28, PH = 841.89, M = 28, UW = PW - 2 * M, UH = PH - 2 * M;
    let y = M, firstPage = true;
    // randare într-un iframe de 1000px, ca PDF-ul să arate ca pe desktop indiferent de ecranul telefonului
    const frame = document.createElement('iframe');
    frame.style.cssText = 'position:fixed;left:-12000px;top:0;width:1000px;height:800px;border:0;visibility:hidden';
    document.body.appendChild(frame);
    const fd = frame.contentDocument;
    const cssLinks = [...document.querySelectorAll('link[rel=stylesheet]')].map(l => `<link rel="stylesheet" href="${l.href}">`).join('');
    fd.open(); fd.write(`<!doctype html><html lang="${document.documentElement.lang || 'ro'}"><head><meta charset="utf-8"><meta name="viewport" content="width=1000">${cssLinks}<style>body{margin:0;background:#f7f6ef}.rp-fold>summary::after{display:none}.rp-fold>summary{padding:34px 40px 0}.rp-more>summary{display:none}</style></head><body></body></html>`); fd.close();
    await new Promise(r => { const t = setTimeout(r, 4000); frame.onload = () => { clearTimeout(t); r(); }; if (fd.readyState === 'complete' && fd.styleSheets.length) { clearTimeout(t); r(); } });
    const holder = fd.createElement('div'); holder.id = root.id || ''; holder.className = root.className; holder.style.width = '1000px';
    holder.innerHTML = root.innerHTML; fd.body.appendChild(holder);
    holder.querySelectorAll('details').forEach(d => { d.open = true; });
    holder.querySelectorAll('.rp-more').forEach(d => { d.open = true; });
    if (fd.fonts && fd.fonts.ready) { try { await fd.fonts.ready; } catch (_) {} }
    await new Promise(r => setTimeout(r, 400));
    root = holder;
    const blocks = [...root.children].filter(el => !el.classList.contains('no-export'));
    const SC = 1.3;
    for (let i = 0; i < blocks.length; i++) {
      if (onProgress) onProgress(i, blocks.length);
      const el = blocks[i];
      const top = el.getBoundingClientRect().top;
      // puncte sigure de tăiere (marginea de jos a rândurilor, paragrafelor, titlurilor), în px CSS față de începutul blocului
      const stops = [...el.querySelectorAll('tr,p,li,dt,h4,h5,h6,.rp-fact,.rp-idea,.rp-split-grid>div,figure,summary')].map(n => n.getBoundingClientRect().bottom - top).filter(v => v > 8).sort((x, y) => x - y);
      const canvas = await window.html2canvas(el, {
        scale: SC, backgroundColor: '#f7f6ef', logging: false, useCORS: true, windowWidth: 1000, width: el.offsetWidth,
        ignoreElements: (n) => n.classList && (n.classList.contains('no-export') || n.classList.contains('rp-tools')),
        onclone: (doc) => { doc.querySelectorAll('details').forEach(d => { d.open = true; }); }
      });
      if (!canvas.width || !canvas.height) continue;
      const ratio = UW / canvas.width, blockH = canvas.height * ratio;
      const room = UH - (y - M);
      const place = (cv, h) => { pdf.addImage(cv.toDataURL('image/jpeg', 0.82), 'JPEG', M, y, UW, h); y += h + 8; firstPage = false; };
      if (blockH <= room) { place(canvas, blockH); continue; }
      if (blockH <= UH && !firstPage && y > M) { pdf.addPage(); y = M; place(canvas, blockH); continue; }
      let sy = 0;
      while (sy < canvas.height) {
        const avail = UH - (y - M);
        if (avail < 90) { pdf.addPage(); y = M; continue; }
        const maxSh = Math.min(canvas.height - sy, Math.floor(avail / ratio));
        let sh = maxSh;
        if (sy + maxSh < canvas.height) {
          const lim = sy + maxSh, minCut = sy + maxSh * 0.35;
          let cut = 0; stops.forEach(v => { const c = Math.round(v * SC * (canvas.width / (el.getBoundingClientRect().width * SC || canvas.width))); if (c <= lim && c >= minCut) cut = Math.max(cut, c); });
          if (cut) sh = cut - sy;
        }
        const part = document.createElement('canvas'); part.width = canvas.width; part.height = sh;
        part.getContext('2d').drawImage(canvas, 0, sy, canvas.width, sh, 0, 0, canvas.width, sh);
        place(part, sh * ratio);
        sy += sh;
        if (sy < canvas.height) { pdf.addPage(); y = M; }
      }
    }
    frame.remove();
    return pdf.output('blob');
  }

  /* ---------- HTML și e-mail ---------- */
  function reportCss() {
    let css = '';
    try {
      [...document.styleSheets].forEach(sh => { try { [...sh.cssRules].forEach(r => { const t = r.cssText || ''; if (/\.rp-|\.report-/.test(t)) css += t + '\n'; }); } catch (_) { /* foaie externă */ } });
    } catch (_) { /* fără acces */ }
    return css || '.report-result{font-family:Arial,sans-serif;max-width:860px;margin:0 auto;padding:24px;color:#23231e;line-height:1.6}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:6px;text-align:left;vertical-align:top}';
  }
  function cleanClone(root) {
    const c = root.cloneNode(true);
    c.querySelectorAll('.no-export,.rp-tools,button,input,select,textarea,script,form').forEach(n => n.remove());
    c.querySelectorAll('details').forEach(d => d.setAttribute('open', ''));
    return c;
  }
  function standaloneHtml(root, title) {
    const c = cleanClone(root);
    return `<!doctype html><html lang="${document.documentElement.lang || 'ro'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>body{margin:0;background:#e9e8df;font:14px/1.6 Arial,Helvetica,sans-serif;color:#23231e}${reportCss()}body>*{width:auto!important;max-width:1280px!important;margin:16px auto!important;box-sizing:border-box;background:#f7f6ef;border:1px solid #cfcec3}.rp-sec,.rp-head{padding-left:clamp(16px,4vw,56px)!important;padding-right:clamp(16px,4vw,56px)!important}</style></head><body><article class="report-result">${c.innerHTML}</article></body></html>`;
  }
  function plainSummary(root) {
    const blocks = domToBlocks(root).slice(0, 80);
    return blocks.filter(b => ['title', 'h1', 'li', 'p', 'kv'].includes(b.t)).slice(0, 40).map(b => b.t === 'kv' ? `${b.k}: ${b.v}` : b.text).join('\n');
  }

  /* ---------- trimitere ---------- */
  async function sendViaEndpoint(endpoint, payload) {
    const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 20000);
    try {
      const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: ctl.signal });
      let data = null; try { data = await res.json(); } catch (_) { /* fără corp */ }
      return { ok: res.ok, status: res.status, data };
    } finally { clearTimeout(timer); }
  }

  return { saveFile, domToBlocks, buildDocx, buildPdf, standaloneHtml, plainSummary, sendViaEndpoint, cleanClone, esc };
})();
