// 圖片庫、修改紀錄、車站修正、連線檢查、匯出備份
const fmtSize = b => fmtBytes(Number(b) || 0);

// ---------- 圖片庫 ----------
let mediaF = "live";
const MEDIA_USE = { live: "使用中", history: "舊版本", none: "沒有用到" };
async function renderMedia() {
  const vw = viewNo;
  const { data, error } = await T(sb.rpc("admin_media"), 40000);
  if (vw !== viewNo) return;
  if (error) { $("app").innerHTML = needV3(error) ? v21Message("圖片庫") : box("圖片庫讀不出來", esc(error.message)); return; }
  const day = Date.now() - 15 * 864e5, isImg = m => /\.(png|jpe?g|webp|gif)$/i.test(m.path);
  const by = Object.fromEntries(Object.keys(MEDIA_USE).map(k => [k, data.filter(m => m.use === k)]));
  const list = by[mediaF], old = by.none.filter(m => new Date(m.at) < day);
  $("app").innerHTML = `<h1>圖片庫</h1><p class="lead">後台上傳過的所有圖片，共 ${fmtSize(data.reduce((a, m) => a + Number(m.bytes), 0))}。換掉的舊圖會留著，才能從「修改紀錄」放回來；紀錄過期後就會變成「沒有用到」，可以一次清掉。</p>
    <div class="fb-tools">${Object.entries(MEDIA_USE).map(([k, l]) => `<button class="chip ${mediaF === k ? "on" : ""}" type="button" data-mf="${k}">${l} <small>${by[k].length}</small></button>`).join("")}<span class="sp"></span>
      ${mediaF === "none" && old.length ? `<button class="btn danger" type="button" id="mClean">清掉 ${old.length} 張（${fmtSize(old.reduce((a, m) => a + Number(m.bytes), 0))}）</button>` : ""}</div>
    ${list.length ? `<div class="media">${list.slice(0, 400).map((m, i) => `<button type="button" data-m="${i}"><span class="im">${isImg(m) ? `<img src="${esc(urlOf(m.bucket, m.path))}" alt="" loading="lazy">` : ""}</span><span class="cap">${esc(m.path.split("/")[m.bucket === "stickers" ? 0 : 1] || m.path)}<br>${fmtSize(m.bytes)}</span></button>`).join("")}</div>${list.length > 400 ? `<p class="hint">只列最新 400 張。</p>` : ""}` : `<section class="card center"><h2>${{ live: "還沒有圖片", history: "沒有舊版本", none: "很乾淨，沒有多餘的圖片" }[mediaF]}</h2></section>`}`;
  $$("[data-mf]").forEach(b => b.addEventListener("click", () => { mediaF = b.dataset.mf; renderMedia(); }));
  $$("[data-m]").forEach(b => b.addEventListener("click", async () => {
    const m = list[+b.dataset.m], url = urlOf(m.bucket, m.path);
    const d = panel(`<h2>${MEDIA_USE[m.use]}的圖片</h2><div class="slot-img" style="width:100%; height:300px; margin:14px 0;"><img src="${esc(url)}" alt=""></div><p class="hint" style="margin:0; overflow-wrap:anywhere;">${esc(m.path)}<br>${fmtSize(m.bytes)}，${esc(fmtTime(m.at))} 上傳</p><div id="mWhere"></div>
      <div class="dlg-b"><button class="btn soft" type="button" id="mCopy">複製網址</button><button class="btn dark" type="button" data-close>關閉</button></div>`);
    $("mCopy").addEventListener("click", async () => { await navigator.clipboard.writeText(url); toast("網址已複製"); });
    if (m.use !== "live") return;
    const used = (await allContent()).filter(x => JSON.stringify(x.r).includes(m.path));
    if (!$("mWhere") || !d.open) return;
    $("mWhere").innerHTML = used.length ? `<div class="find-list">${used.map((x, i) => `<a href="#" data-w="${i}">${esc(x.title)}<span>${esc(x.label)}</span></a>`).join("")}</div>` : `<p class="hint">用在 Zine 期數或網站設定裡。</p>`;
    $$("[data-w]", d).forEach(a => a.addEventListener("click", e => { e.preventDefault(); d.close(); const x = used[+a.dataset.w]; openItem(x.k, x.r.id); }));
  }));
  if ($("mClean")) $("mClean").addEventListener("click", async () => {
    if (!await ask(`清掉 ${old.length} 張沒有用到的圖片？`, { body: "這些圖沒有放在任何內容裡，修改紀錄也不需要。清掉後沒辦法復原。\n最近 15 天上傳的不會清。", ok: "清掉", danger: true })) return;
    let fail = 0;
    for (const bucket of ["content", "stickers"]) { const p = old.filter(m => m.bucket === bucket).map(m => m.path); for (let i = 0; i < p.length; i += 100) { const r = await T(sb.storage.from(bucket).remove(p.slice(i, i + 100)), 60000); if (r.error) fail++; } }
    toast(fail ? "有些圖片沒清掉，等一下再試" : `清掉了 ${old.length} 張`); renderMedia();
  });
}

