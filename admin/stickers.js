// 貼紙包、圖片處理
const MAX_SIDE = 512;              // 貼紙縮到最長邊 512 像素
// =====================================================================
// 貼紙包（沿用原本的編輯器，加上審核流程）
// =====================================================================
async function loadPacks() {
  const { data, error } = await T(sb.from("sticker_packs").select("*").order("sort", { ascending: true }).order("created_at", { ascending: true }));
  if (error) { toast("讀取貼紙包失敗：" + error.message, 5000); packs = []; return; }
  packs = (data || []).filter(p => me.admin || p.owner_email === me.email);
  packs.forEach(p => { p.items = Array.isArray(p.items) ? p.items.filter(x => x && typeof x === "object") : []; if (!p.status) p.status = p.published ? "published" : "draft"; });
}
function renderList() {
  draft = null;
  const rows = packs.map((p, i) => `<article class="card pack">
      <span class="cover">${p.cover ? `<img src="${esc(publicUrl(p.cover))}" alt="">` : ""}</span>
      <div style="min-width:0;">
        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;"><span class="pack-name">${esc(p.name)}</span>${p.featured && p.status === "published" ? `<span class="pill star">本季精選</span>` : ""}${statusPill(p)}</div>
        <div class="pack-meta">${esc(p.name_en)}，插畫：${esc(p.artist || "—")}，${(p.items || []).length} 張${me.admin && p.owner_email ? `，${esc(p.owner_email)}` : ""}</div>
        ${p.status === "rejected" && p.review_note ? `<div class="note-box">退回原因：${esc(p.review_note)}</div>` : ""}
        <div class="pack-strip">${(p.items || []).slice(0, 8).map(x => `<img src="${esc(publicUrl(x.path))}" alt="" loading="lazy">`).join("")}</div>
      </div>
      <div class="pack-actions">
        ${me.admin ? `<div class="order"><button class="icon-btn" type="button" aria-label="往前" data-move="${i}:-1" ${i === 0 ? "disabled" : ""}>↑</button><button class="icon-btn" type="button" aria-label="往後" data-move="${i}:1" ${i === packs.length - 1 ? "disabled" : ""}>↓</button></div>` : ""}
        <button class="btn soft sm" type="button" data-edit="${esc(p.id)}">${!me.admin && p.status === "published" ? "查看" : "編輯"}</button>
        ${me.admin && p.status === "published" ? `<button class="btn ${p.featured ? "soft" : "ghost"} sm" type="button" data-feature="${esc(p.id)}">${p.featured ? "取消精選" : "設為精選"}</button>` : ""}
        ${me.admin ? `<button class="btn ${p.status === "published" ? "ghost" : "dark"} sm" type="button" data-toggle="${esc(p.id)}">${p.status === "published" ? "下架" : "上架"}</button>` : ""}
      </div>
    </article>`).join("");
  $("app").innerHTML = `
    <h1>貼紙包</h1>
    <p class="lead">${me.admin ? "上架的貼紙包會出現在果醬派對，使用者按「收藏」後才會出現在分享卡的「貼紙」裡。<b>本季精選</b>（建議最多 3 組）排在最前面，其他收在「看全部」。" : "你的貼紙包：存成草稿、送出審核，管理員上架後就會出現在 Tabigram 的果醬派對。"}</p>
    ${specCard("stickers")}
    <div class="bar"><span class="kicker">${packs.length} 包，${packs.filter(p => p.status === "published").length} 包上架中</span><button class="btn go sm" type="button" id="newBtn">新增貼紙包</button></div>
    <div class="list">${rows || `<section class="card center"><h2 style="margin-top:6px;">還沒有貼紙包</h2><p>按「新增貼紙包」上傳第一包。</p></section>`}</div>
    `;
  $("newBtn").addEventListener("click", () => openEditor(null));
  $$("[data-edit]").forEach(b => b.addEventListener("click", () => openEditor(b.dataset.edit)));
  $$("[data-toggle]").forEach(b => b.addEventListener("click", () => togglePublish(b.dataset.toggle, b)));
  $$("[data-feature]").forEach(b => b.addEventListener("click", () => toggleFeatured("sticker_packs", packs, b.dataset.feature, b, renderList)));
  $$("[data-move]").forEach(b => b.addEventListener("click", () => { const [i, d] = b.dataset.move.split(":").map(Number); moveRow("sticker_packs", packs, i, d, async () => { await loadPacks(); renderList(); }); }));
}
async function toggleFeatured(table, list, id, btn, after) {
  const p = list.find(x => x.id === id); if (!p) return;
  const n = list.filter(x => x.featured && x.status === "published").length;
  if (!p.featured && n >= 3 && !await ask(`已經有 ${n} 組精選了`, { body: "建議最多 3 組，太多就不像精選了。", ok: "還是加入" })) return;
  btn.disabled = true;
  const { error } = await T(sb.from(table).update({ featured: !p.featured }).eq("id", id));
  btn.disabled = false;
  if (error) return toast("更新失敗：" + error.message, 5000);
  p.featured = !p.featured;
  toast(p.featured ? "已設為本季精選" : "已取消精選");
  after();
}
async function togglePublish(id, btn) {
  const p = packs.find(x => x.id === id); if (!p) return;
  if (p.status === "review") { await openEditor(id); return toast("送審的先看過內容，再從這裡上架"); }
  if (p.status !== "published" && !(p.items || []).length) return toast("這包還沒有貼紙，先編輯加入貼紙");
  btn.disabled = true;
  const next = p.status === "published" ? "draft" : "published";
  const row = me.v3 ? { status: next, published: next === "published" } : { published: next === "published", updated_at: new Date().toISOString() };
  const { data: hit, error } = await T(sb.from("sticker_packs").update(row).eq("id", id).eq("updated_at", p.updated_at).select("id"));
  if (!error && !(hit || []).length) { toast("這包剛剛被改過，已重新整理，請再看一次"); await loadPacks(); return renderList(); }
  if (error) { btn.disabled = false; return toast("更新失敗：" + error.message, 5000); }
  toast(next === "published" ? "已上架，重新打開網站或 App 就看得到" : "已下架");
  await loadPacks(); renderList(); refreshBadges();
}
async function moveRow(table, list, i, d, after) {
  const j = i + d; if (j < 0 || j >= list.length) return;
  const l = list.slice(); [l[i], l[j]] = [l[j], l[i]];
  const res = await Promise.all(l.map((p, k) => T(sb.from(table).update({ sort: (k + 1) * 10, updated_at: new Date().toISOString() }).eq("id", p.id))));
  const bad = res.find(r => r.error); if (bad) toast("順序更新失敗：" + bad.error.message, 5000);
  await after();
}

