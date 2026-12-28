// 今天（總覽）、待審核、內容日曆
const KIND_BUCKET = k => k === "stickers" ? "stickers" : "content";
const thumbOf = x => { const p = x.r.cover || x.r.background || x.r.frame || x.r.app_bg; return p ? `<img src="${esc(urlOf(KIND_BUCKET(x.k), p))}" alt="" loading="lazy">` : ""; };
async function renderToday() {
  const vw = viewNo;
  const [all, usage, sec, m, sw] = await Promise.all([allContent(), T(sb.rpc("admin_usage")), T(sb.rpc("admin_security_status")),
    T(sb.from("metrics_daily").select("day,event,count").gte("day", new Date(Date.now() + 8 * 3600e3 - 13 * 864e5).toISOString().slice(0, 10)).in("event", ["dev_day", "signup", "share_save"]).limit(5000)), fetch("../sw.js", { cache: "no-store" }).then(r => r.text()).catch(() => "")]);
  if (vw !== viewNo) return;
  const now = Date.now(), soon = all.filter(x => phase(x.r) === "soon").sort((a, b) => new Date(a.r.starts_at) - new Date(b.r.starts_at)), ending = all.filter(x => phase(x.r) === "published" && x.r.ends_at && new Date(x.r.ends_at) - now < 7 * 864e5);
  const drafts = all.filter(x => x.r.status === "draft" && (!x.r.owner_email || x.r.owner_email === me.email)).sort((a, b) => String(b.r.updated_at).localeCompare(a.r.updated_at)).slice(0, 4);
  const ver = (sw.match(/tabigram-(v\d+)/) || [])[1];
  const days = Array.from({ length: 14 }, (_, i) => new Date(now + 8 * 3600e3 - (13 - i) * 864e5).toISOString().slice(0, 10)), rows = m.data || [];
  const sum = (ev, ds) => rows.filter(r => r.event === ev && ds.includes(r.day)).reduce((a, r) => a + Number(r.count), 0), dau = days.map(d => sum("dev_day", [d])), top = Math.max(1, ...dau);
  // 需要動手的事：只列真的有的
  const todo = [];
  if (badges.review) todo.push(["review", badges.review, "件作品等你審核", "看過沒問題就上架，要改就退回"]);
  if (badges.feedback) todo.push(["feedback", badges.feedback, "則回饋還沒處理", "使用者寫來的問題和建議"]);
  if (ending.length) todo.push(["calendar", ending.length, "項一週內會下架", ending.slice(0, 3).map(x => x.title).join("、")]);
  const u = usage.data;
  if (u) [["storage_bytes", PLAN.storage, "檔案空間"], ["db_bytes", PLAN.db, "資料庫空間"]].forEach(([k, lim, l]) => { const p = Math.round(u[k] / lim * 100); if (p >= 60) todo.push(["server", p + "%", `${l}用掉的比例`, p >= 85 ? "快滿了，要清理或升級方案" : "還夠用，先留意"]); });
  const s = sec.data; if (s && (Number(s.join_fail_24h) > SEC.joinWarn || Number(s.join_locked_users) >= SEC.lockedWarn)) todo.push(["server", Number(s.join_fail_24h), "次猜分享碼失敗", "過去 24 小時，去看看安全狀況"]);
  const groups = Object.values(all.filter(x => phase(x.r) === "published").reduce((o, x) => { (o[x.k] = o[x.k] || { k: x.k, label: x.label, n: 0 }).n++; return o; }, {}));
  const w = ["日", "一", "二", "三", "四", "五", "六"], t = new Date();
  $("app").innerHTML = `<h1>${t.getMonth() + 1} 月 ${t.getDate()} 日，星期${w[t.getDay()]}</h1><p class="lead">${todo.length ? "有幾件事等你看一下。" : "今天沒有等你處理的事。"}${ver ? `網站目前是 ${ver}。` : ""}</p>
    ${me.v21 ? "" : `<div class="note-box calm" style="margin-bottom:14px;">後台的新功能還差一步：到 Supabase 的 SQL Editor 執行 <b>SUPABASE_ADMIN_V21.sql</b>，就會有排程上下架、修改紀錄和圖片庫。其他功能現在就能用。</div>`}
    <div class="two"><div>
      ${todo.length ? `<section class="card"><h2 style="margin-bottom:6px;">等你處理</h2><div class="todo">${todo.map(([k, n, a, b], i) => `<a href="#${k}" class="${i ? "" : "hot"}"><span class="big">${esc(n)}</span><span style="color:inherit; font-size:15px;"><b>${esc(a)}</b><span>${esc(b)}</span></span><span aria-hidden="true">→</span></a>`).join("")}</div></section>` : ""}
      <section class="card"><div class="section-head"><h2>最近 14 天使用的裝置</h2><p>今天 ${dau[13].toLocaleString()}</p></div><div class="cols" style="height:104px;">${dau.map((v, i) => `<span class="c" style="height:${Math.max(1, v / top * 100).toFixed(1)}%" data-tip="${days[i].slice(5).replace("-", "/")}：${v} 台"></span>`).join("")}</div><div class="cols-x"><span>${days[0].slice(5).replace("-", "/")}</span><span>${days[13].slice(5).replace("-", "/")}</span></div>
        <p class="hint" style="margin:12px 0 0;">最近 7 天：註冊 ${sum("signup", days.slice(7)).toLocaleString()} 人，存下或分享卡片 ${sum("share_save", days.slice(7)).toLocaleString()} 次。<a href="#dash">看全部數據</a></p></section>
      ${drafts.length ? `<section class="card"><h2 style="margin-bottom:6px;">還沒完成的草稿</h2>${drafts.map((x, i) => `<a class="live-row" href="#" data-dr="${i}"><span>${esc(x.title)}</span><span class="hint">${esc(x.label)}</span><span class="hint">${esc(fmtTime(x.r.updated_at))}</span></a>`).join("")}</section>` : ""}
    </div><div>
      <section class="card"><h2 style="margin-bottom:6px;">現在上架中</h2>${groups.map(g => `<a class="live-row" href="#${g.k}"><span>${esc(g.label)}</span><span></span><span class="n" style="text-align:right;">${g.n}</span></a>`).join("") || `<p class="empty-note">還沒有上架的內容。</p>`}
        ${overview && overview.waitlist ? `<p class="hint" style="margin:10px 0 0;">有 ${overview.waitlist} 個 Email 登記了主題上架通知。</p>` : ""}</section>
      <section class="card"><div class="section-head"><h2>接下來</h2><p><a href="#calendar">內容日曆</a></p></div>${soon.slice(0, 5).map((x, i) => `<a class="live-row" href="#" data-so="${i}"><span>${esc(x.title)}</span><span class="hint">${esc(x.label)}</span><span class="hint">${esc(fmtTime(x.r.starts_at))}</span></a>`).join("") || `<p class="empty-note">還沒有排程。編輯內容時設定「什麼時候出現」，就會排在這裡。</p>`}</section>
      <section class="card"><h2 style="margin-bottom:10px;">做新的</h2><div style="display:flex; gap:6px; flex-wrap:wrap;">${[["zine", "Zine 文章"], ["mise", "選物"], ["plans", "旅行提案"], ["stickers", "貼紙包"], ["polaroid", "拍立得相框"]].map(([k, l]) => `<button class="btn soft sm" type="button" data-new="${k}">${l}</button>`).join("")}</div><p class="hint" style="margin:12px 0 0;">不知道從哪開始，先看<a href="#samples">版型樣本</a>。</p></section>
    </div></div>`;
  bindTips();
  $$("[data-dr]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); const x = drafts[+a.dataset.dr]; openItem(x.k, x.r.id); }));
  $$("[data-so]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); const x = soon[+a.dataset.so]; openItem(x.k, x.r.id); }));
  $$("[data-new]").forEach(b => b.addEventListener("click", () => openNew(b.dataset.new)));
}
async function openNew(k, preset) {
  draft = gdraft = null; viewNo++; tab = k; history.replaceState(null, "", "#" + k); paintNav();
  if (k === "stickers") { await loadPacks(); openEditor(null, preset); } else { crows = []; await openGEditor(k, null, null, preset); }
}

// ---------- 待審核 ----------
async function renderReview() {
  const vw = viewNo;
  if (!me.v3) { $("app").innerHTML = v3Message("審核"); return; }
  const list = (await allContent()).filter(x => x.r.status === "review").sort((a, b) => String(a.r.submitted_at).localeCompare(b.r.submitted_at));
  if (vw !== viewNo) return;
  $("app").innerHTML = `<h1>待審核</h1><p class="lead">創作者、作家送審的內容，最早送的排最前面。點進去檢查，沒問題就上架，要修改就退回並寫原因。</p>
    <div class="list">${list.map((x, i) => `<article class="card row-card"><span class="thumb ${x.k === "stickers" || x.k === "polaroid" ? "contain" : ""}">${thumbOf(x)}</span>
        <div style="min-width:0;"><div class="pack-name">${esc(x.title)}</div><div class="row-meta">${esc(x.label)}，${esc(x.r.owner_email || "")}，${esc(fmtTime(x.r.submitted_at))} 送審</div></div>
        <div class="pack-actions"><button class="btn dark sm" type="button" data-rv="${i}">檢查</button></div></article>`).join("") || `<section class="card center"><h2>沒有待審核的內容</h2></section>`}</div>`;
  $$("[data-rv]").forEach(b => b.addEventListener("click", () => { const x = list[+b.dataset.rv]; openItem(x.k, x.r.id); }));
}

// ---------- 內容日曆：上架、下架、公告、季節色、Zine 期數、通知條 ----------
let calAt = null;
async function renderCalendar() {
  const vw = viewNo;
  const [all, iss, ann, cfg] = await Promise.all([allContent(), T(sb.from("zine_issues").select("*")), T(sb.from("app_announcements").select("id,version,date,title,published")), T(sb.from("app_config").select("key,value").in("key", ["seasonal", "notice"]))]);
  if (vw !== viewNo) return;
  const C = Object.fromEntries((cfg.data || []).map(r => [r.key, r.value || {}])), key = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`, ev = {};
  const add = (day, cls, text, go) => { if (day) (ev[day] = ev[day] || []).push({ cls, text, go }); };
  all.forEach(x => { const r = x.r; if (r.status !== "published") return; const go = () => openItem(x.k, r.id);
    if (r.starts_at || r.published_at) add(key(new Date(r.starts_at || r.published_at)), "s", x.title, go); if (r.ends_at) add(key(new Date(r.ends_at)), "e", x.title + " 結束", go); });
  (iss.data || []).filter(x => x.published).forEach(x => add(x.starts_on, "s", "Zine " + issueLabel(x), () => showTab("zine")));
  (ann.data || []).filter(x => x.published).forEach(x => add(x.date, "", "公告 " + (x.title || x.version), () => showTab("announce")));
  ((C.seasonal || {}).list || []).filter(x => x.on).forEach(x => { add(x.starts_on, "s", "季節色 " + x.name, () => showTab("seasonal")); add(x.ends_on, "e", x.name + " 結束", () => showTab("seasonal")); });
  if (C.notice && C.notice.on) add(C.notice.until, "e", "通知條結束", () => showTab("announce"));
  const t = new Date(); calAt = calAt || new Date(t.getFullYear(), t.getMonth(), 1);
  const y = calAt.getFullYear(), mo = calAt.getMonth(), start = new Date(y, mo, 1 - new Date(y, mo, 1).getDay()), n = Math.ceil((new Date(y, mo, 1).getDay() + new Date(y, mo + 1, 0).getDate()) / 7) * 7, acts = [];
  $("app").innerHTML = `<h1>內容日曆</h1><p class="lead">什麼時候上架、什麼時候結束，一眼看完。點一下就能去改。</p>
    <div class="bar" style="margin-top:0;"><h2>${y} 年 ${mo + 1} 月</h2><div style="display:flex; gap:6px;"><button class="btn soft sm" type="button" data-cm="-1">← 上個月</button><button class="btn soft sm" type="button" data-cm="0">這個月</button><button class="btn soft sm" type="button" data-cm="1">下個月 →</button></div></div>
    <div class="cal">${["日", "一", "二", "三", "四", "五", "六"].map(d => `<div class="dow">${d}</div>`).join("")}${Array.from({ length: n }, (_, i) => { const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i), k = key(d);
      return `<div class="d ${d.getMonth() !== mo ? "out" : ""} ${k === key(t) ? "now" : ""}"><b>${d.getDate()}</b>${(ev[k] || []).map(e => `<a class="ev ${e.cls}" href="#" data-ev="${acts.push(e.go) - 1}" title="${esc(e.text)}">${esc(e.text)}</a>`).join("")}</div>`; }).join("")}</div>
    <p class="hint" style="margin-top:12px;"><span class="pill star">開始</span> <span class="pill" style="background:var(--grey);">結束</span>　日期用你這台裝置的時區。</p>`;
  $$("[data-cm]").forEach(b => b.addEventListener("click", () => { const k = +b.dataset.cm; calAt = k ? new Date(y, mo + k, 1) : null; renderCalendar(); }));
  $$("[data-ev]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); acts[+a.dataset.ev](); }));
}