// ---------- 修改紀錄 ----------
const H_TABLE = { sticker_packs: "貼紙包", themes: "主題與外觀", polaroid_frames: "拍立得相框", zine_articles: "Zine", zine_issues: "Zine 期數", mise_items: "選物", trip_plans: "旅行提案", app_config: "網站與 App 設定", app_announcements: "公告", rail_fixes: "車站修正", creators: "創作者" };
const H_FIELD = { title: "標題", name: "名稱", name_en: "英文名稱", subtitle: "副標題", cover: "封面", items: "內容", blocks: "內文", colors: "顏色", app_colors: "顏色", background: "背景", paper: "紙材", overlay: "裝飾層", app_bg: "背景紋理", app_paper: "卡片紙質", frame: "相框", photo_window: "照片框", caption_color: "字色", artist: "作者", artist_en: "作者英文名", author_name: "作者", maker: "品牌", price_text: "售價", shop_url: "販售連結", shop_name: "通路", description: "介紹", spec: "規格", tags: "標籤", cities: "城市", starts_at: "上架時間", ends_at: "下架時間", featured: "精選", review_note: "退回原因", value: "設定", published: "發布", active: "啟用", note: "備註", style: "字型", issue_id: "期數", intro: "前言", accent: "主色", url: "連結", photo2: "圖片", photo3: "圖片", photo4: "圖片", days: "天數", data: "內容", display_name: "名稱" };
const H_CONFIG = { flags: "功能開關", links: "連結", notice: "通知條", seasonal: "季節限定色", donate: "贊助", zine: "Zine 頁面", mise: "選物頁面", pages: "頁面文案", pages_draft: "頁面文案草稿" };
function histLine(h) {
  if (h.action === "insert") return "新增";
  if (h.action === "delete") return "刪除";
  const st = h.status_from !== h.status_to && h.status_to ? ({ published: "上架", draft: h.status_from === "published" ? "下架" : "改回草稿", review: "送審", rejected: "退回" }[h.status_to] || "") : "";
  const f = [...new Set((h.changed || []).map(k => H_FIELD[k]).filter(Boolean))];
  return [st, f.length ? "改了" + f.slice(0, 5).join("、") + (f.length > 5 ? "…" : "") : ""].filter(Boolean).join("，") || "更新";
}
const histTitle = h => h.table_name === "app_config" ? H_CONFIG[h.row_id] || h.row_id : h.title || h.row_id;
const H_COLS = "id,at,actor,action,table_name,row_id,title,changed,status_from,status_to";
let histF = "";
async function renderHistory() {
  const vw = viewNo;
  let q = sb.from("admin_history").select(H_COLS).order("id", { ascending: false }).limit(200);
  if (histF) q = histF === "del" ? q.eq("action", "delete") : q.eq("table_name", histF);
  const { data, error } = await T(q);
  if (vw !== viewNo) return;
  if (error) { $("app").innerHTML = needV3(error) ? v21Message("修改紀錄") : box("修改紀錄讀不出來", esc(error.message)); return; }
  const chip = (k, l) => `<button class="chip ${histF === k ? "on" : ""}" type="button" data-hf="${k}">${l}</button>`;
  $("app").innerHTML = `<h1>修改紀錄</h1><p class="lead">誰在什麼時候改了什麼。改壞了、刪錯了，都能放回那之前的樣子。每一項留最近 30 次，最久一年。</p>
    <div class="fb-tools">${chip("", "全部")}${chip("del", "刪掉的")}${Object.entries(H_TABLE).map(([k, l]) => chip(k, l)).join("")}</div>
    <section class="card scroll-x">${histTable(data, true)}</section>`;
  $$("[data-hf]").forEach(b => b.addEventListener("click", () => { histF = b.dataset.hf; renderHistory(); }));
  bindRestore($("app"), data, () => renderHistory());
}
function histTable(list, full) {
  return list.length ? `<table class="mini"><thead><tr><th>時間</th>${full ? "<th>哪一項</th>" : ""}<th>做了什麼</th><th>誰</th><th></th></tr></thead><tbody>${list.map((h, i) => `<tr><td style="white-space:nowrap;">${esc(fmtTime(h.at))}</td>${full ? `<td><b>${esc(histTitle(h))}</b><br><span class="hint">${esc(H_TABLE[h.table_name] || h.table_name)}</span></td>` : ""}<td>${esc(histLine(h))}</td><td class="hint">${esc(h.actor || "系統")}</td>
      <td style="text-align:right;">${h.action === "insert" ? "" : `<button class="btn soft sm" type="button" data-rs="${i}">${h.action === "delete" ? "放回來" : "回到這之前"}</button>`}</td></tr>`).join("")}</tbody></table>` : `<p class="empty-note">還沒有紀錄。從現在起，每次儲存都會記下來。</p>`;
}
function bindRestore(root, list, after) {
  $$("[data-rs]", root).forEach(b => b.addEventListener("click", async () => {
    const h = list[+b.dataset.rs], del = h.action === "delete";
    if (!await ask(del ? `把「${histTitle(h)}」放回來？` : `把「${histTitle(h)}」改回 ${fmtTime(h.at)} 之前的樣子？`, { body: del ? "會先放回成還沒公開的狀態，看過沒問題再上架。" : "內容會換回去，上架狀態和排程時間不變；正在上架的話，會立刻公開那一版。現在的樣子也會留一份紀錄，還能再換回來。", ok: del ? "放回來" : "改回去" })) return;
    b.disabled = true;
    const { error } = await T(sb.rpc("admin_restore", { p_history_id: h.id }));
    b.disabled = false;
    if (error) return toast("沒有成功：" + error.message, 6000);
    toast(del ? "放回來了" : "改回去了"); refreshBadges(); after(h);
  }));
}
async function openItemHistory(table, id) {
  const { data, error } = await T(sb.from("admin_history").select(H_COLS).eq("table_name", table).eq("row_id", id).order("id", { ascending: false }).limit(30));
  if (error) return toast("讀不到紀錄：" + error.message, 5000);
  const k = tab, d = panel(`<h2>修改紀錄</h2><div class="scroll-x" style="margin-top:12px;">${histTable(data)}</div><div class="dlg-b"><button class="btn dark" type="button" data-close>關閉</button></div>`, true);
  // ask() 用同一個對話框，按下去會先換成確認畫面，做完重新打開這一項
  bindRestore(d, data, () => { draft = gdraft = null; openItem(k, id); });
}