// ===== 圖片處理 =====
function fileToImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file); const img = new Image();
    img.onload = () => resolve({ img, url }); img.onerror = () => { URL.revokeObjectURL(url); reject(new Error(`讀不到 ${file.name}（HEIC 請先轉成 JPG）`)); };
    img.src = url;
  });
}
const MAX_STICKERS = 8;   // 一包最多 8 張：App 的果醬派對、分享卡貼紙列都照這個數字排版
async function prepImage(file) {
  if (!/^image\//.test(file.type)) throw new Error(`${file.name} 不是圖片`);
  const { img, url } = await fileToImage(file);
  const k = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k);
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  c.getContext("2d").drawImage(img, 0, 0, w, h);
  URL.revokeObjectURL(url);
  const blob = await new Promise(r => c.toBlob(r, "image/png"));
  if (blob.size > 1024 * 1024) throw new Error(`${file.name} 處理後還是超過 1MB`);
  return { blob, preview: URL.createObjectURL(blob), w, h, jpg: /jpe?g/i.test(file.type) };
}
// 依規格處理：裁切或縮放到指定尺寸、轉格式、壓到檔案大小上限
async function processImage(file, spec) {
  if (!/^image\//.test(file.type)) throw new Error(`${file.name} 不是圖片`);
  const { img, url } = await fileToImage(file);
  const iw = img.naturalWidth, ih = img.naturalHeight, warn = [];
  let W = spec.w, H = spec.h;
  if (spec.fit === "max") { const k = Math.min(1, spec.w / iw); W = Math.round(iw * k); H = Math.round(ih * k); }
  else {
    if (iw < spec.w || ih < spec.h) warn.push(`原圖 ${iw}×${ih}，比建議的 ${spec.w}×${spec.h} 小，放大後可能會糊`);
    if (Math.abs(iw / ih - spec.w / spec.h) / (spec.w / spec.h) > 0.03) warn.push(`比例不是 ${spec.w}:${spec.h}，${spec.fit === "cover" ? "多的部分會被裁掉" : "旁邊會留透明"}`);
  }
  if (spec.fmt === "png" && /jpe?g/i.test(file.type)) warn.push("JPG 沒有透明背景，這一層需要透明的話請改用 PNG");
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d");
  const s = spec.fit === "cover" ? Math.max(W / iw, H / ih) : spec.fit === "contain" ? Math.min(W / iw, H / ih) : W / iw;
  const dw = iw * s, dh = ih * s;
  g.imageSmoothingQuality = "high";
  g.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
  URL.revokeObjectURL(url);
  const type = spec.fmt === "png" ? "image/png" : "image/jpeg";
  let q = 0.88, blob = await new Promise(r => c.toBlob(r, type, q));
  const max = (spec.maxKB || 2000) * 1024;
  while (type === "image/jpeg" && blob.size > max && q > 0.5) { q -= 0.08; blob = await new Promise(r => c.toBlob(r, type, q)); }
  if (blob.size > 8 * 1024 * 1024) throw new Error(`${file.name} 處理後超過 8MB`);
  if (blob.size > max) warn.push(`檔案 ${(blob.size / 1024).toFixed(0)}KB，比建議的 ${spec.maxKB}KB 大，App 會比較慢`);
  return { blob, preview: URL.createObjectURL(blob), warn, ext: spec.fmt === "png" ? "png" : "jpg", type };
}
const nameFromFile = f => f.name.replace(/\.[^.]+$/, "");
function splitName(base) {
  const m = base.split(/[:：]/);
  return m.length >= 2 ? [m[0].trim(), m.slice(1).join(":").trim()] : [base.trim(), ""];
}
function wireDrop(dropId, inputId, handler) {
  const drop = $(dropId), input = $(inputId);
  if (!drop || !input) return;
  input.addEventListener("change", () => { if (input.files.length) handler([...input.files]); input.value = ""; });
  drop.addEventListener("dragover", e => { e.preventDefault(); drop.classList.add("over"); });
  drop.addEventListener("dragleave", () => drop.classList.remove("over"));
  drop.addEventListener("drop", e => { e.preventDefault(); drop.classList.remove("over"); const fs = [...e.dataTransfer.files].filter(f => /^image\//.test(f.type)); if (fs.length) handler(fs); });
}

// ===== 編輯貼紙包 =====
function openEditor(id, preset) {
  const p = id ? packs.find(x => x.id === id) : null;
  draft = p ? {
    isNew: false, id: p.id, name: p.name, name_en: p.name_en, artist: p.artist, artist_en: p.artist_en, url: p.url, status: p.status || (p.published ? "published" : "draft"),
    review_note: p.review_note || "", owner_email: p.owner_email || "", starts_at: p.starts_at || null, ends_at: p.ends_at || null,
    cover: p.cover ? { path: p.cover, preview: publicUrl(p.cover) } : null,
    items: (p.items || []).map(x => ({ path: x.path, preview: publicUrl(x.path), name: x.name || "", name_en: x.name_en || "" })),
    removed: [],
  } : { isNew: true, id: "", name: "", name_en: "", artist: me.creator ? me.creator.display_name : "", artist_en: "", url: "", status: "draft", review_note: "", cover: null, items: [], removed: [] };
  draft.snap = packSnap(draft);
  if (preset) Object.assign(draft, preset);
  renderEditor();
  window.scrollTo(0, 0);
}
// 可比較的欄位（不含預覽圖、檔案本身）：離開前跟這份比對，才知道有沒有改過
function packSnap(d) { return JSON.stringify([d.starts_at || "", d.ends_at || "", d.id, d.name, d.name_en, d.artist, d.artist_en, d.url, d.cover && d.cover.path, d.items.map(x => [x.path, x.name, x.name_en])]); }
function renderEditor() {
  viewNo++;
  const d = draft;
  const locked = !me.admin && d.status === "published";
  $("app").innerHTML = `
    <button class="btn soft sm" type="button" id="backBtn">‹ 回到清單</button>
    <h1 style="margin-top:14px;">${d.isNew ? "新增貼紙包" : "編輯貼紙包"} ${d.isNew ? "" : statusPill(d)}</h1>
    <p class="lead">右邊是 App 裡看到的樣子，邊改邊看。圖片會自動縮小、保留透明背景。${me.admin && d.owner_email ? `<br>創作者：${esc(d.owner_email)}` : ""}</p>
    ${d.status === "rejected" && d.review_note ? `<div class="note-box" style="margin-bottom:12px;">退回原因：${esc(d.review_note)}</div>` : ""}
    <div class="editor">
      <div>
        <section class="card">
          <div class="fields">
            <div class="field"><label for="fName">包名（中文）</label><input id="fName" value="${esc(d.name)}" placeholder="跟著蛋白一起去旅行" maxlength="40"></div>
            <div class="field"><label for="fNameEn">包名（英文）</label><input id="fNameEn" value="${esc(d.name_en)}" placeholder="Travel with naobao" maxlength="60"></div>
            <div class="field"><label for="fArtist">作者（中文）</label><input id="fArtist" value="${esc(d.artist)}" placeholder="蛋白人" maxlength="40"></div>
            <div class="field"><label for="fArtistEn">作者（英文）</label><input id="fArtistEn" value="${esc(d.artist_en)}" placeholder="naobao" maxlength="60"></div>
            <div class="field full"><label for="fUrl">作品連結（選填）</label><input id="fUrl" value="${esc(d.url)}" placeholder="https://www.instagram.com/…" inputmode="url"><span class="hint">App 裡「看更多作品」會連到這裡，請用 https 開頭的網址。</span></div>
            ${d.isNew ? `<div class="field full"><label for="fId">代號（英文小寫，建立後不能改）</label><input id="fId" value="${esc(d.id)}" placeholder="naobao" maxlength="40" autocapitalize="off"><span class="hint">只能用英文小寫、數字和 -。沒填會用英文包名自動產生。</span></div>` : ""}
          </div>
        </section>
        <section class="card section">
          <div class="section-head"><h2>封面</h2><p>貼紙包的代表圖，建議正方形</p></div>
          <div class="cover-row">
            <span class="cover">${d.cover ? `<img src="${esc(d.cover.preview)}" alt="">` : ""}</span>
            <label class="drop" style="flex:1;" id="coverDrop"><b>選一張封面</b>，或把圖拖到這裡<input type="file" accept="image/png,image/webp,image/jpeg" id="coverInput" hidden></label>
          </div>
        </section>
        <section class="card section">
          <div class="section-head"><h2>貼紙 <span class="kicker" style="margin-left:6px;">${d.items.length} 張</span></h2><p>檔名寫「中文:English」會自動填好名稱</p></div>
          <label class="drop" id="stkDrop"><b>選擇貼紙圖片</b>（可以一次選多張，最多 8 張），或拖到這裡<br><span style="font-size:12px;">建議 PNG 透明背景</span><input type="file" accept="image/png,image/webp,image/jpeg" multiple id="stkInput" hidden></label>
          <div class="stk-list" style="margin-top:12px;">${d.items.map((x, i) => `<div class="stk">
              <div class="stk-img"><span class="stk-no">${String(i + 1).padStart(2, "0")}</span>${x.blob ? `<span class="stk-new">新</span>` : ""}<img src="${esc(x.preview)}" alt=""></div>
              <input data-i="${i}" data-k="name" value="${esc(x.name)}" placeholder="中文名稱" aria-label="第 ${i + 1} 張中文名稱">
              <input data-i="${i}" data-k="name_en" value="${esc(x.name_en)}" placeholder="English name" aria-label="第 ${i + 1} 張英文名稱">
              <div class="stk-tools"><button class="icon-btn" type="button" data-up="${i}" aria-label="往前" ${i === 0 ? "disabled" : ""}>‹</button><button class="icon-btn" type="button" data-down="${i}" aria-label="往後" ${i === d.items.length - 1 ? "disabled" : ""}>›</button><button class="icon-btn rm" type="button" data-rm="${i}" aria-label="移除">✕</button></div>
            </div>`).join("")}</div>
        </section>
        ${extrasHtml(d)}
        <div class="save-bar">
          <span class="msg" id="saveMsg">${d.isNew ? "填好名稱、放上封面和貼紙，就可以儲存。" : esc(statusLead(d))}</span>
          ${locked ? "" : workflowButtons(d)}
        </div>
      </div>
      <aside class="preview" id="preview"></aside>
    </div>`;
  bindEditor();
  renderPreview();
}
function renderPreview() {
  const d = draft; if (!d) return;
  $("preview").innerHTML = `<div class="pv"><div class="pv-h">App 裡的樣子</div>${pvSticker(d)}</div>`;
}
function pvSticker(d) {
  const cover = d.cover ? d.cover.preview : (d.items[0] && d.items[0].preview) || "", name = d.name || "包名", img = cover ? `<img src="${esc(cover)}" alt="">` : "";
  return `<div class="p-sheet"><div class="p-label">分享卡的貼紙列</div>
      <div class="p-row"><span class="p-cover"><span>${img}</span><small>${esc(name)}</small></span><span class="p-emo"></span><span class="p-emo"></span><span class="p-emo"></span><span class="p-emo"></span></div></div>
    <div class="p-jam"><div class="p-label">果醬派對</div>
      <div class="p-jam-head"><span class="p-cover"><span>${img}</span></span><div style="min-width:0;"><div class="p-name">${esc(name)}</div><div class="p-by">插畫：${esc(d.artist || "作者")}${d.url ? "，看更多作品" : ""}</div></div></div>
      ${d.items.length ? `<div class="p-grid">${d.items.map(x => `<span><img src="${esc(x.preview)}" alt="${esc(x.name || "")}"></span>`).join("")}</div>` : `<p class="empty-note">還沒有貼紙</p>`}</div>`;
}
function readFields() {
  const v = id => ($(id) ? $(id).value.trim() : "");
  draft.name = v("fName"); draft.name_en = v("fNameEn"); draft.artist = v("fArtist"); draft.artist_en = v("fArtistEn"); draft.url = v("fUrl");
  if (draft.isNew) draft.id = v("fId");
  readSchedule(draft);
}
function bindEditor() {
  $("backBtn").addEventListener("click", async () => { if (!await leave()) return; draft = null; renderList(); });
  ["fName", "fNameEn", "fArtist", "fArtistEn", "fUrl", "fId"].forEach(id => { const el = $(id); if (el) el.addEventListener("input", () => { readFields(); draft.touched = true; renderPreview(); }); });
  wireDrop("coverDrop", "coverInput", async files => {
    try { readFields(); const r = await prepImage(files[0]); if (draft.cover && draft.cover.path) draft.removed.push(draft.cover.path); draft.cover = { blob: r.blob, preview: r.preview }; renderEditor(); }
    catch (e) { toast(e.message, 4000); }
  });
  wireDrop("stkDrop", "stkInput", async files => {
    readFields();
    let jpg = 0;
    const room = MAX_STICKERS - draft.items.length;
    if (room <= 0) return toast(`一包最多 ${MAX_STICKERS} 張貼紙`, 4000);
    if (files.length > room) { toast(`一包最多 ${MAX_STICKERS} 張，這次只加入前 ${room} 張`, 5000); files = files.slice(0, room); }
    for (const f of files) {
      try { const r = await prepImage(f); if (r.jpg) jpg++; const [zh, en] = splitName(nameFromFile(f)); draft.items.push({ blob: r.blob, preview: r.preview, name: zh, name_en: en }); }
      catch (e) { toast(e.message, 4000); }
    }
    renderEditor();
    if (jpg) toast("JPG 沒有透明背景，貼到卡片上會有白底。建議改用 PNG。", 5000);
  });
  $$(".stk input").forEach(inp => inp.addEventListener("input", () => { draft.items[+inp.dataset.i][inp.dataset.k] = inp.value; draft.touched = true; }));
  const swap = (i, j) => { readFields(); const a = draft.items; [a[i], a[j]] = [a[j], a[i]]; draft.touched = true; renderEditor(); };
  $$("[data-up]").forEach(b => b.addEventListener("click", () => swap(+b.dataset.up, +b.dataset.up - 1)));
  $$("[data-down]").forEach(b => b.addEventListener("click", () => swap(+b.dataset.down, +b.dataset.down + 1)));
  $$("[data-rm]").forEach(b => b.addEventListener("click", () => { readFields(); const [x] = draft.items.splice(+b.dataset.rm, 1); if (x.path) draft.removed.push(x.path); if (draft.cover && x.path && draft.cover.path === x.path) draft.cover = null; renderEditor(); }));
  bindWorkflow((status, note) => savePack(status, note));
  bindExtras("sticker_packs", draft, deletePack, () => { const d = draft; openEditor(null, { name: d.name + "（複製）", name_en: d.name_en, artist: d.artist, artist_en: d.artist_en, url: d.url, cover: d.cover && { ...d.cover }, items: d.items.map(x => ({ ...x })) }); });
}
function hasUnsaved() {
  if (!draft) return false;
  if (draft.isNew) return !!(draft.items.length || draft.name);
  if (document.getElementById("fName")) readFields();
  return draft.items.some(x => x.blob) || draft.removed.length > 0 || !!(draft.cover && draft.cover.blob) || packSnap(draft) !== draft.snap;
}

async function savePack(status, note) {
  readFields();
  const d = draft;
  if (!d.name) return toast("請填中文包名");
  if (!d.items.length) return toast("至少要有一張貼紙");
  if (d.items.length > MAX_STICKERS) return toast(`一包最多 ${MAX_STICKERS} 張，請先移除 ${d.items.length - MAX_STICKERS} 張`, 5000);
  if (d.url && !/^https:\/\//.test(d.url)) return toast("作品連結請用 https:// 開頭");
  if (d.items.some(x => !x.name)) return toast("每張貼紙都要有中文名稱");
  if (badSchedule(d)) return toast("結束時間要晚於開始時間");
  let typed = false;
  if (d.isNew) {
    typed = !!slugify(d.id);
    d.id = slugify(d.id || d.name_en) || ("pack-" + Date.now().toString(36));
    const { data: exist } = await T(sb.from("sticker_packs").select("id").eq("id", d.id).maybeSingle());
    if (exist && typed) return toast(`代號「${d.id}」已經有人用了，換一個`);
    if (exist) d.id += "-" + Date.now().toString(36).slice(-4);   // 自動產生的代號撞到（例如複製一份）：加上編號
  }
  const buttons = $$(".save-bar .btn"); buttons.forEach(b => b.disabled = true);
  const msg = $("saveMsg");
  try {
    const stamp = Date.now().toString(36);
    const up = async (blob, name) => {
      const path = `${d.id}/${stamp}-${name}.png`;
      const { error } = await T(sb.storage.from("stickers").upload(path, blob, { contentType: "image/png", upsert: false, cacheControl: "31536000" }), 60000);
      if (error) throw new Error("上傳圖片失敗：" + error.message);
      return path;
    };
    const toUpload = d.items.filter(x => x.blob).length + (d.cover && d.cover.blob ? 1 : 0);
    let done = 0;
    const tick = () => { msg.textContent = `上傳中… ${done}/${toUpload}`; };
    tick();
    // 先記在 newPath，整個存成功才換掉；失敗時原本的檔案還在，可以直接重試
    if (d.cover && d.cover.blob) { d.cover.newPath = await up(d.cover.blob, "cover"); done++; tick(); }
    for (let i = 0; i < d.items.length; i++) {
      const x = d.items[i];
      if (x.blob) { x.newPath = await up(x.blob, String(i + 1).padStart(2, "0")); done++; tick(); }
    }
    const pathOf = x => x.newPath || x.path;
    msg.textContent = "儲存中…";
    const next = status || d.status || "draft";
    const row = {
      id: d.id, name: d.name, name_en: d.name_en || d.name, artist: d.artist, artist_en: d.artist_en || d.artist, url: d.url,
      cover: d.cover ? pathOf(d.cover) : pathOf(d.items[0]),
      items: d.items.map(x => ({ path: pathOf(x), name: x.name, name_en: x.name_en || x.name })),
      published: next === "published", updated_at: new Date().toISOString(), ...scheduleRow(d),
    };
    if (me.v3) { row.status = next; if (me.admin && next === "rejected" && note != null) row.review_note = note; if (me.admin && next === "published") row.review_note = ""; }
    if (d.isNew) row.sort = (packs.length + 1) * 10;
    let { error } = d.isNew ? await T(sb.from("sticker_packs").insert(row)) : await T(sb.from("sticker_packs").update(row).eq("id", d.id));
    if (error && error.code === "23505" && d.isNew) {   // 代號被別人還沒公開的貼紙包用掉（創作者看不到別人的草稿）
      if (typed) { d.id = ""; throw new Error(`代號「${row.id}」已經有人用了，換一個`); }
      row.id = d.id += "-" + Date.now().toString(36).slice(-4); ({ error } = await T(sb.from("sticker_packs").insert(row)));
    }
    if (error) throw new Error("儲存失敗：" + error.message);
    toast(savedMsg(next, d));
    if (draft !== d) return refreshBadges();
    draft = null; viewNo++;
    await loadPacks(); renderList(); if (me.admin) refreshBadges();
  } catch (e) {
    // 不刪這次傳上去的圖：等太久不代表沒存進去，刪了會破圖。真的沒用到的由「圖片庫」清
    [d.cover, ...d.items].forEach(x => { if (x) delete x.newPath; });
    toast(e.message, 6000);
    msg.textContent = "沒有儲存成功，可以再試一次。";
    buttons.forEach(b => b.disabled = false);
  }
}
async function deletePack() {
  const d = draft;
  if (!await ask(`刪除「${d.name}」？`, { body: deleteBody(), ok: "刪除", danger: true })) return;
  const { error } = await T(sb.from("sticker_packs").delete().eq("id", d.id));
  if (error) return toast("刪除失敗：" + error.message, 5000);
  toast("已刪除"); draft = null;
  await loadPacks(); renderList(); refreshBadges();
}
