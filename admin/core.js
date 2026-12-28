// Tabigram 後台：設定、共用工具、登入與權限、目錄、對話框、審核流程
// 後台用的是公開金鑰；誰能看、誰能改，全部由資料庫規則（RLS）把關，這裡隱藏按鈕只是方便
const SUPABASE_URL = "https://pjgjxvahhauqluassiuo.supabase.co";
const SUPABASE_KEY = "sb_publishable_6FOfxpsIuTDrJq0BFCAW6w_uzp-IhVX";
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const $ = id => document.getElementById(id);
const $$ = (sel, root) => [...(root || document).querySelectorAll(sel)];
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const urlOf = (bucket, path) => path ? (/^(https?:\/\/|\.\.\/|data:image\/|blob:)/.test(path) ? path : `${SUPABASE_URL}/storage/v1/object/public/${bucket}/${String(path).split("/").map(encodeURIComponent).join("/")}`) : "";
const publicUrl = path => urlOf("stickers", path);
// 放進 style="…url('…')" 的網址：把引號、括號、角括號等編碼掉，避免有人改資料庫塞程式碼進來
const cssUrl = u => `url('${String(u || "").replace(/[\s"'()<>&\\]/g, c => "%" + c.charCodeAt(0).toString(16).toUpperCase().padStart(2, "0"))}')`;
const safeColor = (c, d) => /^#[0-9a-f]{6}$/i.test(String(c || "")) ? c : d;
const safeNum = (n, d) => { const x = Number(n); return Number.isFinite(x) ? Math.max(0, Math.min(1, x)) : d; };
const slugify = s => String(s || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
const p2 = n => String(n).padStart(2, "0");
const fmtTime = t => { if (!t) return ""; const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()} ${p2(d.getHours())}:${p2(d.getMinutes())}`; };
const taipeiToday = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);

let user = null, me = { admin: false, email: "", creator: null, v3: true, v21: false }, tab = "", booted = false, overview = null;
let packs = [], draft = null, gdraft = null;

function toast(msg, ms = 2600) {
  const t = $("toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), ms);
}
// 每個請求最多等 20 秒：網路卡住時不會整頁像當機一樣沒反應
function T(p, ms = 20000) {
  return Promise.race([Promise.resolve(p).catch(e => ({ data: null, error: { message: String(e && e.message || e) } })),
    new Promise(r => setTimeout(() => r({ data: null, error: { message: "連線逾時，請檢查網路後重新整理" } }), ms))]);
}
const needV3 = err => err && /does not exist|schema cache|my_role|Could not find/i.test(err.message || "");
const box = (title, body, btn = "") => `<section class="card center"><h1>${title}</h1><p>${body}</p>${btn}</section>`;
function v3Message(what) { return box(`還沒開啟${esc(what)}`, "請先在 Supabase 的 SQL Editor 執行 <b>SUPABASE_ADMIN_V3.sql</b>，再重新整理這一頁。"); }
// 需要 V21 的功能：還沒執行 SQL 時說清楚要做什麼，其他功能照常
function v21Message(what) { return box(esc(what), "這一頁要先在 Supabase 的 SQL Editor 執行 <b>SUPABASE_ADMIN_V21.sql</b>。沒有執行也不影響其他頁面。"); }

// ---------- 對話框（取代瀏覽器內建的 confirm／prompt）----------
// ask("標題") → true／false；ask("標題", { input: "欄位名稱" }) → 文字或 null
function ask(title, o = {}) {
  const d = $("dlg"); d.className = "dlg";
  return new Promise(res => {
    d.innerHTML = `<h2>${esc(title)}</h2>${o.body ? `<p>${esc(o.body)}</p>` : ""}${o.input ? `<div class="field"><label for="dlgIn">${esc(o.input)}</label><textarea id="dlgIn">${esc(o.value || "")}</textarea></div>` : ""}
      <div class="dlg-b"><button class="btn soft" type="button" value="">${esc(o.no || "取消")}</button><button class="btn ${o.danger ? "danger" : "dark"}" type="button" value="1">${esc(o.ok || "確定")}</button></div>`;
    // 按下就生效，不等瀏覽器的 close 通知（會慢半拍）；上一個視窗晚到的 close（這時新視窗還開著）不算
    const fin = v => { d.removeEventListener("close", shut); if (d.open) d.close(); res(v); }, shut = () => { if (!d.open) fin(o.input ? null : false); };
    $$("button", d).forEach(b => b.addEventListener("click", () => fin(b.value ? (o.input ? $("dlgIn").value : true) : o.input ? null : false)));
    d.addEventListener("close", shut);
    d.showModal(); (o.input ? $("dlgIn") : $$("button", d)[o.danger ? 0 : 1]).focus();
  });
}
// 內容比較多的面板（修改紀錄、圖片細節、搜尋）
function panel(html, wide) { const d = $("dlg"); d.className = "dlg" + (wide ? " wide" : ""); d.innerHTML = html; $$("[data-close]", d).forEach(b => b.addEventListener("click", () => d.close())); if (!d.open) d.showModal(); return d; }
document.addEventListener("click", e => { if (e.target === $("dlg")) $("dlg").close(); });

// ---------- 目錄：五組 ----------
const NAV = [
  { g: "today", label: "今天", items: [
    { k: "today", label: "總覽", admin: true }, { k: "review", label: "待審核", admin: true, badge: "review" }, { k: "calendar", label: "內容日曆", admin: true }, { k: "mystats", label: "作品數據", creator: true }] },
  { g: "content", label: "內容", items: [
    { k: "zine", label: "Zine", perm: "can_zine" }, { k: "mise", label: "選物", perm: "can_mise" }, { k: "plans", label: "旅行提案", perm: "can_plans" }, { k: "media", label: "圖片庫", admin: true }] },
  { g: "design", label: "版型", items: [
    { k: "stickers", label: "貼紙包", perm: "can_stickers" }, { k: "themes", label: "分享卡主題", perm: "can_themes" }, { k: "seasonal", label: "季節限定色", admin: true }, { k: "polaroid", label: "拍立得相框", perm: "can_polaroid" },
    { k: "appthemes", label: "App 外觀", perm: "can_themes" }, { k: "samples", label: "版型樣本", any: true }] },
  { g: "site", label: "網站與 App", items: [
    { k: "announce", label: "公告與通知", admin: true }, { k: "pages", label: "頁面文案", admin: true }, { k: "settings", label: "開關與連結", admin: true }, { k: "rail", label: "車站修正", admin: true }, { k: "health", label: "連線檢查", admin: true }, { k: "shop", label: "商店（示意）", admin: true }] },
  { g: "people", label: "人與數據", items: [
    { k: "dash", label: "使用數據", admin: true }, { k: "stats", label: "作品數據", admin: true }, { k: "server", label: "安全與用量", admin: true }, { k: "feedback", label: "意見回饋", admin: true, badge: "feedback" },
    { k: "creators", label: "創作者", admin: true }, { k: "agreement", label: "合約", admin: true }, { k: "history", label: "修改紀錄", admin: true }, { k: "backup", label: "匯出備份", admin: true }] },
];
let nav = [];
const badges = { review: 0, feedback: 0 };
const navItem = k => nav.flatMap(g => g.items).find(x => x.k === k);
function buildNav() {
  nav = NAV.map(g => ({ ...g, items: g.items.filter(t => me.admin ? !t.creator : (t.any || t.creator || (t.perm && me.creator && me.creator[t.perm]))) })).filter(g => g.items.length);
  $("desk").classList.remove("solo");
  ["side", "dock", "subnav"].forEach(id => { $(id).hidden = false; });
  $("findBtn").hidden = !me.admin;
  paintNav();
}
function paintNav() {
  const g = nav.find(x => x.items.some(i => i.k === tab)) || nav[0]; if (!g) return;
  const num = t => t.badge && badges[t.badge] ? `<span class="n hot">${badges[t.badge]}</span>` : "";
  if (navItem(tab)) document.title = `${navItem(tab).label}｜Tabigram 後台`;
  const cur = k => k === tab ? ` class="on" aria-current="page"` : "";
  $("side").innerHTML = `<a class="brand" href="#${nav[0].items[0].k}"><span class="ring" aria-hidden="true"></span><b>Tabigram</b><small>後台</small></a>`
    + nav.map(x => `<div class="toc"><div class="toc-h">${x.label}</div>${x.items.map(t => `<a href="#${t.k}"${cur(t.k)}>${t.label}<i></i>${num(t)}</a>`).join("")}</div>`).join("");
  $("subnav").innerHTML = g.items.map(t => `<a href="#${t.k}"${cur(t.k)}>${t.label}</a>`).join("");
  $("subnav").hidden = g.items.length < 2;
  $("dock").innerHTML = nav.map(x => `<a href="#${x.items[0].k}" class="${x === g ? "on" : ""}">${x.label}${x.items.some(t => t.badge && badges[t.badge]) ? `<span class="dot" aria-label="有待處理"></span>` : ""}</a>`).join("");
  const on = $("subnav").querySelector(".on"); if (on) $("subnav").scrollLeft = on.offsetLeft - 60;
}
async function refreshBadges() {
  if (!me.admin) return;
  const r = await T(sb.rpc("admin_overview"));
  if (!r.error && r.data) {
    me.v21 = true; overview = r.data;
    badges.review = Object.values(overview.content).reduce((a, c) => a + c.review, 0); badges.feedback = overview.feedback_open;
  } else {
    const count = async (t, f) => { const { count: n, error } = await T(f(sb.from(t).select("id", { count: "exact", head: true }))); return error ? 0 : n || 0; };
    badges.review = (await Promise.all(Object.keys(TABLES).map(t => count(t, q => q.eq("status", "review"))))).reduce((a, b) => a + b, 0);
    badges.feedback = await count("feedback", q => q.eq("handled", false));
  }
  paintNav();
}

// ---------- 每一頁 ----------
const PAGES = {
  today: () => renderToday(), calendar: () => renderCalendar(), review: () => renderReview(), mystats: () => renderMyStats(), stats: () => renderMyStats(),
  zine: () => renderContentList("zine"), mise: () => renderContentList("mise"), plans: () => renderContentList("plans"), media: () => renderMedia(),
  stickers: async () => { const v = viewNo; await loadPacks(); if (v === viewNo) renderList(); }, themes: () => renderContentList("themes"), appthemes: () => renderContentList("appthemes"), polaroid: () => renderContentList("polaroid"),
  seasonal: () => renderSettings("seasonal"), samples: () => renderSamples(), announce: () => renderAnnounce(), pages: () => renderPages(), settings: () => renderSettings("settings"),
  rail: () => renderRail(), health: () => renderHealth(), shop: () => renderShop(), dash: () => renderDash(), server: () => renderServer(),
  feedback: async () => { const v = viewNo; await loadFeedback(); if (v === viewNo) renderFeedback(); }, creators: () => renderCreators(), agreement: () => renderAgreementAdmin(), history: () => renderHistory(), backup: () => renderBackup(),
};
// 設定類的頁面（公告、文案、開關…）：改過還沒存的那一塊會記在 data-dirty
const SET_TABS = ["announce", "settings", "seasonal", "pages", "rail"];
const formDirty = () => SET_TABS.includes(tab) && !!document.querySelector("#app [data-dirty]");
const cleanForm = el => { const x = el && el.closest("[data-dirty]"); if (x) x.removeAttribute("data-dirty"); };
function isDirty() { return !!((draft && hasUnsaved()) || (gdraft && gdraft.dirty) || formDirty()); }
const leave = async () => !isDirty() || await ask("還沒儲存，要離開嗎？", { body: "離開後，這次改的內容不會留下。", ok: "離開", no: "繼續編輯" });
let tabRun = 0, viewNo = 0;   // viewNo：換頁就加一；慢回來的資料看到號碼不同，就不要蓋掉新的畫面
async function showTab(k, force) {
  if (!force && !await leave()) { history.replaceState(null, "", "#" + tab); return; }
  if (!navItem(k)) k = nav[0].items[0].k;
  draft = null; gdraft = null; tab = k;
  if (location.hash !== "#" + k) history.replaceState(null, "", "#" + k);
  paintNav();
  const run = ++tabRun; viewNo++;
  $("app").innerHTML = `<div class="skeleton"></div>`; window.scrollTo(0, 0);
  try { await PAGES[k](); }
  catch (e) { if (run === tabRun) $("app").innerHTML = box("這一頁讀不出來", esc(e && e.message || e), `<button class="btn soft" type="button" onclick="location.reload()">重新整理</button>`); }
}
window.addEventListener("hashchange", () => { const k = location.hash.slice(1); if (me.ready && k !== tab) showTab(k); });
// 再點一次目前這一頁：從編輯畫面回到清單
document.addEventListener("click", e => { const a = e.target.closest && e.target.closest(".side a, .subnav a, .dock a"); if (a && a.hash === "#" + tab && (draft || gdraft)) { e.preventDefault(); showTab(tab); } });
window.addEventListener("beforeunload", e => { if (isDirty()) { e.preventDefault(); e.returnValue = ""; } });
// 設定類頁面：任何欄位改了就記得提醒
document.addEventListener("input", e => { if (SET_TABS.includes(tab) && e.target.closest("#app") && !e.target.closest(".fb-tools")) (e.target.closest("section") || $("app").firstElementChild).dataset.dirty = "1"; });

// ---------- 登入與權限 ----------
async function start() {
  $("signOutBtn").addEventListener("click", async () => { if (!await leave()) return; draft = gdraft = null; $("app").innerHTML = ""; await T(sb.auth.signOut(), 8000); location.reload(); });
  $("findBtn").addEventListener("click", openFind);
  document.addEventListener("keydown", e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && me.admin) { e.preventDefault(); openFind(); } });
  // 登入事件裡不要直接呼叫 Supabase（會卡住），等事件處理完再開始
  sb.auth.onAuthStateChange(ev => { if (ev === "SIGNED_IN" && !user) setTimeout(boot, 0); });
  $("desk").classList.add("solo");
  await boot().catch(e => { booted = false; renderMessage("出了點問題", String(e && e.message || e)); });
}
async function boot() {
  if (booted) return;
  booted = true;
  const { data } = await T(sb.auth.getSession());
  user = data && data.session ? data.session.user : null;
  if (!user) { booted = false; return renderSignIn(); }
  $("who").hidden = false;
  $("whoName").textContent = (user.user_metadata && (user.user_metadata.full_name || user.user_metadata.name)) || user.email || "";
  const r = await T(sb.rpc("my_role"));
  if (r.error) {
    // 還沒執行第三版 SQL：退回舊的管理員檢查
    const a = await T(sb.rpc("is_app_admin"));
    if (a.error) return renderMessage("連不上資料庫", "請檢查網路後重新整理。一直不行的話，可能是資料庫暫停了，到 Supabase 後台看一下。");
    me = { admin: !!a.data, email: (user.email || "").toLowerCase(), creator: null, v3: false };
  } else me = { admin: !!r.data.admin, email: r.data.email, creator: r.data.creator, v3: true, agreement: r.data.agreement || null, signed: r.data.signed !== false };
  if (!me.admin && !me.creator) return renderMessage("這個帳號沒有權限", `目前登入的是 ${me.email || "（沒有 Email）"}。創作者請把這個 Email 給 Tabigram 管理員加入名單；管理員請換成管理員的帳號登入。`);
  // 創作者：有生效的合約但還沒簽，先簽署
  if (!me.admin && me.agreement && !me.signed) {
    const { count } = await T(sb.from("creator_signatures").select("id", { count: "exact", head: true }).eq("email", me.email));
    me.signedBefore = (count || 0) > 0;
    return renderSignAgreement();
  }
  if (!me.admin && me.v3 && !$("myAgBtn")) { const b = document.createElement("button"); b.className = "btn soft sm"; b.id = "myAgBtn"; b.type = "button"; b.textContent = "我的授權合約"; b.addEventListener("click", showMyAgreement); $("who").insertBefore(b, $("signOutBtn")); }
  buildNav(); me.ready = true;
  if (me.admin) await refreshBadges();
  else me.v21 = !(await T(sb.from("sticker_packs").select("starts_at").limit(1))).error;
  await showTab(location.hash.slice(1), true);
}
function renderSignIn() {
  $("app").innerHTML = box("Tabigram 後台", "管理員和受邀的創作者、作家，用 Tabigram 的帳號登入。創作者只看得到自己的內容：存草稿、送審，由管理員發布。",
    `<button class="btn go" type="button" id="googleBtn">使用 Google 帳號登入</button><p class="hint" style="margin-top:18px;">用 Email 密碼註冊的帳號：先到 <a href="../">Tabigram</a> 登入，再回到這一頁。</p>`);
  $("googleBtn").addEventListener("click", () => sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + location.pathname } }));
}
function renderMessage(title, body) { $("app").innerHTML = box(esc(title), esc(body), `<a class="btn soft" href="../">回到 Tabigram</a>`); }

// ---------- 找東西（⌘K）----------
const TABLES = { sticker_packs: ["stickers", "貼紙包"], themes: ["themes", "分享卡主題"], polaroid_frames: ["polaroid", "拍立得相框"], zine_articles: ["zine", "Zine"], mise_items: ["mise", "選物"], trip_plans: ["plans", "旅行提案"] };
const kindOf = (t, r) => t === "themes" && r.kind === "app" ? ["appthemes", "App 外觀"] : TABLES[t];
async function allContent(cols) {
  const res = await Promise.all(Object.keys(TABLES).map(t => T(sb.from(t).select("*"))));
  return res.flatMap((r, i) => (r.data || []).map(row => { const t = Object.keys(TABLES)[i], [k, label] = kindOf(t, row); return { t, k, label, r: row, title: row.title || row.name || row.id }; }));
}
async function openFind() {
  const d = panel(`<div class="field" style="margin:0;"><input class="find-q" id="fq" placeholder="找頁面、文章、貼紙、選物…" autocomplete="off" aria-label="搜尋"></div><div class="find-list" id="fl"></div>`);
  let items = nav.flatMap(g => g.items.map(t => ({ title: t.label, label: g.label, go: () => showTab(t.k) }))), sel = 0, shown = [];
  const paint = () => {
    const q = $("fq").value.trim().toLowerCase();
    shown = items.filter(x => !q || (x.title + " " + x.label + " " + (x.more || "")).toLowerCase().includes(q)).slice(0, 12); sel = Math.min(sel, Math.max(0, shown.length - 1));
    $("fl").innerHTML = shown.map((x, i) => `<a href="#" data-i="${i}" class="${i === sel ? "on" : ""}">${esc(x.title)}<span>${esc(x.label)}</span></a>`).join("") || `<p class="empty-note">沒有找到。</p>`;
    $$("[data-i]", $("fl")).forEach(a => a.addEventListener("click", e => { e.preventDefault(); pick(+a.dataset.i); }));
  };
  const pick = i => { const x = shown[i]; if (!x) return; d.close(); x.go(); };
  $("fq").addEventListener("input", () => { sel = 0; paint(); });
  $("fq").addEventListener("keydown", e => { if (e.isComposing) return; if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(0, Math.min(shown.length - 1, sel + (e.key === "ArrowDown" ? 1 : -1))); paint(); } else if (e.key === "Enter") { e.preventDefault(); pick(sel); } });
  paint(); $("fq").focus();
  const all = await allContent();
  items = items.concat(all.map(x => ({ title: x.title, label: x.label, more: [x.r.id, x.r.author_name, x.r.maker, x.r.artist, x.r.code].join(" "), go: () => openItem(x.k, x.r.id) })));
  if ($("fl")) paint();
}
// 直接打開某一筆的編輯畫面
async function openItem(k, id) {
  if (!await leave()) return;
  draft = gdraft = null; viewNo++; tab = k; history.replaceState(null, "", "#" + k); paintNav();
  if (k === "stickers") { await loadPacks(); openEditor(id); } else { crows = []; await openGEditor(k, id); }
}

// ---------- 審核狀態與排程 ----------
const STATUS = { draft: "草稿", review: "審核中", published: "上架中", rejected: "退回修改" };
function phase(r) { const n = Date.now(); if (r.status !== "published") return r.status || "draft"; if (r.starts_at && new Date(r.starts_at) > n) return "soon"; if (r.ends_at && new Date(r.ends_at) <= n) return "over"; return "published"; }
function statusPill(r) {
  const s = typeof r === "string" ? r : phase(r);
  if (s === "soon") return `<span class="pill soon">${esc(fmtTime(r.starts_at))} 上架</span>`;
  if (s === "over") return `<span class="pill">${esc(fmtTime(r.ends_at))} 已結束</span>`;
  return `<span class="pill ${s === "published" ? "on" : s}">${STATUS[s] || "草稿"}</span>${s === "published" && r.ends_at ? `<span class="pill">到 ${esc(fmtTime(r.ends_at))}</span>` : ""}`;
}
function statusLead(d) {
  if (me.admin) {
    if (d.status === "review") return "創作者送審了：沒問題就上架；要修改就退回並寫原因。";
    if (d.status === "published") return "上架中：儲存後，網站和 App 會更新。";
    return "還沒公開，只有後台看得到。";
  }
  if (d.status === "review") return "已送出審核，等管理員發布。還可以修改，改完再送一次。";
  if (d.status === "rejected") return "管理員退回了，看一下原因，改好再送審。";
  if (d.status === "published") return "已上架。要修改的話，請管理員先下架。";
  return "草稿只有你和管理員看得到。完成後按「送出審核」。";
}
function workflowButtons(d) {
  if (me.admin) return `<button class="btn soft sm" type="button" data-save="">儲存</button>
      ${d.status === "review" ? `<button class="btn danger" type="button" data-reject="1">退回</button>` : ""}
      ${d.status === "published" ? `<button class="btn soft sm" type="button" data-save="draft">下架</button>` : `<button class="btn go sm" type="button" data-save="published">儲存並上架</button>`}`;
  if (d.status === "published") return "";
  return `<button class="btn soft sm" type="button" data-save="draft">存成草稿</button><button class="btn go sm" type="button" data-save="review">送出審核</button>`;
}
function bindWorkflow(saveFn) {
  $$("[data-save]").forEach(b => b.addEventListener("click", () => saveFn(b.dataset.save || null)));
  const rj = document.querySelector("[data-reject]");
  if (rj) rj.addEventListener("click", async () => { const note = await ask("退回給創作者", { input: "原因（創作者會看到）", ok: "退回" }); if (note != null) saveFn("rejected", note.trim()); });
}
const localInput = t => { if (!t) return ""; const d = new Date(t); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`; };
// 編輯畫面最下面：排程、修改紀錄、複製、刪除（貼紙包和其他內容共用）
function extrasHtml(d) {
  if (d.isNew && !me.admin) return "";
  const canDel = !d.isNew && (me.admin || ["draft", "rejected"].includes(d.status));
  return `${me.admin ? `<section class="card section"><div class="section-head"><h2>什麼時候出現</h2><p>空白就是按下上架後馬上出現、一直留著</p></div>
      ${me.v21 ? `<div class="fields"><div class="field"><label for="xStart">開始</label><input type="datetime-local" id="xStart" value="${localInput(d.starts_at)}"></div><div class="field"><label for="xEnd">結束</label><input type="datetime-local" id="xEnd" value="${localInput(d.ends_at)}"></div></div>
      <p class="hint" style="margin:8px 0 0;">用你這台裝置的時區。設好時間後仍要按「上架」；時間到了，網站和 App 會自己出現、自己消失。</p>` : `<p class="hint" style="margin:0;">執行 SUPABASE_ADMIN_V21.sql 後，就可以排時間上架、下架。</p>`}</section>` : ""}
    ${!d.isNew ? `<div class="page-act" style="display:flex; gap:6px; margin-top:14px; flex-wrap:wrap;">${me.admin && me.v21 ? `<button class="btn soft sm" type="button" id="xHist">修改紀錄</button>` : ""}${me.v21 ? `<button class="btn soft sm" type="button" id="xCopy">複製一份</button>` : ""}<span class="sp"></span>${canDel ? `<button class="btn danger" type="button" id="xDel">刪除</button>` : ""}</div>` : ""}`;
}
function bindExtras(table, d, del, copy) {
  if ($("xDel")) $("xDel").addEventListener("click", del);
  if ($("xCopy")) $("xCopy").addEventListener("click", async () => { if (isDirty() && !await ask("用現在畫面上的內容複製？", { body: "原本那一份還沒存的修改不會存。", ok: "複製" })) return; copy(); toast("已複製成新的草稿，還沒儲存"); });
  if ($("xHist")) $("xHist").addEventListener("click", () => openItemHistory(table, d.id));
  ["xStart", "xEnd"].forEach(id => { if ($(id) && gdraft) $(id).addEventListener("input", () => { gdraft.dirty = true; }); });
}
// 換掉、刪掉的圖一律先留著：可能和複製的那份共用，修改紀錄也要用。沒用到的在「圖片庫」一次清
function readSchedule(d) {
  if (!$("xStart")) return;
  const iso = v => v ? new Date(v).toISOString() : null;
  if (localInput(d.starts_at) !== $("xStart").value) d.starts_at = iso($("xStart").value);
  if (localInput(d.ends_at) !== $("xEnd").value) d.ends_at = iso($("xEnd").value);
}
const scheduleRow = d => me.admin && me.v21 ? { starts_at: d.starts_at || null, ends_at: d.ends_at || null } : {};
const badSchedule = d => d.starts_at && d.ends_at && new Date(d.ends_at) <= new Date(d.starts_at);
const savedMsg = (next, d) => next === "published" && phase({ ...d, status: "published" }) === "soon" ? `已排好，${fmtTime(d.starts_at)} 出現` : next === "published" && d.kind === "plans" && d.code ? `已上架，提案代碼 ${d.code}` : { published: "已上架，重新打開網站或 App 就看得到", review: "已送出審核", rejected: "已退回給創作者", draft: "已存成草稿" }[next] || "已儲存";
const deleteBody = () => me.v21 && me.admin ? "會從網站和 App 消失。之後可以在「修改紀錄」放回來。" : "會從網站和 App 消失，而且沒辦法自己復原。";