// ---------- 車站修正 ----------
const RAIL_REGION = { taiwan: "台灣", tokyo: "東京", kansai: "大阪・京都", japan: "東京↔關西", seoul: "首爾", sf: "舊金山", nyc: "紐約" };
const RAIL_KIND = {
  rename_station: { l: "站名改了", a: "現在顯示的站名", b: "正確的站名", line: "只改這條線（選填）", keys: ["from", "to"], say: d => `${d.from} 改成 ${d.to}` },
  rename_line: { l: "線名改了", a: "現在顯示的線名", b: "正確的線名", keys: ["from", "to"], say: d => `${d.from} 改成 ${d.to}` },
  same_station: { l: "其實是同一站", a: "站名一", b: "站名二", keys: ["a", "b"], say: d => `${d.a} 和 ${d.b} 可以站內轉乘` },
  not_same_station: { l: "其實是不同站", a: "站名一", b: "站名二（要分開的這一站）", line: "站名二在哪條線（兩站同名時一定要填）", keys: ["a", "b"], say: d => `${d.a} 和 ${d.b} 分成兩站` },
};
const railCache = {};
async function railNames(region) {
  if (railCache[region]) return railCache[region];
  const get = async r => { const x = await fetch(`../rail/${r}.json`); if (!x.ok) throw new Error("讀不到車站資料"); return (await x.json()).lines; };
  const lines = region === "japan" ? [...await get("tokyo"), ...await get("kansai")] : await get(region);
  return railCache[region] = { lines: new Set(lines.map(l => l.n)), st: new Set(lines.flatMap(l => l.st.map(s => s[0]))), on: lines };
}
async function renderRail() {
  const vw = viewNo;
  const { data, error } = await T(sb.from("rail_fixes").select("*").order("id", { ascending: false }));
  if (vw !== viewNo) return;
  if (error) { $("app").innerHTML = box("車站修正讀不出來", needV3(error) ? "請先執行 <b>SUPABASE_ADMIN_V3.sql</b>。" : esc(error.message)); return; }
  const say = f => RAIL_KIND[f.kind] ? RAIL_KIND[f.kind].say(f.data || {}) + (f.data && f.data.line ? `（${f.data.line}）` : "") : f.kind;
  $("app").innerHTML = `<h1>車站修正</h1><p class="lead">有人回報站名錯了、車站改名了，在這裡先修，不用等網站或 App 改版。使用者下次打開選車站就會看到新的。</p>
    <section class="card" id="railForm"></section>
    <div class="bar"><span class="kicker">${data.length} 項，${data.filter(f => f.active).length} 項使用中</span></div>
    <div class="list">${data.map((f, i) => `<article class="card"><div style="display:flex; gap:12px; align-items:center; flex-wrap:wrap;"><div style="flex:1; min-width:200px;"><b>${esc(say(f))}</b><div class="hint">${esc(RAIL_REGION[f.region] || f.region)}，${esc((RAIL_KIND[f.kind] || {}).l || "")}${f.note ? `，${esc(f.note)}` : ""}</div></div>
      <label style="display:flex; gap:6px; align-items:center;"><input type="checkbox" data-ra="${i}" ${f.active ? "checked" : ""}>使用中</label><button class="btn danger" type="button" data-rd="${i}">刪除</button></div></article>`).join("") || `<p class="empty-note">還沒有修正。</p>`}</div>`;
  $$("[data-ra]").forEach(c => c.addEventListener("change", async () => { const { error } = await T(sb.from("rail_fixes").update({ active: c.checked }).eq("id", data[+c.dataset.ra].id)); if (error) { c.checked = !c.checked; return toast("更新失敗：" + error.message, 5000); } toast(c.checked ? "已啟用" : "已停用"); }));
  $$("[data-rd]").forEach(b => b.addEventListener("click", async () => { const f = data[+b.dataset.rd]; if (!await ask("刪除這項修正？", { body: `${say(f)}\n刪除後，車站會回到原始資料的樣子。`, ok: "刪除", danger: true })) return; const { error } = await T(sb.from("rail_fixes").delete().eq("id", f.id)); toast(error ? "刪除失敗：" + error.message : "已刪除"); renderRail(); }));
  railForm({ region: "taiwan", kind: "rename_station", a: "", b: "", line: "", note: "" });
}
function railForm(v) {
  const K = RAIL_KIND[v.kind], inp = (id, l, val, list) => `<div class="field"><label for="${id}">${l}</label><input id="${id}" value="${esc(val)}" ${list ? `list="${list}"` : ""} autocomplete="off"></div>`;
  $("railForm").innerHTML = `<div class="section-head"><h2>新增修正</h2></div><div class="fields">
      <div class="field"><label for="rReg">地區</label><select id="rReg">${Object.entries(RAIL_REGION).filter(([k]) => k !== "japan").map(([k, l]) => `<option value="${k}" ${k === v.region ? "selected" : ""}>${l}</option>`).join("")}</select></div>
      <div class="field"><label for="rKind">哪裡不對</label><select id="rKind">${Object.entries(RAIL_KIND).map(([k, x]) => `<option value="${k}" ${k === v.kind ? "selected" : ""}>${x.l}</option>`).join("")}</select></div>
      ${inp("rA", K.a, v.a, v.kind === "rename_line" ? "rLines" : "rSt")}${inp("rB", K.b, v.b, K.keys[0] === "a" ? "rSt" : "")}${K.line ? inp("rLine", K.line, v.line, "rLines") : ""}${inp("rNote", "備註（只有你看得到）", v.note)}
    </div><datalist id="rSt"></datalist><datalist id="rLines"></datalist><p class="hint" style="margin:8px 0 0;">名稱要和現在 App 顯示的完全一樣，輸入時會跳出名單。</p>
    <div style="margin-top:12px;"><button class="btn go sm" type="button" id="rAdd">加入修正</button></div>`;
  const read = () => ({ region: $("rReg").value, kind: $("rKind").value, a: $("rA").value.trim(), b: $("rB").value.trim(), line: $("rLine") ? $("rLine").value.trim() : "", note: $("rNote").value.trim() });
  railNames(v.region).then(n => { if (!$("rSt")) return; $("rSt").innerHTML = [...n.st].map(x => `<option value="${esc(x)}">`).join(""); $("rLines").innerHTML = [...n.lines].map(x => `<option value="${esc(x)}">`).join(""); }).catch(() => {});
  ["rReg", "rKind"].forEach(id => $(id).addEventListener("change", () => railForm(read())));
  $("rAdd").addEventListener("click", async () => {
    const x = read(), k = RAIL_KIND[x.kind].keys;
    if (!x.a || !x.b) return toast("兩個名稱都要填");
    if (x.a === x.b && !(x.kind === "not_same_station" && x.line)) return toast(x.kind === "not_same_station" ? "兩站同名時，請填是哪條線" : "兩個名稱一樣，不用修正");
    const n = await railNames(x.region).catch(() => null);
    if (n) {
      const known = x.kind === "rename_line" ? n.lines : n.st;
      if (!known.has(x.a)) return toast(`在${RAIL_REGION[x.region]}找不到「${x.a}」，請從名單裡選`, 5000);
      if (k[0] === "a" && !known.has(x.b)) return toast(`在${RAIL_REGION[x.region]}找不到「${x.b}」，請從名單裡選`, 5000);
      if (x.line && !n.lines.has(x.line)) return toast(`找不到「${x.line}」這條線，請從名單裡選`, 5000);
      const on = x.kind === "rename_station" ? x.a : x.b;
      if (x.line && !n.on.some(l => l.n === x.line && l.st.some(s => s[0] === on))) return toast(`「${on}」不在${x.line}上`, 5000);
    }
    const data = { [k[0]]: x.a, [k[1]]: x.b }; if (x.line) data.line = x.line;
    const { error } = await T(sb.from("rail_fixes").insert({ region: x.region, kind: x.kind, data, note: x.note, active: true }));
    if (error) return toast("沒有加入成功：" + error.message, 5000);
    toast("已加入，使用者下次選車站就會看到"); renderRail();
  });
}

