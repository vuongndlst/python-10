"use strict";
const T = window.TUT, KEY = "lsts:py10:bai11:tut1-may-bay:v1";
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const PAGES = [{kind: "chuan-bi", ...T.chuan_bi}, ...T.buoc.map(b => ({kind: "buoc", ...b})), {kind: "thu-thach", ...T.thu_thach}];
let st = {trang: 0, os: "win", xong: {}, tick: {}, tl: {}};
try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && typeof s === "object") st = {...st, ...s}; } catch {}
for (const k of ["xong", "tick", "tl"]) if (!st[k] || typeof st[k] !== "object") st[k] = {};
if (!(st.trang >= 0 && st.trang < PAGES.length)) st.trang = 0;
// Giáo viên: trên trang khoá Python 10 nhập tên "ndv" (lớp nào cũng được) thì thấy sẵn đáp án.
const GV = (() => { try {
  const ns = "lsts-local:v1:python-10:", id = JSON.parse(localStorage.getItem(ns + "last-profile") || "null");
  const p = (JSON.parse(localStorage.getItem(ns + "profiles") || "[]") || []).find(x => x.id === id);
  return !!p && String(p.display_name).normalize("NFC").trim().toLowerCase() === "ndv";
} catch { return false; } })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
let toastT;
const toast = m => { $("#toast").textContent = m; clearTimeout(toastT); toastT = setTimeout(() => $("#toast").textContent = "", 2600); };

