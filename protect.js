// ระบบป้องกันการคัดลอกข้อความ คลิกขวา และคีย์ลัดดูโค้ด (Nursenote Screen & Source Protection)
(function () {
  const isEditable = (el) => {
    if (!el) return false;
    const tag = (el.tagName || "").toUpperCase();
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
  };

  // 1. ป้องกันการลากคลุมข้อความ (ยกเว้นช่องกรอกข้อมูล)
  const style = document.createElement("style");
  style.textContent = `
    html, body, body *:not(input):not(textarea):not(select):not(option):not([contenteditable="true"]) {
      -webkit-user-select: none !important;
      -moz-user-select: none !important;
      -ms-user-select: none !important;
      user-select: none !important;
      -webkit-touch-callout: none !important;
    }
    input, textarea, select, [contenteditable="true"] {
      -webkit-user-select: text !important;
      user-select: text !important;
    }
    @media print {
      body { display: none !important; }
    }
  `;
  (document.head || document.documentElement).appendChild(style);

  let lastToastAt = 0;
  function notifyProtected() {
    const now = Date.now();
    if (now - lastToastAt < 1800) return;
    lastToastAt = now;
    if (window.Swal && typeof window.Swal.fire === "function") {
      window.Swal.fire({
        toast: true,
        position: "top-end",
        icon: "info",
        title: "🔒 สงวนสิทธิ์ระบบ Nursenote",
        text: "ไม่อนุญาตให้คัดลอกหรือเข้าถึงโค้ดหน้าจอ",
        showConfirmButton: false,
        timer: 1800
      });
    }
  }

  // 2. ปิดคลิกขวา
  document.addEventListener("contextmenu", function (e) {
    if (!isEditable(e.target)) {
      e.preventDefault();
      notifyProtected();
    }
  }, true);

  // 3. ปิดการคัดลอก ตัด และลากวาง (ยกเว้นช่องกรอกข้อมูล)
  ["copy", "cut", "dragstart", "selectstart"].forEach(function (evtName) {
    document.addEventListener(evtName, function (e) {
      if (!isEditable(e.target)) {
        e.preventDefault();
      }
    }, true);
  });

  // 4. ปิดคีย์ลัด DevTools, View Source, Save, Print และ Copy นอกช่องกรอกข้อมูล
  document.addEventListener("keydown", function (e) {
    const key = (e.key || "").toUpperCase();
    const ctrlOrMeta = e.ctrlKey || e.metaKey;

    if (e.key === "F12") {
      e.preventDefault();
      notifyProtected();
      return false;
    }
    if (ctrlOrMeta && e.shiftKey && (key === "I" || key === "J" || key === "C" || key === "K")) {
      e.preventDefault();
      notifyProtected();
      return false;
    }
    if (e.metaKey && e.altKey && (key === "I" || key === "J" || key === "C" || key === "U")) {
      e.preventDefault();
      notifyProtected();
      return false;
    }
    if (ctrlOrMeta && (key === "U" || key === "S" || key === "P")) {
      e.preventDefault();
      notifyProtected();
      return false;
    }
    if (ctrlOrMeta && (key === "C" || key === "X" || key === "A") && !isEditable(e.target)) {
      e.preventDefault();
      return false;
    }
  }, true);
})();
