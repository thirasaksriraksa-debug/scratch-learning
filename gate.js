/* รีเซ็ตข้อมูลในเครื่อง: เปิดหน้าเว็บแล้วต่อท้าย URL ด้วย ?reset=1 (เช่น index.html?reset=1) */
(function () {
  try {
    if (new URLSearchParams(location.search).get('reset') === '1') {
      ['scratchOverallPre', 'scratchPreScores', 'scratchStudent'].forEach(function (k) { localStorage.removeItem(k); });
      location.replace(location.pathname);
    }
  } catch (e) {}
})();

(function () {
  function read(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  window.postTestStatus = function () {
    var pre = read('scratchOverallPre');
    var ex = read('scratchPreScores') || {};
    var preDone = !!(pre && typeof pre.score === 'number');
    var missing = [];
    for (var i = 1; i <= 6; i++) {
      if (!(ex[i] && typeof ex[i].score === 'number')) missing.push(i);
    }
    return { preDone: preDone, exDone: 6 - missing.length, missing: missing, unlocked: preDone && missing.length === 0 };
  };
  window.postTestNeeds = function (s) {
    var out = [];
    if (!s.preDone) out.push('ทำแบบทดสอบก่อนเรียน');
    if (s.missing.length) out.push('ทำแบบฝึกหัดให้ครบ 6 เรื่อง (เหลือเรื่องที่ ' + s.missing.join(', ') + ')');
    return out;
  };
})();

/* ชื่อ-นามสกุล / เลขที่ : กรอกครั้งเดียว ดึงมาใส่ให้ทุกหน้า (index, lesson, test) */
(function () {
  var KEY = 'scratchStudent';
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function ready(f) { document.readyState !== 'loading' ? f() : document.addEventListener('DOMContentLoaded', f); }
  ready(function () {
    var nameEl = document.getElementById('name'), numEl = document.getElementById('number');
    if (!nameEl && !numEl) return;
    try { localStorage.removeItem(KEY); } catch (e) {}   // ล้างชื่อเก่าที่เคยจำไว้
    if (nameEl) nameEl.setAttribute('autocomplete', 'off');
    if (numEl) {                           // เลขที่: พิมพ์ได้เฉพาะตัวเลข ไม่มีลูกศรเพิ่ม/ลด
      numEl.type = 'text';
      numEl.setAttribute('inputmode', 'numeric');
      numEl.setAttribute('pattern', '[0-9]*');
      numEl.setAttribute('maxlength', '3');
      numEl.setAttribute('autocomplete', 'off');
      numEl.addEventListener('input', function () {
        var v = numEl.value.replace(/[^0-9]/g, '').slice(0, 3);
        if (v !== numEl.value) numEl.value = v;
      });
      numEl.addEventListener('wheel', function (e) { e.preventDefault(); }, { passive: false });
    }
    // ดึงชื่อ/เลขที่จากแบบทดสอบก่อนเรียนมาใส่ทุกหน้า (หน้าแบบทดสอบก่อนเรียนเองจะว่างไว้ให้กรอก)
    function fill() {
      var isPreTest = /test(\.html)?$/.test(location.pathname) &&
                      new URLSearchParams(location.search).get('type') !== 'post';
      var pre = null;
      if (!isPreTest) {
        try { pre = JSON.parse(localStorage.getItem('scratchOverallPre') || 'null'); } catch (e) {}
      }
      if (nameEl) nameEl.value = (pre && pre.name) ? pre.name : '';
      if (numEl) numEl.value = (pre && pre.number) ? String(pre.number).replace(/[^0-9]/g, '').slice(0, 3) : '';
    }
    fill();
    window.addEventListener('pageshow', fill);   // รวมกรณีกดย้อนกลับ
  });
})();