function hl(code) {
  return esc(code).replace(/(#[^\n]*|&quot;.*?&quot;|\b(?:import|while|for|in|if|elif|else|or|and|not|True|False)\b|\b\d+\b)/g,
    s => `<span class="${s.startsWith("#") ? "token-comment" : s.startsWith("&") ? "token-string" : /^\d/.test(s) ? "token-number" : "token-keyword"}">${s}</span>`);
}
const codeBlock = (code, cap, moi) => `<div class="code-block${moi ? " new-code" : ""}">${cap ? `<div class="code-caption"><span>${esc(cap)}</span></div>` : ""}<pre class="code-lines">${hl(code.replace(/\n$/, "")).split("\n").map(l => `<span class="code-line">${l || " "}</span>`).join("")}</pre></div>`;
const cmd = text => `<div class="command"><pre>${esc(text)}</pre><button class="copy" data-copy="${esc(text)}">Sao chép</button></div>`;
const sec = (title, html) => `<section class="section"><h2>${title}</h2>${html}</section>`;
const loi = ds => `<div class="err">${ds.map(([a, b]) => `<div><b>${esc(a)}</b>${esc(b)}</div>`).join("")}</div>`;
function checklist(id, items) {
  return `<div class="checklist">${items.map((t, i) => `<label class="check-item"><input type="checkbox" data-tick="${id}:${i}" ${st.tick[id + ":" + i] ? "checked" : ""}><span>${esc(t)}</span></label>`).join("")}</div>`;
}

function renderRail() {
  $("#steps").innerHTML = PAGES.map((p, i) => `<button class="step-link${st.xong[p.id] ? " completed" : ""}" data-go="${i}" ${i === st.trang ? 'aria-current="step"' : ""}><span class="step-number">${st.xong[p.id] ? "✓" : p.kind === "buoc" ? p.n : p.kind === "chuan-bi" ? "0" : "★"}</span><span>${esc(p.short)}</span></button>`).join("");
  const n = PAGES.filter(p => st.xong[p.id]).length;
  $("#tien-do").value = n; $("#tien-do-chu").textContent = `${n} / ${PAGES.length} bước`;
}

function render() {
  const p = PAGES[st.trang];
  $("#nhan").textContent = p.kind === "buoc" ? `Bước ${p.n} / 6` : p.kind === "chuan-bi" ? "Chuẩn bị" : "Thử thách";
  $("#thoi-gian").textContent = p.time;
  $("#lesson-title").textContent = p.title;
  $("#muc-tieu").textContent = "Mục tiêu: " + p.muc_tieu;
  let g = "", r = "";
  if (p.kind === "chuan-bi") {
    g += sec("Làm lần lượt", `<div class="os-toggle" role="group" aria-label="Hệ điều hành"><button data-os="win" aria-pressed="${st.os === "win"}">Windows</button><button data-os="mac" aria-pressed="${st.os === "mac"}">macOS</button></div>` +
      p.viec.map((v, i) => `<div class="install-step"><h3><span class="mini-index">${i + 1}</span>${esc(v.ten)}</h3><p>${esc(v.lam)}</p>` +
        (v.lenh_win ? cmd(st.os === "win" ? v.lenh_win : v.lenh_mac) : "") + (v.file ? codeBlock(v.file, "requirements.txt") : "") +
        (v.ket_qua ? `<div class="small">Kết quả trên máy thầy:</div><div class="expected">${esc(v.ket_qua)}</div>` : "") +
        `<p class="see">Thấy: ${esc(v.thay)}</p></div>`).join(""));
    g += sec("Cách chạy game", `<div class="run-instruction">${esc(p.cach_chay)}</div>`);
    g += sec("Lỗi thường gặp", loi(p.loi));
    g += sec("Tự kiểm tra", checklist(p.id, ["Thư mục có .venv, requirements.txt, main.py.", "Lệnh kiểm tra in ra 2.5.8.", "Góc dưới bên phải VS Code có chữ .venv."]));
    r = `<div class="preview-head"><h2>Thư mục cần có</h2></div><div class="expected">phi_doi_bau_troi/\n├─ .venv/\n├─ main.py\n└─ requirements.txt</div><p class="small">Mở đúng thư mục phi_doi_bau_troi trong VS Code, không mở riêng file main.py.</p>`;
  } else if (p.kind === "buoc") {
    if (p.video) g += `<section class="section video-main"><h2>▶ Xem video trước${p.video_phut ? ` <span class="video-len">${esc(p.video_phut)}</span>` : ""}</h2>` +
      `<video controls preload="metadata" src="${p.video}"></video>` +
      `<p class="small">Thầy vừa gõ vừa giảng từng dòng: dòng đó làm gì, vì sao cần. Xem một đoạn, bấm dừng, gõ theo vào main.py, rồi xem tiếp. Phần chữ bên dưới để đọc lại khi cần.</p></section>`;
    g += sec("Gõ thêm code", p.them.map(t => `<div class="patch"><p class="patch-label">${esc(t.cho)}</p>${codeBlock(t.code, "main.py · phần gõ thêm", true)}</div>`).join("") +
      `<p class="small">Gõ từng dòng, đừng dán. Gõ xong nhấn Ctrl+S.</p>`);
    const q = p.du_doan, a = st.tl[p.id];
    g += sec("Đoán trước khi chạy", `<fieldset class="question"><legend>${esc(q.cau)}</legend>${q.chon.map((c, i) => `<label class="option${GV && i === q.dap_an ? " dap-an" : ""}"><input type="radio" name="dd" value="${i}" ${a === i ? "checked" : ""}><span>${esc(c)}</span></label>`).join("")}<p class="quiz-feedback" id="fb"></p>${GV ? `<p class="quiz-feedback correct">Đáp án: ${esc(q.chon[q.dap_an])}. ${esc(q.giai)}</p>` : ""}</fieldset>`);
    g += sec("Chạy và so sánh", `<div class="run-instruction">Lưu (Ctrl+S) rồi bấm ▶. So cửa sổ game với ảnh bên cạnh.</div>`);
    g += sec("Từng dòng làm gì", `<dl class="explanation">${p.giai_thich.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>`);
    g += sec("Thử thêm", `<p>${esc(p.thu)}</p>`);
    g += sec("Lỗi thường gặp", loi(p.loi));
    g += sec("Tự kiểm tra", checklist(p.id, p.kiem_tra));
    g += sec("Đối chiếu cả file", `<details${GV ? " open" : ""}><summary>Xem main.py sau bước ${p.n}</summary>${codeBlock(p.code, "main.py · sau bước " + p.n)}</details>` +
      (p.bat_dau ? `<p class="small">Bị kẹt ở bước trước? Tải gói điểm bắt đầu, mở ${esc(p.bat_dau)}, chép toàn bộ vào main.py rồi làm bước này.</p>` : ""));
    r = `<div class="preview-head"><h2>Kết quả cần thấy</h2><span class="file-label">480 × 640</span></div>` +
      `<div class="game-frame"><div class="window-bar"><span>● ● ●</span><span>Phi doi bau troi</span></div>` +
      (p.anh ? `<img src="${p.anh}" alt="Cửa sổ game sau bước ${p.n}">` : `<div class="empty-shot">Cửa sổ chớp lên rồi tắt. Chưa có gì để chụp ở bước này.</div>`) + `</div>` +
      `<p class="small">Ảnh chụp từ game chạy thật.</p>`;
  } else {
    g += sec("Chọn ít nhất một nâng cấp", `<div class="challenge-options">${p.viec.map((v, i) => `<div class="challenge-choice"><h3>Nâng cấp ${i + 1}</h3><p>${esc(v)}</p></div>`).join("")}</div>`);
    g += sec("Gợi ý", `<div class="hint-box"><p>${esc(p.goi_y)}</p></div>`);
    g += sec("Tự kiểm tra", checklist(p.id, p.kiem_tra));
    r = `<div class="preview-head"><h2>Game sau Tutorial 1</h2></div><div class="game-frame"><div class="window-bar"><span>● ● ●</span><span>Phi doi bau troi</span></div><img src="assets/buoc-6.png" alt="Máy bay và bầu trời sao"></div><p class="small">Tutorial 2: bắn đạn, máy bay địch, va chạm, điểm, 3 mạng.</p>`;
  }
  $("#guide").innerHTML = g; $("#ket-qua").innerHTML = r;
  $("#truoc").disabled = st.trang === 0;
  $("#sau").textContent = st.trang === PAGES.length - 1 ? "Hoàn thành" : "Bước sau →";
  $("#vi-tri").textContent = `${st.trang + 1} / ${PAGES.length}`;
  if (p.kind === "buoc" && st.tl[p.id] !== undefined) feedback(p);
  renderRail();
}

function feedback(p) {
  const a = st.tl[p.id], q = p.du_doan, fb = $("#fb");
  if (!fb || a === undefined) return;
  fb.className = "quiz-feedback " + (a === q.dap_an ? "correct" : "incorrect");
  fb.textContent = (a === q.dap_an ? "Đúng. " : "Chưa đúng. Chạy thử để thấy. ") + q.giai;
}

function checkDone() {
  const p = PAGES[st.trang];
  const items = p.kind === "chuan-bi" ? 3 : p.kiem_tra.length;
  let ok = [...Array(items).keys()].every(i => st.tick[p.id + ":" + i]);
  if (p.kind === "buoc") ok = ok && st.tl[p.id] !== undefined;
  if (ok && !st.xong[p.id]) { st.xong[p.id] = true; toast("Xong " + p.short + "!"); }
  if (!ok) delete st.xong[p.id];
  save(); renderRail();
}

const go = i => { st.trang = Math.max(0, Math.min(PAGES.length - 1, i)); save(); render(); $("#lesson-title").focus(); window.scrollTo(0, 0); };
document.addEventListener("click", e => {
  const b = e.target.closest("[data-go],[data-os],[data-copy]");
  if (!b) return;
  if (b.dataset.go) go(+b.dataset.go);
  else if (b.dataset.os) { st.os = b.dataset.os; save(); render(); }
  else navigator.clipboard?.writeText(b.dataset.copy).then(() => toast("Đã sao chép lệnh"), () => toast("Chọn lệnh rồi nhấn Ctrl+C"));
});
document.addEventListener("change", e => {
  const t = e.target, p = PAGES[st.trang];
  if (t.dataset.tick) { st.tick[t.dataset.tick] = t.checked; checkDone(); }
  if (t.name === "dd") { st.tl[p.id] = +t.value; feedback(p); checkDone(); }
});
$("#truoc").onclick = () => go(st.trang - 1);
$("#sau").onclick = () => st.trang === PAGES.length - 1 ? toast(PAGES.every(p => st.xong[p.id]) ? "Con đã xong Tutorial 1!" : "Còn bước chưa tick xong ở cột trái.") : go(st.trang + 1);
$("#goi").href = T.goi;
if (GV) $(".brand").insertAdjacentHTML("afterend", '<span class="teacher-badge">Chế độ giáo viên · hiện đáp án</span>');
$("#nguon").innerHTML = T.nguon.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("");
render();