// ---------- 還沒存的內容先留在這台裝置（當機、關掉分頁都不怕）----------
const stashKey = (kind, id) => `tg-adm-draft:${kind}:${id || "new"}`;
const stashClean = d => JSON.stringify(d, (k, v) => ["files", "removed", "dirty", "_file", "_preview", "_warn", "blob", "preview", "snap", "kept"].includes(k) ? undefined : v);
function stash(d) { clearTimeout(stash._t); stash._t = setTimeout(() => { if (gdraft === d) try { localStorage.setItem(stashKey(d.kind, d.isNew ? "" : d.id), JSON.stringify({ at: Date.now(), base: d.updated_at || "", d: stashClean(d) })); } catch (e) {} }, 700); }
function stashDrop(kind, id) { clearTimeout(stash._t); try { localStorage.removeItem(stashKey(kind, id)); } catch (e) {} }
function stashGet(kind, id) { try { const x = JSON.parse(localStorage.getItem(stashKey(kind, id)) || "null"); return x && Date.now() - x.at < 14 * 864e5 ? x : null; } catch (e) { return null; } }

const download = (blob, name) => { const a = document.createElement("a"), u = URL.createObjectURL(blob); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 10000); };
function bindTips() {
  const tip = $("tip");
  $$("[data-tip]").forEach(el => {
    el.addEventListener("mousemove", e => { tip.textContent = el.dataset.tip; tip.style.display = "block"; tip.style.left = e.clientX + "px"; tip.style.top = e.clientY + "px"; });
    el.addEventListener("mouseleave", () => { tip.style.display = "none"; });
  });
}
