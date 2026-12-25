/* Quality Hub 1.9.51 — docx writer, camera findings PDF, file save */
(function () {
  var W = window;

  function enc(s) { return new TextEncoder().encode(s); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  var CRC = null;
  function crc32(buf) {
    if (!CRC) {
      CRC = new Uint32Array(256);
      for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC[n] = c >>> 0; }
    }
    var crc = 0xFFFFFFFF;
    for (var i = 0; i < buf.length; i++) crc = (crc >>> 8) ^ CRC[(crc ^ buf[i]) & 0xFF];
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }
  function zipStore(files) {
    var parts = [], central = [], offset = 0, d = new Date();
    var dt = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    var tm = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    files.forEach(function (f) {
      var name = enc(f.name), data = typeof f.data === 'string' ? enc(f.data) : f.data, crc = crc32(data);
      var lh = new Uint8Array(30 + name.length), v = new DataView(lh.buffer);
      v.setUint32(0, 0x04034b50, true); v.setUint16(4, 20, true); v.setUint16(6, 0, true); v.setUint16(8, 0, true);
      v.setUint16(10, tm, true); v.setUint16(12, dt, true); v.setUint32(14, crc, true);
      v.setUint32(18, data.length, true); v.setUint32(22, data.length, true);
      v.setUint16(26, name.length, true); v.setUint16(28, 0, true);
      lh.set(name, 30);
      parts.push(lh, data);
      var cd = new Uint8Array(46 + name.length), c2 = new DataView(cd.buffer);
      c2.setUint32(0, 0x02014b50, true); c2.setUint16(4, 20, true); c2.setUint16(6, 20, true); c2.setUint16(8, 0, true);
      c2.setUint16(10, 0, true); c2.setUint16(12, tm, true); c2.setUint16(14, dt, true); c2.setUint32(16, crc, true);
      c2.setUint32(20, data.length, true); c2.setUint32(24, data.length, true);
      c2.setUint16(28, name.length, true); c2.setUint16(30, 0, true); c2.setUint16(32, 0, true);
      c2.setUint16(34, 0, true); c2.setUint16(36, 0, true); c2.setUint32(38, 0, true); c2.setUint32(42, offset, true);
      cd.set(name, 46);
      central.push(cd);
      offset += lh.length + data.length;
    });
    var cdSize = central.reduce(function (a, b) { return a + b.length; }, 0);
    var end = new Uint8Array(22), e = new DataView(end.buffer);
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true);
    e.setUint32(12, cdSize, true); e.setUint32(16, offset, true);
    var all = parts.concat(central, [end]), total = all.reduce(function (a, b) { return a + b.length; }, 0);
    var out = new Uint8Array(total), o = 0;
    all.forEach(function (b) { out.set(b, o); o += b.length; });
    return out;
  }

  function p(text, opt) {
    opt = opt || {};
    var sz = opt.sz || 22, pr = '';
    if (opt.b) pr += '<w:b/>';
    if (opt.col) pr += '<w:color w:val="' + opt.col + '"/>';
    return '<w:p><w:pPr><w:bidi/><w:spacing w:after="' + (opt.after == null ? 120 : opt.after) + '" w:line="276" w:lineRule="auto"/>' +
      (opt.align ? '<w:jc w:val="' + opt.align + '"/>' : '') + '</w:pPr>' +
      '<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>' + pr + '<w:rtl/><w:sz w:val="' + sz + '"/><w:szCs w:val="' + sz + '"/></w:rPr>' +
      '<w:t xml:space="preserve">' + esc(text) + '</w:t></w:r></w:p>';
  }
  function table(cols, rows, opt) {
    opt = opt || {};
    var w = Math.floor(9300 / Math.max(cols.length, 1)), out = '';
    out += '<w:tbl><w:tblPr><w:bidiVisual/><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>' +
      ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(function (s) {
        return '<w:' + s + ' w:val="single" w:sz="4" w:space="0" w:color="A6B1C2"/>';
      }).join('') + '</w:tblBorders></w:tblPr><w:tblGrid>';
    cols.forEach(function () { out += '<w:gridCol w:w="' + w + '"/>'; });
    out += '</w:tblGrid>';
    function row(cells, head) {
      var r = '<w:tr>' + (head ? '<w:trPr><w:tblHeader/></w:trPr>' : '');
      cells.forEach(function (c) {
        r += '<w:tc><w:tcPr><w:tcW w:w="' + w + '" w:type="dxa"/>' + (head ? '<w:shd w:val="clear" w:fill="EEF2F7"/>' : '') + '</w:tcPr>' +
          p(String(c == null ? '' : c), { sz: head ? 17 : 17, b: head, col: head ? '24517D' : null, after: 0 }) + '</w:tc>';
      });
      return r + '</w:tr>';
    }
    out += row(cols, true);
    (rows || []).forEach(function (r) { out += row(r, false); });
    return out + '</w:tbl>' + p('', { sz: 8, after: 60 });
  }

  function blocksXml(blocks) {
    return blocks.map(function (b) {
      var s = '';
      if (b.h) s += p(b.h, { sz: 24, b: true, col: '24517D', after: 60 });
      if (b.p) s += p(b.p, { sz: 21 });
      if (b.ol) s += b.ol.map(function (x, i) { return p((i + 1) + '. ' + x, { sz: 21, after: 60 }); }).join('');
      if (b.ul) s += b.ul.map(function (x) { return p('• ' + x, { sz: 21, after: 60 }); }).join('');
      if (b.fields) s += b.fields.map(function (f) { return p(f[0] + ': ' + (f[1] || '________________'), { sz: 21, after: 60 }); }).join('');
      if (b.table) s += table(b.table.cols, b.table.rows);
      return s;
    }).join('');
  }

  function buildDocx(doc, company) {
    var meta = (company ? 'الشركة: ' + company + '   ·   ' : '') + 'كود المستند: ' + doc.code + '   ·   إصدار: 01   ·   التاريخ: ' + new Date().toLocaleDateString('ar-EG');
    var body =
      p(doc.title, { sz: 34, b: true, col: '1B2430', after: 40, align: 'right' }) +
      p(meta, { sz: 18, col: '5C6A80', after: 160 }) +
      blocksXml(doc.blocks) +
      p('إعداد: مدير الجودة          اعتماد: المدير العام', { sz: 18, col: '5C6A80', after: 0 });
    var xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + body +
      '<w:sectPr><w:bidi/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr>' +
      '</w:body></w:document>';
    var ct = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
      '</Types>';
    var rels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
      '</Relationships>';
    return zipStore([
      { name: '[Content_Types].xml', data: ct },
      { name: '_rels/.rels', data: rels },
      { name: 'word/document.xml', data: xml }
    ]);
  }

  function b64(bytes) {
    var s = '';
    for (var i = 0; i < bytes.length; i += 24576) s += btoa(String.fromCharCode.apply(null, bytes.subarray(i, i + 24576)));
    return s;
  }

  function saveBytes(bytes, name) {
    var data = b64(bytes), res = '';
    try { if (W.AndroidBridge && W.AndroidBridge.savePdf) res = String(W.AndroidBridge.savePdf(data, name) || ''); } catch (e) { res = 'error:' + e; }
    if (!res || /^error/i.test(res)) {
      try { if (W.AndroidBridge && W.AndroidBridge.saveImage) res = String(W.AndroidBridge.saveImage(data, name) || ''); } catch (e) { }
    }
    if (!res || /^error/i.test(res)) {
      try {
        var blob = new Blob([bytes], { type: 'application/octet-stream' });
        var url = URL.createObjectURL(blob), a = document.createElement('a');
        a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
        res = 'download';
      } catch (e) { res = 'error'; }
    }
    return res;
  }

  /* ---------- camera findings PDF (canvas pages, same approach as the compliance report) ---------- */
  function camPdf(f, docType, company) {
    var Wd = 1190, H = 1684, M = 80, pages = [], cv, c, y;
    var sevAr = { hi: 'عالية', md: 'متوسطة', lo: 'منخفضة' };
    function np() {
      cv = document.createElement('canvas'); cv.width = Wd; cv.height = H;
      c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, Wd, H);
      c.fillStyle = '#0f1e3d'; c.fillRect(0, 0, Wd, 110);
      c.fillStyle = '#d4a73a'; c.fillRect(0, 106, Wd, 6);
      c.direction = 'rtl'; c.textAlign = 'right'; c.fillStyle = '#f3d98b';
      c.font = 'bold 40px sans-serif'; c.fillText('تقرير فحص بالكاميرا — Quality Hub', Wd - M, 70);
      c.font = '26px sans-serif'; c.fillStyle = '#ffffff';
      c.fillText(new Date().toLocaleDateString('ar-EG'), M, 70);
      pages.push(cv); y = 170;
    }
    function line(txt, size, col, bold, gap) {
      c.direction = 'rtl'; c.textAlign = 'right';
      c.font = (bold ? 'bold ' : '') + size + 'px sans-serif'; c.fillStyle = col || '#26324a';
      var words = String(txt).split(' '), cur = '', lines = [];
      var maxW = Wd - M * 2;
      words.forEach(function (w) {
        var tst = cur ? cur + ' ' + w : w;
        if (c.measureText(tst).width > maxW && cur) { lines.push(cur); cur = w; } else cur = tst;
      });
      if (cur) lines.push(cur);
      lines.forEach(function (l) {
        if (y > H - 120) np();
        c.fillText(l, Wd - M, y); y += size + 12;
      });
      y += (gap == null ? 10 : gap);
    }
    np();
    line('نوع المستند المصوَّر: ' + (docType || '—'), 26, '#555', true, 4);
    if (company) line('الشركة: ' + company, 24, '#555', false, 4);
    line('ملخص الفحص', 32, '#0f1e3d', true, 6);
    line(f.summary || '—', 26, '#333', false, 14);
    line('الملاحظات (' + f.items.length + ')', 32, '#0f1e3d', true, 8);
    f.items.forEach(function (it, i) {
      line((i + 1) + ') بند ' + (it.clause || '—') + ' — ' + it.problem, 26, '#0f1e3d', true, 2);
      line('ليه مخالفة: ' + it.why, 23, '#444', false, 2);
      line('درجة الخطورة: ' + (sevAr[it.sev] || 'متوسطة'), 23, it.sev === 'hi' ? '#c33a3a' : '#a86408', true, 16);
    });
    if (y > H - 160) np();
    line('الفحص مساعدة سريعة بالذكاء الاصطناعي، مش بديل عن مراجعة المدقق. راجع كل ملاحظة قبل ما تعتمدها.', 20, '#888', false, 0);
    var parts = [], offs = [], len = 0;
    function add(x) { var b = typeof x === 'string' ? enc(x) : x; parts.push(b); len += b.length; }
    function obj(i, body) { offs[i] = len; add(i + ' 0 obj\n'); add(body); add('\nendobj\n'); }
    add('%PDF-1.4\n');
    var n = pages.length;
    obj(1, '<</Type/Catalog/Pages 2 0 R>>');
    obj(2, '<</Type/Pages/Count ' + n + '/Kids[' + pages.map(function (x, i) { return (3 + i * 3) + ' 0 R'; }).join(' ') + ']>>');
    pages.forEach(function (pg, i) {
      var b = 3 + i * 3, u = atob(pg.toDataURL('image/jpeg', .86).split(',')[1]), img = Uint8Array.from(u, function (ch) { return ch.charCodeAt(0); });
      obj(b, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I ' + (b + 2) + ' 0 R>>>>/Contents ' + (b + 1) + ' 0 R>>');
      var cs = 'q 595 0 0 842 0 0 cm /I Do Q';
      obj(b + 1, '<</Length ' + cs.length + '>>\nstream\n' + cs + '\nendstream');
      offs[b + 2] = len;
      add((b + 2) + ' 0 obj\n<</Type/XObject/Subtype/Image/Width ' + Wd + '/Height ' + H + '/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ' + img.length + '>>\nstream\n');
      add(img); add('\nendstream\nendobj\n');
    });
    var total = 3 + n * 3, xr = len;
    add('xref\n0 ' + total + '\n0000000000 65535 f \n');
    for (var i = 1; i < total; i++) add(String(offs[i]).padStart(10, '0') + ' 00000 n \n');
    add('trailer\n<</Size ' + total + '/Root 1 0 R>>\nstartxref\n' + xr + '\n%%EOF');
    var out = new Uint8Array(len), o = 0;
    parts.forEach(function (b) { out.set(b, o); o += b.length; });
    return out;
  }

  W.QHDocx = { build: buildDocx, save: saveBytes, camPdf: camPdf, b64: b64 };
})();