// ---------- 連線檢查：用「沒登入的訪客」身分實際讀一次，看到的就是網站和 App 看到的 ----------
const PUB = {   // 網站和 App 讀的欄位（和 index.html、App 的 ContentAPI 一樣）
  sticker_packs: ["貼紙包", "id,name,name_en,artist,artist_en,url,cover,items,sort,featured"], themes: ["主題與外觀", "id,name,name_en,artist,artist_en,background,paper,overlay,colors,kind,app_bg,app_paper,app_colors"], polaroid_frames: ["拍立得相框", "id,name,name_en,artist,artist_en,frame,photo_window,caption_color"],
  zine_articles: ["Zine", "id,title"], mise_items: ["選物", "id,title"], trip_plans: ["旅行提案", "id,title"],
};
async function asVisitor(path) {
  const t0 = performance.now();
  try { const r = await Promise.race([fetch(`${SUPABASE_URL}/rest/v1/${path}`, { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` }, cache: "no-store" }), new Promise((_, no) => setTimeout(() => no(new Error("等太久")), 15000))]); const j = await r.json(); return { ok: r.ok, data: j, ms: Math.round(performance.now() - t0), why: r.ok ? "" : j.message || r.status }; }
  catch (e) { return { ok: false, data: null, ms: 0, why: String(e.message || e) }; }
}
const imgOk = src => new Promise(r => { const i = new Image(), t = setTimeout(() => r(false), 20000); i.onload = () => { clearTimeout(t); r(i.naturalWidth > 0); }; i.onerror = () => { clearTimeout(t); r(false); }; i.src = src; });
const imagesOf = (t, r) => (t === "sticker_packs" ? [r.cover, ...(r.items || []).map(x => x.path)].map(p => urlOf("stickers", p)) : [r.cover, r.photo2, r.photo3, r.photo4, r.background, r.paper, r.overlay, r.app_bg, r.app_paper, r.frame, ...(r.blocks || []).map(b => b.src)].filter(Boolean).map(p => urlOf("content", p))).filter(Boolean);
async function renderHealth() {
  $("app").innerHTML = `<h1>連線檢查</h1><p class="lead">用沒登入的訪客身分，把網站和 App 會讀的東西實際讀一次。每次打開這一頁就會重新檢查，不會改到任何資料。</p><div class="page-act" style="margin-bottom:14px;"><button class="btn soft sm" type="button" id="hAgain">再檢查一次</button></div><div class="list" id="hOut"></div>`;
  $("hAgain").addEventListener("click", renderHealth);
  const out = $("hOut"), LV = { ok: "正常", warn: "注意", bad: "有問題" };
  const sec = title => { const s = document.createElement("section"); s.className = "card"; s.innerHTML = `<h2>${title}</h2><div class="todo-lines"></div>`; out.appendChild(s); return (lv, name, note) => { s.lastElementChild.insertAdjacentHTML("beforeend", `<div class="live-row" style="grid-template-columns:52px minmax(0,1fr);"><span class="lv ${lv}" style="text-align:center;">${LV[lv]}</span><span><b>${esc(name)}</b> <span class="hint">${esc(note || "")}</span></span></div>`); }; };
  const a = sec("內容"), b = sec("圖片"), c = sec("設定"), d = sec("資料庫功能"), e = sec("網站");
  const pics = [];
  await Promise.all(Object.entries(PUB).map(async ([t, [label, cols]]) => {
    const [v, m] = await Promise.all([asVisitor(`${t}?select=${cols}&status=eq.published`), T(sb.from(t).select("*").eq("status", "published"))]);
    const live = (m.data || []).filter(r => phase(r) === "published"); live.forEach(r => imagesOf(t, r).forEach(u => pics.push([label + "「" + (r.title || r.name) + "」", u])));
    if (!v.ok) a("bad", label, `訪客讀不到：${v.why}`);
    else if (v.data.length !== live.length) a("bad", label, `後台有 ${live.length} 個上架中，訪客卻看到 ${v.data.length} 個`);
    else a("ok", label, `${live.length ? `${live.length} 個，訪客都看得到` : "目前沒有上架的內容"}，${v.ms} 毫秒`);
  }));
  const [cfg, ann, rail] = await Promise.all([asVisitor("app_config?select=key,value"), asVisitor("app_announcements?select=version,date,title,items&published=eq.true"), asVisitor("rail_fixes?select=id,region,kind,data&active=eq.true")]);
  const C = cfg.ok ? Object.fromEntries(cfg.data.map(r => [r.key, r.value || {}])) : {};
  c(cfg.ok ? "ok" : "bad", "開關與連結", cfg.ok ? "讀得到" : cfg.why); c(ann.ok ? "ok" : "bad", "更新公告", ann.ok ? `${ann.data.length} 則已發布` : ann.why); c(rail.ok ? "ok" : "bad", "車站修正", rail.ok ? `${rail.data.length} 項使用中` : rail.why);
  if (cfg.ok) {
    const n = C.notice || {}, f = C.flags || {}, live = t => overview && overview.content[t] ? overview.content[t].live : 0;
    if (n.on && n.until && n.until < taipeiToday()) c("warn", "通知條", "還開著，但日期已經過了，使用者看不到"); else c("ok", "通知條", n.on ? `正在顯示：${n.text}` : "關閉中");
    if (f.zine_link !== true && live("zine_articles")) c("warn", "Zine 入口", "有上架的文章，但選單入口還沒打開（開關與連結）");
    if (f.mise_link !== true && live("mise_items")) c("warn", "選物入口", "有上架的商品，但選單入口還沒打開（開關與連結）");
    if (f.zine_link === true && !live("zine_articles")) c("warn", "Zine 入口", "入口打開了，但還沒有上架的文章");
  }
  const rpc = async (name, args, label, sql) => { const r = await T(sb.rpc(name, args)); d(r.error ? (needV3(r.error) ? "warn" : "bad") : "ok", label, r.error ? (needV3(r.error) ? `還沒啟用，要執行 ${sql}` : r.error.message) : "已啟用"); };
  await rpc("my_role", {}, "登入與權限", "SUPABASE_ADMIN_V3.sql"); await rpc("admin_usage", {}, "用量", "SUPABASE_ADMIN_V8.sql"); await rpc("creator_stats", { p_days: 7 }, "作品數據", "SUPABASE_CREATOR_STATS_V12.sql"); await rpc("admin_security_status", {}, "安全狀況", "sql/admin/admin_security_status.sql"); await rpc("admin_overview", {}, "排程、修改紀錄、圖片庫", "SUPABASE_ADMIN_V21.sql");
  try {
    const g = async u => { const r = await fetch(u, { cache: "no-store" }); if (!r.ok) throw new Error(u); return r.text(); };
    const [sw, html] = await Promise.all([g("../sw.js"), g("../index.html")]), v1 = (sw.match(/CACHE = "tabigram-(v\d+)"/) || [])[1], v2 = (html.match(/APP_VERSION = "(v\d+)"/) || [])[1];
    e(v1 && v1 === v2 ? "ok" : "bad", "網站版本", v1 === v2 ? v1 : `兩個檔案的版本不同（${v1}、${v2}），可能只上傳了一部分`);
  } catch (x) { e("warn", "網站版本", "讀不到版本號"); }
  for (const [u, l] of [["../zine/", "Zine 頁面"], ["../mise/", "選物頁面"], ["../plans/", "旅行提案頁面"], ["../highlights/", "亮點頁"]]) { const r = await fetch(u, { cache: "no-store" }).catch(() => ({ ok: false })); e(r.ok ? "ok" : "bad", l, r.ok ? "打得開" : "打不開"); }
  const uniq = [...new Map(pics.map(p => [p[1], p])).values()], bad = [];
  for (let i = 0; i < uniq.length; i += 8) await Promise.all(uniq.slice(i, i + 8).map(async p => { if (!await imgOk(p[1])) bad.push(p); }));
  if (!uniq.length) b("ok", "圖片", "目前沒有上架的圖片"); else if (!bad.length) b("ok", `${uniq.length} 張`, "全部載得到"); else bad.slice(0, 12).forEach(p => b("bad", p[0], "圖片載不到：" + p[1].split("/").slice(-1)[0]));
}

// ---------- 匯出備份 ----------
const BACKUP_TABLES = ["sticker_packs", "themes", "polaroid_frames", "zine_articles", "zine_issues", "mise_items", "trip_plans", "app_config", "app_announcements", "rail_fixes"];
function renderBackup() {
  $("app").innerHTML = `<h1>匯出備份</h1><p class="lead">資料庫用的是免費方案，沒有自動備份。改很多東西之前、或每個月，下載一份留在自己電腦。</p>
    <section class="card"><h2>後台的內容</h2><p class="hint" style="margin:6px 0 14px;">貼紙、主題、相框、Zine、選物、提案、公告、設定、車站修正的所有文字和設定，存成一個檔案。不包含任何使用者資料、創作者名單和合約。</p><button class="btn dark" type="button" id="bk1">下載內容</button></section>
    <section class="card"><h2>圖片</h2><p class="hint" style="margin:6px 0 14px;">內容用到的圖片，一張一張存進你選的資料夾。需要用電腦版的 Chrome 或 Edge。</p><button class="btn soft" type="button" id="bk2" ${window.showDirectoryPicker ? "" : "disabled"}>選資料夾，下載圖片</button><p class="hint" id="bkMsg" style="margin:10px 0 0;">${window.showDirectoryPicker ? "" : "這個瀏覽器不支援，請改用電腦版的 Chrome 或 Edge。"}</p></section>
    <p class="hint" style="margin-top:14px;">使用者的旅程和照片不在這裡，要到 Supabase 後台匯出。</p>`;
  const all = async () => { const o = {}; for (const t of BACKUP_TABLES) { const { data, error } = await T(sb.from(t).select("*")); if (error) throw new Error(`${H_TABLE[t]}：${error.message}`); o[t] = data; } return o; };
  $("bk1").addEventListener("click", async () => { try { const tables = await all(); download(new Blob([JSON.stringify({ made: new Date().toISOString(), site: location.origin, tables }, null, 1)], { type: "application/json" }), `tabigram-content-${taipeiToday()}.json`); toast("已下載"); } catch (e) { toast("沒有匯出成功：" + e.message, 6000); } });
  $("bk2").addEventListener("click", async () => {
    let dir; try { dir = await window.showDirectoryPicker({ mode: "readwrite" }); } catch (e) { return; }
    try {
      const o = await all(), list = [];
      Object.entries(TABLES).forEach(([t]) => o[t].forEach(r => imagesOf(t, r).forEach(u => list.push(u)))); o.zine_issues.forEach(r => [r.cover, r.paper].filter(Boolean).forEach(p => list.push(urlOf("content", p))));
      const pre = `${SUPABASE_URL}/storage/v1/object/public/`, todo = [...new Set(list)].filter(u => u.startsWith(pre)); let ok = 0;
      for (const u of todo) {
        $("bkMsg").textContent = `下載中 ${ok}／${todo.length}`;
        const parts = decodeURIComponent(u.slice(pre.length)).split("/").filter(x => x && x !== ".."); let d = dir;
        for (const p of parts.slice(0, -1)) d = await d.getDirectoryHandle(p, { create: true });
        const r = await fetch(u); if (!r.ok) continue;
        const w = await (await d.getFileHandle(parts[parts.length - 1], { create: true })).createWritable(); await w.write(await r.blob()); await w.close(); ok++;
      }
      $("bkMsg").textContent = ok === todo.length ? `${ok} 張都存好了` : `存了 ${ok} 張，有 ${todo.length - ok} 張載不到`;
    } catch (e) { $("bkMsg").textContent = "沒有完成：" + e.message; }
  });
}
