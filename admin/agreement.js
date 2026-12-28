// =====================================================================
// 創作者授權合約：簽署（創作者）與管理（管理員）
// =====================================================================
function mdToHtml(md) {
  const inline = t => esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`(.+?)`/g, "<code>$1</code>");
  const out = []; let list = null;
  const close = () => { if (list) { out.push(`</${list}>`); list = null; } };
  String(md || "").split("\n").forEach(line => {
    const l = line.replace(/\s+$/, "");
    if (/^#{1,3} /.test(l)) { close(); const n = l.match(/^#+/)[0].length; out.push(`<h${n + 1}>${inline(l.replace(/^#+ /, ""))}</h${n + 1}>`); }
    else if (/^\s*[-*] /.test(l)) { if (list !== "ul") { close(); out.push("<ul>"); list = "ul"; } out.push(`<li>${inline(l.replace(/^\s*[-*] /, ""))}</li>`); }
    else if (/^\d+\. /.test(l)) { if (list !== "ol") { close(); out.push("<ol>"); list = "ol"; } out.push(`<li>${inline(l.replace(/^\d+\. /, ""))}</li>`); }
    else if (/^> /.test(l)) { close(); out.push(`<blockquote>${inline(l.slice(2))}</blockquote>`); }
    else if (/^---+$/.test(l)) { close(); out.push("<hr>"); }
    else if (l.trim()) { close(); out.push(`<p>${inline(l)}</p>`); }
    else close();
  });
  close();
  return out.join("");
}
async function sha256Hex(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}
function printAgreement(ag, sig) {
  const w = window.open("", "_blank");
  if (!w) return toast("瀏覽器擋住了新視窗，請允許後再試");
  w.document.write(`<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><title>${esc(ag.title)} ${esc(ag.version)}</title>
    <style>body{font:15px/1.8 'Noto Sans TC',sans-serif;color:#191919;max-width:760px;margin:40px auto;padding:0 20px}h2{font-size:22px}h3{font-size:16px;margin-top:22px}.sig{margin-top:36px;border:1.5px solid #191919;padding:16px 20px;border-radius:8px}.sig div{margin:4px 0}code{font-size:12px;word-break:break-all}@media print{body{margin:0}}</style></head><body>
    ${mdToHtml(ag.body)}
    ${sig ? `<div class="sig"><b>電子簽署紀錄</b><div>合約版本：${esc(sig.version)}</div><div>簽署人（真實姓名）：${esc(sig.legal_name)}</div><div>顯示名稱：${esc(sig.display_name || "")}</div><div>登入 Email：${esc(sig.email)}</div><div>簽署時間：${esc(new Date(sig.agreed_at).toLocaleString("zh-TW", { timeZone: "Asia/Taipei" }))}（台北時間）</div><div>合約內容雜湊值（SHA-256）：<code>${esc(sig.body_sha256)}</code></div>${safeSigPng(sig.signature_png) ? `<div style="margin-top:10px;">手寫簽名：<br><img src="${safeSigPng(sig.signature_png)}" alt="手寫簽名" style="max-width:300px; max-height:130px; border-bottom:1.5px solid #191919; margin-top:4px;"></div>${sig.signature_sha256 ? `<div>簽名圖雜湊值（SHA-256）：<code>${esc(sig.signature_sha256)}</code></div>` : ""}` : ""}</div>` : ""}
    <script>setTimeout(()=>print(),400)<\/script></body></html>`);
  w.document.close();
}
// 手寫簽名板：手指、觸控筆、滑鼠都可以；輸出時裁掉空白、縮成寬 600 以內的透明 PNG
function setupSigPad(canvas, wrap) {
  const g = canvas.getContext("2d");
  let dpr = 1, strokes = [], cur = null, ink = 0;
  const size = () => {
    dpr = Math.max(1, window.devicePixelRatio || 1);
    const r = canvas.getBoundingClientRect();
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
    redraw();
  };
  const pt = e => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * dpr, y: (e.clientY - r.top) * dpr, p: e.pressure || 0.5 }; };
  const drawStroke = st => {
    g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#191919";
    for (let i = 1; i < st.length; i++) {
      const a = st[i - 1], b = st[i];
      g.lineWidth = (1.8 + (b.p || 0.5) * 2.2) * dpr;
      g.beginPath(); g.moveTo(a.x, a.y);
      const m = i < st.length - 1 ? { x: (b.x + st[i + 1].x) / 2, y: (b.y + st[i + 1].y) / 2 } : b;
      g.quadraticCurveTo(b.x, b.y, m.x, m.y); g.stroke();
    }
    if (st.length === 1) { g.fillStyle = "#191919"; g.beginPath(); g.arc(st[0].x, st[0].y, 1.8 * dpr, 0, Math.PI * 2); g.fill(); }
  };
  function redraw() { g.clearRect(0, 0, canvas.width, canvas.height); strokes.forEach(drawStroke); }
  canvas.addEventListener("pointerdown", e => { e.preventDefault(); canvas.setPointerCapture(e.pointerId); cur = [pt(e)]; strokes.push(cur); wrap.classList.add("signed"); redraw(); });
  canvas.addEventListener("pointermove", e => {
    if (!cur) return; e.preventDefault();
    const q = pt(e), l = cur[cur.length - 1];
    if (Math.hypot(q.x - l.x, q.y - l.y) < 1.5 * dpr) return;
    ink += Math.hypot(q.x - l.x, q.y - l.y) / dpr; cur.push(q); redraw();
  });
  const end = () => { cur = null; };
  canvas.addEventListener("pointerup", end); canvas.addEventListener("pointercancel", end); canvas.addEventListener("pointerleave", end);
  size();
  let rt; window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (!strokes.length) size(); }, 150); });
  return {
    // 太短（例如只點一下）不算簽名
    isEmpty: () => ink < 40,
    clear: () => { strokes = []; ink = 0; wrap.classList.remove("signed"); redraw(); },
    toPng: () => {
      const all = strokes.flat(); if (!all.length) return "";
      const pad = 12 * dpr;
      const x0 = Math.max(0, Math.min(...all.map(p => p.x)) - pad), y0 = Math.max(0, Math.min(...all.map(p => p.y)) - pad);
      const x1 = Math.min(canvas.width, Math.max(...all.map(p => p.x)) + pad), y1 = Math.min(canvas.height, Math.max(...all.map(p => p.y)) + pad);
      const k = Math.min(1, 600 / (x1 - x0)), out = document.createElement("canvas");
      out.width = Math.max(1, Math.round((x1 - x0) * k)); out.height = Math.max(1, Math.round((y1 - y0) * k));
      out.getContext("2d").drawImage(canvas, x0, y0, x1 - x0, y1 - y0, 0, 0, out.width, out.height);
      return out.toDataURL("image/png");
    },
  };
}
const safeSigPng = u => /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(String(u || "")) ? u : "";
// 創作者第一次進來（或合約改版）：先簽署才能上傳
async function renderSignAgreement() {
  const { data: ag, error } = await T(sb.from("creator_agreements").select("*").eq("version", me.agreement).maybeSingle());
  if (error || !ag) return renderMessage("讀不到合約", "請稍後再試，或聯絡 Tabigram 管理員。");
    $("app").innerHTML = `<h1>上傳作品前，請先簽署授權合約</h1>
    <p class="lead">這份合約說明你的作品怎麼在 Tabigram 使用：<b>著作權還是你的</b>、非專屬授權、可以隨時要求下架。請完整讀過再簽署。${me.signedBefore ? "<br>合約有更新，需要重新簽署新版本。" : ""}</p>
    <section class="card agreement" style="max-height:60vh; overflow:auto; line-height:1.85;">${mdToHtml(ag.body)}</section>
    <section class="card section"><div class="fields">
      <div class="field"><label for="sgLegal">真實姓名（簽署用，不會公開）</label><input id="sgLegal" maxlength="60" autocomplete="name"></div>
      <div class="field"><label for="sgDisplay">顯示名稱（作品上標示的名字）</label><input id="sgDisplay" maxlength="40" value="${esc((me.creator && me.creator.display_name) || "")}"></div>
      <div class="field full"><label>登入 Email</label><input value="${esc(me.email)}" readonly></div>
      <div class="field full"><label>手寫簽名</label>
        <div class="sigpad-wrap" id="sgWrap"><canvas class="sigpad" id="sgPad" role="img" aria-label="手寫簽名區：用手指、觸控筆或滑鼠簽名"></canvas><span class="sigpad-x" aria-hidden="true">×</span><span class="sigpad-hint">請用手指、觸控筆或滑鼠在這裡簽名</span></div>
        <div style="display:flex; gap:10px; align-items:center; margin-top:8px; flex-wrap:wrap;"><button class="btn soft sm" type="button" id="sgClear">重寫</button><span class="hint">簽名會和簽署紀錄一起保存，不會公開。</span></div>
      </div>
    </div>
    <label class="check"><input type="checkbox" id="sgRead"><span><b>我已經完整讀過，並同意這份合約（版本 ${esc(ag.version)}）</b></span></label>
    <label class="check"><input type="checkbox" id="sgOwn"><span><b>我上傳的作品是自己創作的，或已經取得授權</b></span></label>
    <label class="check"><input type="checkbox" id="sgAge"><span><b>我已滿 18 歲</b>（未滿 18 歲請先取得法定代理人同意）</span></label>
    <div style="display:flex; gap:8px; margin-top:14px; flex-wrap:wrap;"><button class="btn go" type="button" id="sgBtn">簽署</button><button class="btn soft" type="button" id="sgPrint">先列印／存成 PDF 看看</button></div></section>`;
  $("sgPrint").addEventListener("click", () => printAgreement(ag, null));
  const pad = setupSigPad($("sgPad"), $("sgWrap"));
  $("sgClear").addEventListener("click", () => pad.clear());
  $("sgBtn").addEventListener("click", async () => {
    const legal = $("sgLegal").value.trim();
    if (legal.length < 2) return toast("請輸入真實姓名");
    if (pad.isEmpty()) { $("sgWrap").scrollIntoView({ behavior: "smooth", block: "center" }); return toast("請在簽名區手寫簽名"); }
    if (!$("sgRead").checked || !$("sgOwn").checked || !$("sgAge").checked) return toast("請勾選三個確認項目");
    const btn = $("sgBtn"); btn.disabled = true;
    const row = { version: ag.version, legal_name: legal, display_name: $("sgDisplay").value.trim(), body_sha256: await sha256Hex(ag.body), email: me.email, signature_png: pad.toPng() };
    const { data, error: e2 } = await T(sb.from("creator_signatures").insert(row).select().maybeSingle());
    btn.disabled = false;
    if (e2) return toast(/signature_png|signature_sha256/.test(e2.message) ? "簽署功能正在更新，請稍後再試，或聯絡 Tabigram 管理員。" : /signature required/.test(e2.message) ? "請在簽名區手寫簽名" : "簽署失敗：" + e2.message, 6000);
    toast("簽署完成，謝謝你", 4000);
    me.signed = true;
    if (await ask("簽署完成", { body: "要現在列印或存成 PDF 留一份嗎？之後也能從右上角「我的授權合約」打開。", ok: "列印／存 PDF", no: "之後再說" })) printAgreement(ag, data || { ...row, agreed_at: new Date().toISOString() });
    booted = false; boot();
  });
}
async function showMyAgreement() {
  const { data: sigs } = await T(sb.from("creator_signatures").select("*").eq("email", me.email).order("agreed_at", { ascending: false }));
  const sig = (sigs || [])[0];
  if (!sig) return toast("你還沒有簽署紀錄");
  const { data: ag } = await T(sb.from("creator_agreements").select("*").eq("version", sig.version).maybeSingle());
  if (!ag) return toast("讀不到合約內容");
  printAgreement(ag, sig);
}
// 管理員：合約版本與簽署紀錄
async function renderAgreementAdmin() {
  const vw = viewNo;
  if (!me.v3) { $("app").innerHTML = v3Message("合約"); return; }
  const [a, s2] = await Promise.all([T(sb.from("creator_agreements").select("*").order("created_at", { ascending: false })), T(sb.from("creator_signatures").select("*").order("agreed_at", { ascending: false }))]);
  if (vw !== viewNo) return;
  if (a.error) { $("app").innerHTML = `<section class="card center"><h1>還沒開啟合約功能</h1><p>請先在 Supabase 的 SQL Editor 執行 <b>SUPABASE_ADMIN_V4.sql</b>。</p></section>`; return; }
  const ags = a.data || [], sigs = s2.data || [];
  const active = ags.find(x => x.active);
  $("app").innerHTML = `<h1>創作者授權合約</h1>
    <p class="lead">發布一個版本後，創作者第一次進後台、或合約改版時，都要先簽署才能上傳。<b>沒有發布任何版本時，創作者不需要簽署</b>。草案請先給律師看過。</p>
    ${active ? `<div class="spec" style="margin-bottom:12px;">目前生效：<b>${esc(active.version)}</b>・${sigs.filter(x => x.version === active.version).length} 位已簽署</div>` : `<div class="note-box" style="margin-bottom:12px;">目前沒有生效的合約：創作者可以直接上傳，不用簽署。</div>`}
    <div class="list">${ags.map((x, i) => `<article class="card"><div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;"><span class="pack-name">${esc(x.title)} ${esc(x.version)}</span><span class="pill ${x.active ? "on" : "draft"}">${x.active ? "生效中" : "未生效"}</span><span class="sp" style="flex:1;"></span>
        <button class="btn soft sm" type="button" data-agv="${i}">看／列印</button><button class="btn soft sm" type="button" data-age="${i}">以這版為基礎改新版</button>${x.active ? "" : `<button class="btn go sm" type="button" data-agp="${i}">發布這版</button>`}</div>
        ${/【.+?】/.test(x.body) ? `<div class="note-box">還有「【…】」沒有填（例如營運者名稱、聯絡 Email），發布前請先改好。</div>` : ""}</article>`).join("") || `<div class="empty-note">還沒有合約版本。</div>`}</div>
    <div id="agEdit"></div>
    <div class="bar"><span class="kicker">簽署紀錄 · ${sigs.length} 筆</span></div>
    <section class="card" style="overflow-x:auto;"><table class="mini"><thead><tr><th>Email</th><th>真實姓名</th><th>簽名</th><th>顯示名稱</th><th>版本</th><th>時間</th><th></th></tr></thead><tbody>
      ${sigs.map((x, i) => `<tr><td>${esc(x.email)}</td><td>${esc(x.legal_name)}</td><td>${safeSigPng(x.signature_png) ? `<img src="${safeSigPng(x.signature_png)}" alt="手寫簽名" style="height:34px; max-width:110px; object-fit:contain; background:#fff; border-radius:6px;">` : `<span class="hint">—</span>`}</td><td>${esc(x.display_name)}</td><td>${esc(x.version)}</td><td>${esc(fmtTime(x.agreed_at))}</td><td><button class="btn soft sm" type="button" data-sgp="${i}" style="padding:4px 10px;">列印</button></td></tr>`).join("") || `<tr><td colspan="7" class="empty-note">還沒有人簽署</td></tr>`}
    </tbody></table></section>`;
  $$("[data-agv]").forEach(b => b.addEventListener("click", () => printAgreement(ags[+b.dataset.agv], null)));
  $$("[data-sgp]").forEach(b => b.addEventListener("click", () => { const sg = sigs[+b.dataset.sgp]; const ag = ags.find(x => x.version === sg.version); if (ag) printAgreement(ag, sg); }));
  $$("[data-agp]").forEach(b => b.addEventListener("click", async () => {
    const x = ags[+b.dataset.agp];
    if (/【.+?】/.test(x.body)) return toast("合約裡還有「【…】」沒有填，請先改好再發布", 5000);
    if (!await ask(`發布 ${x.version}？`, { body: "所有創作者下次進後台，都要先簽這一版才能上傳。", ok: "發布" })) return;
    const { error } = await T(sb.from("creator_agreements").update({ active: true }).eq("version", x.version));
    toast(error ? "發布失敗：" + error.message : "已發布", 4000); renderAgreementAdmin();
  }));
  $$("[data-age]").forEach(b => b.addEventListener("click", () => {
    const x = ags[+b.dataset.age];
    const n = Math.max(0, ...ags.map(y => parseInt(String(y.version).replace(/\D/g, ""), 10) || 0)) + 1;
    const signedThis = sigs.some(y => y.version === x.version);
    $("agEdit").innerHTML = `<section class="card" style="margin:12px 0; "><div class="fields">
      <div class="field"><label>新版本代號</label><input id="agVer" value="${signedThis || x.active ? "v" + n : esc(x.version)}"></div>
      <div class="field"><label>標題</label><input id="agTitle" value="${esc(x.title)}"></div>
      <div class="field full"><label>合約內容（Markdown：## 標題、1. 條列、**粗體**）</label><textarea id="agBody" style="min-height:420px; font-size:13.5px;">${esc(x.body)}</textarea></div></div>
      <p class="row-meta">${signedThis ? "這一版已經有人簽過，內容不能再改，存檔會變成新的版本。" : "這一版還沒有人簽過，可以直接修改。"}</p>
      <div style="display:flex; gap:8px; margin-top:10px;"><button class="btn dark sm" type="button" id="agSave">儲存（先不發布）</button><button class="btn soft sm" type="button" id="agCancel">取消</button></div></section>`;
    $("agCancel").addEventListener("click", () => { $("agEdit").innerHTML = ""; });
    $("agSave").addEventListener("click", async () => {
      const ver = $("agVer").value.trim(), row = { version: ver, title: $("agTitle").value.trim() || x.title, body: $("agBody").value };
      if (!ver) return toast("請填版本代號");
      const sameAsOld = ver === x.version;
      if (sameAsOld && (signedThis || x.active)) return toast("這一版已經有人簽過或正在生效，請換一個新的版本代號");
      const { error } = sameAsOld ? await T(sb.from("creator_agreements").update(row).eq("version", ver)) : await T(sb.from("creator_agreements").insert({ ...row, active: false }));
      toast(error ? "儲存失敗：" + error.message : "已儲存，確認內容後按「發布這版」", 5000); if (!error) renderAgreementAdmin();
    });
    $("agEdit").scrollIntoView({ behavior: "smooth", block: "start" });
  }));
}
