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
    var s = load();
    if (!s.name && !s.number) {           // ยังไม่เคยกรอก: ลองดึงจากแบบทดสอบก่อนเรียน
      try {
        var pre = JSON.parse(localStorage.getItem('scratchOverallPre') || 'null');
        if (pre) s = { name: pre.name || '', number: pre.number || '' };
      } catch (e) {}
    }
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
    if (nameEl && s.name) nameEl.value = s.name;
    if (numEl && s.number) numEl.value = String(s.number).replace(/[^0-9]/g, '').slice(0, 3);
    function store() {
      save({ name: nameEl ? nameEl.value.trim() : '', number: numEl ? numEl.value.trim() : '' });
    }
    if (nameEl) nameEl.addEventListener('input', store);
    if (numEl) numEl.addEventListener('input', store);
    store();
  });
})();
