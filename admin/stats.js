// 使用數據、作品數據、安全與用量
let dashDays = 30;
// ===== 數據代號 → 中文（中英並列顯示：中文在前、原始代號小字在後）=====
const EVENT_ZH = {
  open: "打開 App", dev_day: "每天使用的裝置", ret: "回訪", lang: "語言", landing_view: "看到入口頁", landing_cta: "按入口頁按鈕",
  inapp_guide: "LINE／IG 內建瀏覽器提醒", signup: "註冊", login: "登入", first_item: "第一次加行程", trip_new: "建立旅程",
  item_add: "新增行程卡片", csv_import: "試算表匯入", rail_pick: "選車站", timetable: "查台鐵／高鐵班次", train_pick: "選一班車",
  map_open: "打開地圖", share_open: "打開分享卡", share_save: "儲存／分享卡片", share_warn: "分享前的個資提醒", daylist_card: "Timetable 分享卡",
  sticker_use: "貼上貼紙", sticker_collect: "收藏貼紙包", jam_open: "打開果醬派對", memories_open: "打開旅程回憶", checkin: "按「我到了」",
  a2hs: "加到主畫面", whatsnew: "看更新公告", notice: "後台通知", sync_fail: "同步失敗", js_error: "程式出錯", offline_open: "離線打開",
  zine_view: "看 Zine 文章", zine_open: "打開 Zine", zine_save: "儲存 Zine 文章", mise_open: "打開選物", mise_view: "看選物商品",
  mise_out: "點「前往購買」", mise_go: "真的前往商店", plan_view: "看旅行提案", plan_use: "用代碼建立旅程", theme_use: "換 App 外觀", theme_card: "用創作者主題", frame_use: "用拍立得相框", plan_card: "產生提案小卡",
  vault_open: "打開旅行憑證", vault_add: "加入憑證", vault_show: "出示憑證", vault_pin: "憑證密碼鎖", reflection_save: "寫即時心得",
  memories_share: "分享完成卡", tape_seal: "封存卡帶", tape_play: "播放卡帶", wish_add: "加入想去清單",
};
const DEV_PLAT = { ios: "iPhone／iPad", android: "Android", desktop: "電腦", mac: "Mac", other: "其他" };
const DEV_MODE = { pwa: "主畫面 App", web: "瀏覽器", inapp: "LINE／IG 內建瀏覽器" };
const DIM_ZH = {
  dev_day: c => { const [p, m] = String(c).split("-"); return DEV_PLAT[p] ? `${DEV_PLAT[p]}・${DEV_MODE[m] || m || ""}` : ""; },
  share_save: { polaroid: "拍立得", transit: "路線圖", flight: "登機證", ferry: "船票", roadtrip: "公路", daylist: "當天行程", memory: "完成卡", countdown: "倒數", stamp: "機場章", route: "路線圖卡" },
  rail_pick: { taiwan: "台灣", tokyo: "東京", osaka: "大阪", kansai: "關西", japan: "日本", seoul: "首爾", korea: "韓國", busan: "釜山", hongkong: "香港", hk: "香港", singapore: "新加坡", bangkok: "曼谷", kyoto: "京都", fukuoka: "福岡", nagoya: "名古屋", sapporo: "札幌" },
  item_add: { spot: "景點／餐飲", transit: "鐵道／地鐵", flight: "航班", roadtrip: "公路旅行", ferry: "船班" },
  map_open: c => { const [app, kind] = String(c).split("_"); const A = { google: "Google 地圖", apple: "Apple 地圖", naver: "NAVER 地圖", kakao: "Kakao 地圖" }; const K = { route: "路線", search: "搜尋", place: "地點" }; return A[app] ? `${A[app]}・${K[kind] || kind || ""}` : ""; },
  lang: { zh: "中文", en: "英文" },
  "—": "（沒有細項）",
};
// 代號 → 中文；對不到就回傳空字串（畫面上只顯示原代號）
function zhOf(map, code) { if (code === "—") return DIM_ZH["—"]; if (!map) return ""; const v = typeof map === "function" ? map(code) : map[code]; return v || ""; }
const EV_LABEL = {
  share_save: "分享卡版型", sticker_use: "貼紙包用量", rail_pick: "選車站的地區", dev_day: "平台與開啟方式", map_open: "地圖", item_add: "新增的行程類型", lang: "語言",
};
async function renderDash() {
  const vw = viewNo;
  if (!me.v3) { $("app").innerHTML = v3Message("數據"); return; }
  const from = new Date(Date.now() + 8 * 3600e3 - (dashDays - 1) * 86400e3).toISOString().slice(0, 10);
  // 分頁讀：資料多的時候不會被截掉
  const rows = [];
  for (let off = 0; off < 200000; off += 1000) {
    const { data, error } = await T(sb.from("metrics_daily").select("day,event,dim,count").gte("day", from).order("day").range(off, off + 999));
    if (error) { $("app").innerHTML = needV3(error) ? v3Message("數據") : `<section class="card center"><p>${esc(error.message)}</p></section>`; return; }
    rows.push(...(data || []));
    if (!data || data.length < 1000) break;
  }
  // 貼紙包代號 → 包名
  const packNames = {};
  try { const { data: packs } = await T(sb.from("sticker_packs").select("id,name")); (packs || []).forEach(p => { packNames[p.id] = p.name; }); } catch (e) {}
  const sum = (ev, dim) => rows.filter(r => r.event === ev && (dim == null || r.dim === dim)).reduce((a, r) => a + Number(r.count), 0);
  if (vw !== viewNo) return;
  const byDim = ev => { const m = {}; rows.filter(r => r.event === ev).forEach(r => { m[r.dim || "—"] = (m[r.dim || "—"] || 0) + Number(r.count); }); return Object.entries(m).sort((a, b) => b[1] - a[1]); };
  const days = []; for (let i = dashDays - 1; i >= 0; i--) days.push(new Date(Date.now() + 8 * 3600e3 - i * 86400e3).toISOString().slice(0, 10));
  const dau = days.map(d => rows.filter(r => r.day === d && r.event === "dev_day").reduce((a, r) => a + Number(r.count), 0));
  const today = dau[dau.length - 1], avg = Math.round(dau.reduce((a, b) => a + b, 0) / dau.length);
  const newDev = sum("ret", "new"), signup = sum("signup"), firstItem = sum("first_item"), shares = sum("share_save");
  const conv = newDev ? (signup / newDev * 100) : 0;
  const maxDau = Math.max(1, ...dau);
  // map 有中文就「中文＋小字代號」，沒有就只顯示原本的字
  const hbars = (list, total, map, codes) => list.length ? `<div class="hbars">${list.slice(0, 10).map(([n, v]) => {
    const zh = zhOf(map, n), showCode = codes !== false && zh && zh !== n;
    const name = zh || n;
    return `<div class="hbar" data-tip="${esc(name)}${showCode ? `（${esc(n)}）` : ""}：${v.toLocaleString()}${total ? `（${(v / total * 100).toFixed(1)}%）` : ""}"><span class="n">${esc(name)}${showCode ? ` <small class="code">${esc(n)}</small>` : ""}</span><span class="t"><i style="width:${(v / list[0][1] * 100).toFixed(1)}%"></i></span><span class="v">${v.toLocaleString()}</span></div>`;
  }).join("")}</div>` : `<div class="empty-note">這段期間還沒有資料</div>`;
  const funnel = [["新裝置", newDev], ["開始排行程", firstItem], ["分享過卡片", shares], ["註冊", signup]];
  const retList = byDim("ret");
  const RET = { new: "新的", d1: "隔天回來", d2_7: "2～7 天內回來", d8_30: "8～30 天內回來", d31: "超過 30 天回來" };
  const retTotal = retList.reduce((a, [, v]) => a + v, 0);
  $("app").innerHTML = `<h1>數據</h1>
    <p class="lead">匿名統計：只有「每天、每種事件幾次」，沒有帳號、裝置代號、IP、位置。事件說明見專案裡的 ANALYTICS.md。</p>
    <div class="fb-tools">${[7, 30, 90].map(n => `<button type="button" class="chip ${dashDays === n ? "on" : ""}" data-days="${n}">最近 ${n} 天</button>`).join("")}<span class="sp" style="flex:1;"></span><button type="button" class="chip" id="dCsv">匯出 CSV</button></div>
    <div class="kpis">
      <div class="kpi"><div class="v">${today.toLocaleString()}</div><div class="l">今天使用的裝置</div><div class="s">${dashDays} 天平均 ${avg.toLocaleString()}</div></div>
      <div class="kpi"><div class="v">${newDev.toLocaleString()}</div><div class="l">新裝置</div><div class="s">最近 ${dashDays} 天</div></div>
      <div class="kpi"><div class="v">${signup.toLocaleString()}</div><div class="l">註冊</div><div class="s">轉換率 ${conv.toFixed(1)}%（註冊 ÷ 新裝置）</div></div>
      <div class="kpi"><div class="v">${shares.toLocaleString()}</div><div class="l">儲存／分享的卡片</div><div class="s">開啟 ${sum("open").toLocaleString()} 次</div></div>
    </div>
    <div class="dash-grid">
      <section class="card chart-card" style="grid-column:1 / -1;"><h2>每天使用的裝置</h2>
        <div class="cols">${dau.map((v, i) => `<span class="c" style="height:${(v / maxDau * 100).toFixed(1)}%" data-tip="${days[i].slice(5).replace("-", "/")}：${v} 台"></span>`).join("")}</div>
        <div class="cols-x"><span>${days[0].slice(5).replace("-", "/")}</span><span>${days[days.length - 1].slice(5).replace("-", "/")}</span></div></section>
      <section class="card chart-card"><h2>漏斗（最近 ${dashDays} 天）</h2>${hbars(funnel.filter(x => true), newDev)}</section>
      <section class="card chart-card"><h2>回訪</h2>${hbars(retList, retTotal, RET)}</section>
      ${["dev_day", "share_save", "sticker_use", "rail_pick", "item_add", "map_open", "lang"].map(ev => `<section class="card chart-card"><h2>${EV_LABEL[ev]}</h2>${hbars(byDim(ev), byDim(ev).reduce((a, [, v]) => a + v, 0), ev === "sticker_use" ? packNames : DIM_ZH[ev])}</section>`).join("")}
      <section class="card chart-card"><h2>穩定度</h2>${hbars([["同步失敗", sum("sync_fail")], ["程式出錯", sum("js_error")], ["離線打開", sum("offline_open")], ["查班次失敗", sum("timetable", "err")]].filter(x => x[1] > 0))}</section>
      <section class="card chart-card"><h2>所有事件</h2>${hbars(Object.entries(rows.reduce((m, r) => (m[r.event] = (m[r.event] || 0) + Number(r.count), m), {})).sort((a, b) => b[1] - a[1]), 0, EVENT_ZH)}</section>
    </div>`;
  $$("[data-days]").forEach(b => b.addEventListener("click", () => { dashDays = +b.dataset.days; renderDash(); }));
  $("dCsv").addEventListener("click", () => {
    const q = v => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
    const csv = "day,event,事件,dim,細項,count\n" + rows.map(r => [r.day, r.event, q(EVENT_ZH[r.event] || ""), q(r.dim), q(r.event === "sticker_use" ? (packNames[r.dim] || "") : zhOf(DIM_ZH[r.event], r.dim)), r.count].join(",")).join("\n");
    download(new Blob(["\uFEFF" + csv], { type: "text/csv" }), `tabigram-metrics-${days[0]}-${days[days.length - 1]}.csv`);
  });
  bindTips();
}
// 安全與用量
function renderServer() {
  $("app").innerHTML = `<h1>安全與用量</h1><p class="lead">有沒有人在亂試分享碼、免費方案還剩多少空間。</p><div id="securityBox"></div><div id="usageBox"></div>`;
  return Promise.all([loadSecurity(), loadUsage()]);
}
// ===== 作品數據：創作者看自己作品的次數（管理員看全部）=====
let statDays = 90;
const STAT_KIND = {
  stickers: { name: "貼紙包", cols: [["sticker_collect", "被收藏"], ["sticker_use", "貼到分享卡"]] },
  zine: { name: "Zine 文章", cols: [["zine_view", "閱讀"], ["zine_save", "儲存"]] },
  mise: { name: "選物", cols: [["mise_view", "瀏覽"], ["mise_out", "點「前往購買」"], ["mise_go", "真的前往商店"]], rate: ["mise_go", "mise_view", "導購率"] },
  themes: { name: "分享卡主題", cols: [["theme_card", "用在分享卡"]] },
  appthemes: { name: "App 外觀", cols: [["theme_use", "套用"]] },
  polaroid: { name: "拍立得相框", cols: [["frame_use", "套用"]] },
  plans: { name: "旅行提案", cols: [["plan_view", "瀏覽"], ["plan_use", "變成旅程"], ["plan_card", "產生分享小卡"]] },
};
async function renderMyStats() {
  const vw = viewNo;
  $("app").innerHTML = `<section class="card center"><p class="hint">讀取中…</p></section>`;
  const { data, error } = await T(sb.rpc("creator_stats", { p_days: statDays }));
  if (vw !== viewNo) return;
  if (error) { $("app").innerHTML = `<section class="card center"><h1>作品數據</h1><p class="hint">${/creator_stats|Could not find|does not exist/i.test(error.message) ? "管理員還沒開啟這個功能（Supabase 執行 <b>SUPABASE_CREATOR_STATS_V10.sql</b>，再執行 <b>V12</b>）。" : esc(error.message)}</p></section>`; return; }
  const works = data.works || [];
  const kinds = Object.keys(STAT_KIND).filter(k => works.some(w => w.kind === k));
  const n = (w, ev) => Number((w.stats || {})[ev] || 0);
  $("app").innerHTML = `<h1>作品數據</h1>
    <p class="lead">${me.admin ? "所有作品" : "你的作品"}被看了幾次、收藏幾次。數字來自匿名統計：只有次數，看不到是誰。使用者關掉「協助改善 Tabigram」或開啟「不要追蹤」時不會被算進來，所以實際人數可能更多。</p>
    <div class="fb-tools">${[[30, "最近 30 天"], [90, "最近 90 天"], [0, "全部"]].map(([d, l]) => `<button type="button" class="chip ${statDays === d ? "on" : ""}" data-sd="${d}">${l}</button>`).join("")}</div>
    ${me.admin && works.length ? creatorsTable(works, n) : ""}
    ${kinds.length ? `<div class="kpis">${kinds.map(k => STAT_KIND[k].cols.map(([ev, l]) => `<div class="kpi"><div class="v">${works.filter(w => w.kind === k).reduce((a, w) => a + n(w, ev), 0).toLocaleString()}</div><div class="l">${esc(STAT_KIND[k].name)}・${esc(l)}</div></div>`).join("")).join("")}</div>
      ${kinds.map(k => {
        const list = works.filter(w => w.kind === k), cols = STAT_KIND[k].cols, max = Math.max(1, ...list.map(w => n(w, cols[0][0])));
        const rate = STAT_KIND[k].rate;
        const rateTxt = w => { const a = n(w, rate[0]), b = n(w, rate[1]); return b ? (a / b * 100).toFixed(1) + "%" : "—"; };
        return `<section class="card" style="overflow-x:auto; margin-top:12px;"><h2 style="margin:0 0 8px;">${esc(STAT_KIND[k].name)}</h2><table class="mini"><thead><tr><th>作品</th>${me.admin ? "<th>創作者</th>" : ""}<th>狀態</th>${cols.map(([ev, l]) => `<th style="text-align:right;">${esc(l)}</th>`).join("")}${rate ? `<th style="text-align:right;" title="${esc(STAT_KIND[k].cols.find(c => c[0] === rate[0])[1])} ÷ ${esc(STAT_KIND[k].cols.find(c => c[0] === rate[1])[1])}">${esc(rate[2])}</th>` : ""}</tr></thead><tbody>
          ${list.map(w => `<tr><td>${esc(w.title || w.id)}</td>${me.admin ? `<td>${esc(ownerLabel(w))}</td>` : ""}<td>${statusPill(w.status)}</td>${cols.map(([ev], i) => `<td style="text-align:right; min-width:110px;">${i === 0 ? `<span class="stat-bar"><i style="width:${(n(w, ev) / max * 100).toFixed(1)}%"></i></span>` : ""}<b>${n(w, ev).toLocaleString()}</b></td>`).join("")}${rate ? `<td style="text-align:right;"><b>${rateTxt(w)}</b></td>` : ""}</tr>`).join("")}
        </tbody></table>${rate ? `<p class="hint" style="margin:8px 0 0;">「點『前往購買』」包含看到離站提醒後按「先不要」的人；「真的前往商店」才是按了「前往」、離開 Tabigram 的次數（2026-11-21 之後才開始記）。${esc(rate[2])}＝真的前往 ÷ 瀏覽。</p>` : ""}</section>`;
      }).join("")}`
    : `<section class="card center"><h2 style="margin-top:6px;">還沒有作品</h2><p class="hint">作品上架後，這裡會顯示被看、被收藏的次數。</p></section>`}
    ${me.admin && !me.v21 ? `<p class="hint" style="margin-top:12px;">執行 SUPABASE_ADMIN_V21.sql 後，這裡也會統計分享卡主題、App 外觀和拍立得相框。</p>` : ""}`;
  $$("[data-sd]").forEach(b => b.addEventListener("click", () => { statDays = +b.dataset.sd; renderMyStats(); }));
}
// 管理員：依創作者整理（每位創作者幾件作品、各項加總）
function ownerLabel(w) {
  if (!("owner_email" in w)) return "（要先執行 V12）";
  return w.owner_name ? `${w.owner_name}（${w.owner_email || ""}）` : (w.owner_email || "Tabigram 官方");
}
function creatorsTable(works, n) {
  if (!works.some(w => "owner_email" in w)) return `<section class="card" style="margin-top:12px;"><h2 style="margin:0 0 6px;">依創作者</h2><p class="hint">要先在 Supabase 執行 <b>SUPABASE_CREATOR_STATS_V12.sql</b>，這裡才會依創作者分組。</p></section>`;
  const groups = {};
  works.forEach(w => { const key = w.owner_email || ""; (groups[key] = groups[key] || { label: ownerLabel(w), list: [] }).list.push(w); });
  const metrics = [["sticker_collect", "貼紙被收藏"], ["sticker_use", "貼紙被使用"], ["zine_view", "Zine 閱讀"], ["mise_view", "選物瀏覽"], ["mise_go", "前往商店"], ["plan_view", "提案瀏覽"], ["theme_card", "主題"], ["frame_use", "相框"]];
  const rows = Object.values(groups).map(g => ({ g, tot: Object.fromEntries(metrics.map(([ev]) => [ev, g.list.reduce((a, w) => a + n(w, ev), 0)])) }))
    .sort((a, b) => metrics.reduce((s, [ev]) => s + b.tot[ev], 0) - metrics.reduce((s, [ev]) => s + a.tot[ev], 0));
  return `<section class="card" style="overflow-x:auto; margin-top:12px;"><h2 style="margin:0 0 8px;">依創作者</h2>
    <table class="mini nowrap-head"><thead><tr><th>創作者</th><th style="text-align:right;">作品</th>${metrics.map(([, l]) => `<th style="text-align:right;">${esc(l)}</th>`).join("")}</tr></thead><tbody>
    ${rows.map(({ g, tot }) => `<tr><td>${esc(g.label)}</td><td style="text-align:right;">${g.list.length}</td>${metrics.map(([ev]) => `<td style="text-align:right;"><b>${tot[ev].toLocaleString()}</b></td>`).join("")}</tr>`).join("")}
    </tbody></table><p class="hint" style="margin:8px 0 0;">只有管理員看得到這張表；創作者登入後只會看到自己的作品。</p></section>`;
}
// ===== 伺服器用量（Supabase 免費方案的上限；升級後改這裡的數字）=====
const PLAN = { name: "免費方案", db: 500 * 1024 ** 2, storage: 1024 ** 3, mau: 50000 };
// AirLabs 每月上限：和 Supabase 函式 flight-status 的 AIRLABS_MONTHLY_CAP 一樣（預設 900；改了那邊也要改這裡）
const AIRLABS_CAP = 900;
const BUCKET_LABEL = { "journal-photos": "使用者的旅程照片", stickers: "貼紙", content: "主題、拍立得、Zine、選物、提案" };
const fmtBytes = b => b >= 1024 ** 3 ? (b / 1024 ** 3).toFixed(2) + " GB" : b >= 1024 ** 2 ? (b / 1024 ** 2).toFixed(1) + " MB" : Math.max(0, Math.round(b / 1024)) + " KB";
// =====================================================================
// 安全狀況：只看數字，不顯示任何帳號（sql/admin/admin_security_status.sql）
// =====================================================================
const SEC_SEEN_KEY = "tg-admin-seen-admins";
// 異常門檻（2026-12-09 創辦人同意採用建議值；見 docs/security/2026-12-admin-security-status-plan.md）
const SEC = { joinWarn: 30, joinBad: 100, lockedWarn: 1, lockedBad: 3, maxUserWarn: 20, flightCap: 60, flightWarn: 45, signupX: 5, signupMin: 10 };
async function loadSecurity() {
  const box = $("securityBox"); if (!box) return;
  const head = ``;
  box.innerHTML = `<section class="card" style="margin-bottom:14px;">${head}<p class="hint" style="margin-top:6px;">讀取安全狀況中…</p></section>`;
  const { data: u, error } = await T(sb.rpc("admin_security_status"));
  if (error || !u) {
    const missing = /Could not find the function|function .*admin_security_status.* does not exist/i.test(error ? error.message : "");
    box.innerHTML = `<section class="card" style="margin-bottom:14px;">${head}<h2 style="margin-top:4px;">安全狀況</h2><p class="hint">${missing ? "尚未啟用：請先在 Supabase 的 SQL Editor 執行 <b>sql/admin/admin_security_status.sql</b>。" : esc(error ? error.message : "讀不到")}</p></section>`;
    return;
  }
  const n = k => Number(u[k]) || 0;
  const OK = { t: "正常", c: "ok" }, WARN = { t: "注意", c: "warn" }, BAD = { t: "異常", c: "bad" };
  const tile = (label, lv, value, unit, note) => `<div class="meter"><div class="meter-h"><b>${label}</b><span class="lv ${lv.c}">${lv.t}</span></div>
      <div class="meter-v">${value}${unit ? `<small> ${unit}</small>` : ""}</div>
      <div class="meter-s">${note}</div></div>`;
  // S6 管理員名單：和這台電腦上次看到的比對
  let seen = null; try { seen = JSON.parse(localStorage.getItem(SEC_SEEN_KEY) || "null"); } catch (e) { seen = null; }
  const adminsNow = { n: n("admins"), at: u.admin_latest_at || null };
  if (!seen) { try { localStorage.setItem(SEC_SEEN_KEY, JSON.stringify(adminsNow)); } catch (e) {} seen = adminsNow; }
  const adminChanged = seen.n !== adminsNow.n || seen.at !== adminsNow.at;
  const fail24 = n("join_fail_24h"), locked = n("join_locked_users"), maxUser = n("join_fail_max_user_24h");
  const fUsed = n("flight_used_today"), fCap = n("flight_users_at_cap"), fUsers = n("flight_users_today");
  const s24 = n("signups_24h"), avg = n("signups_prev7d") / 7;
  const items = [
    ["猜分享碼失敗", fail24 > SEC.joinBad ? BAD : fail24 > SEC.joinWarn ? WARN : OK, fail24.toLocaleString(), "次／24 小時", `7 天共 ${n("join_fail_7d").toLocaleString()} 次`],
    ["被暫停加入的帳號", locked >= SEC.lockedBad ? BAD : locked >= SEC.lockedWarn ? WARN : OK, locked.toLocaleString(), "個", "猜錯太多次（10 分鐘 5 次或一天 20 次）會被暫停加入"],
    ["單一帳號最多猜錯", maxUser >= SEC.maxUserWarn ? WARN : OK, maxUser.toLocaleString(), "次／24 小時", "只顯示次數，不顯示是誰"],
    ["航班查詢今天", fUsed >= SEC.flightCap ? BAD : (fUsed >= SEC.flightWarn || fCap >= 1) ? WARN : OK, fUsed.toLocaleString(), `/ ${SEC.flightCap} 次`, `今天 ${fUsers.toLocaleString()} 人查過，${fCap.toLocaleString()} 人用完每人 20 次額度・台灣時間早上 8 點換日・航班功能更新上線後才會有數字`],
    ["新註冊帳號", (s24 >= SEC.signupMin && s24 > avg * SEC.signupX) ? BAD : OK, s24.toLocaleString(), "個／24 小時", `之前 7 天平均每天 ${avg.toFixed(1)} 個`],
    ["管理員人數", adminChanged ? BAD : OK, adminsNow.n.toLocaleString(), "人", adminChanged ? `和這台電腦上次看到的不同（上次 ${Number(seen.n).toLocaleString()} 人）。如果是你自己改的，按右下「我知道了」。` : `最近一次新增：${adminsNow.at ? esc(new Date(adminsNow.at).toLocaleDateString("zh-TW")) : "—"}`]
  ];
  const bad = items.filter(x => x[1] !== OK).length;
  const sumLv = items.some(x => x[1] === BAD) ? BAD : bad ? WARN : OK;
  box.innerHTML = `<section class="card" style="margin-bottom:14px;">
    <div style="display:flex; align-items:baseline; gap:10px; flex-wrap:wrap;"><div>${head}<h2 style="margin-top:4px;">安全狀況</h2></div><span class="sp" style="flex:1;"></span>
      <span class="lv ${sumLv.c}">${bad ? `有 ${bad} 項要注意` : "全部正常"}</span></div>
    <div class="meters" style="grid-template-columns:repeat(auto-fit, minmax(190px, 1fr));">${items.map(x => tile(...x)).join("")}</div>
    <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap; margin-top:12px;">
      <p class="hint" style="margin:0; flex:1; min-width:240px;">只顯示數字，不顯示任何帳號、Email 或 IP。猜密碼（登入失敗）的紀錄請到 Supabase 後台左側 Logs → Auth 查看。更新時間 ${esc(new Date(u.generated_at || Date.now()).toLocaleString("zh-TW", { hour12: false }))}</p>
      ${adminChanged ? `<button type="button" class="btn ghost sm" id="secAck">我知道了</button>` : ""}
      <button type="button" class="btn ghost sm" id="secReload">重新整理</button>
    </div>
  </section>`;
  const ack = $("secAck"); if (ack) ack.addEventListener("click", () => { try { localStorage.setItem(SEC_SEEN_KEY, JSON.stringify(adminsNow)); } catch (e) {} loadSecurity(); });
  $("secReload").addEventListener("click", loadSecurity);
}
async function loadUsage() {
  const box = $("usageBox"); if (!box) return;
  box.innerHTML = `<section class="card" style="margin-bottom:14px;"><p class="hint" style="margin-top:6px;">讀取伺服器用量中…</p></section>`;
  const { data: u, error } = await T(sb.rpc("admin_usage"));
  if (error || !u) {
    box.innerHTML = `<section class="card" style="margin-bottom:14px;"><h2 style="margin-top:4px;">伺服器用量</h2><p class="hint">${/admin_usage|Could not find|does not exist/i.test(error ? error.message : "") ? "請先在 Supabase 的 SQL Editor 執行 <b>SUPABASE_ADMIN_V8.sql</b>，這裡就會顯示資料庫大小、檔案空間和帳號數。" : esc(error ? error.message : "讀不到")}</p></section>`;
    return;
  }
  // 用量狀態：一定附文字，不只靠顏色
  const level = r => r >= 0.85 ? { t: "快滿了", c: "bad" } : r >= 0.6 ? { t: "注意", c: "warn" } : { t: "正常", c: "ok" };
  const meter = (label, used, limit, usedTxt, limitTxt, note) => {
    const r = Math.min(1, used / limit), lv = level(r);
    return `<div class="meter"><div class="meter-h"><b>${label}</b><span class="lv ${lv.c}">${lv.t}</span></div>
      <div class="meter-v">${usedTxt}<small> / ${limitTxt}</small></div>
      <div class="meter-t" role="img" aria-label="${label}已用 ${(r * 100).toFixed(1)}%"><i style="width:${Math.max(r * 100, used > 0 ? 1.5 : 0).toFixed(1)}%; background:${r >= 0.85 ? "var(--danger)" : "var(--char)"};"></i></div>
      <div class="meter-s">已用 ${(r * 100).toFixed(1)}%${note ? `・${note}` : ""}</div></div>`;
  };
  const hist = (u.history || []).filter(h => h.st != null);
  const maxSt = Math.max(1, ...hist.map(h => h.st));
  const bks = u.buckets || [];
  box.innerHTML = `<section class="card" style="margin-bottom:14px;">
    <div style="display:flex; align-items:baseline; gap:10px; flex-wrap:wrap;"><div><h2>伺服器用量</h2><p class="hint" style="margin:0;">Supabase ${esc(PLAN.name)}</p></div><span class="sp" style="flex:1;"></span><span class="hint">更新於 ${esc(fmtTime(u.checked_at))}</span></div>
    <div class="meters">
      ${meter("檔案空間", u.storage_bytes, PLAN.storage, fmtBytes(u.storage_bytes), fmtBytes(PLAN.storage), `${Number(u.files).toLocaleString()} 個檔案`)}
      ${meter("資料庫", u.db_bytes, PLAN.db, fmtBytes(u.db_bytes), fmtBytes(PLAN.db), `${Number(u.trips).toLocaleString()} 趟旅程`)}
      ${(() => {
        const api = u.api || [], cur = api.find(x => x.service === "airlabs" && x.month === u.api_month);
        const used = cur ? Number(cur.calls) : 0;
        const prev = api.filter(x => x.service === "airlabs" && x.month !== u.api_month).slice(0, 3).map(x => `${String(x.month).slice(5)} 月 ${Number(x.calls).toLocaleString()} 次`).join("、");
        return meter("航班查詢 AirLabs 本月", used, AIRLABS_CAP, used.toLocaleString() + " 次", AIRLABS_CAP.toLocaleString() + " 次", `航班即時資訊；用完會暫停，每月 1 日歸零${prev ? `・${prev}` : ""}`);
      })()}
      ${meter("30 天內登入", u.active_30d, PLAN.mau, Number(u.active_30d).toLocaleString(), PLAN.mau.toLocaleString(), `全部 ${Number(u.users).toLocaleString()} 個帳號・新增 ${Number(u.new_30d).toLocaleString()}`)}
    </div>
    <div class="dash-grid" style="margin-top:14px;">
      <div><h3 style="font-size:14px; margin:0 0 8px;">檔案空間用在哪裡</h3>${bks.length ? hbarsBytes(bks) : `<p class="hint">還沒有任何檔案</p>`}</div>
      <div><h3 style="font-size:14px; margin:0 0 8px;">檔案空間的累積</h3>${hist.length >= 2 ? `<div class="cols" style="height:90px;">${hist.map(h => `<span class="c" style="height:${(h.st / maxSt * 100).toFixed(1)}%" data-tip="${esc(String(h.day).slice(5).replace("-", "/"))}：${fmtBytes(h.st)}"></span>`).join("")}</div><div class="cols-x"><span>${esc(String(hist[0].day).slice(5).replace("-", "/"))}</span><span>${esc(String(hist[hist.length - 1].day).slice(5).replace("-", "/"))}</span></div>` : `<p class="hint">每次打開這一頁會記下當天的用量（一天一筆），過幾天就看得到累積的變化。</p>`}</div>
    </div>
    <p class="hint" style="margin-top:12px;"><b>每月流量</b>（圖片下載用掉的頻寬）資料庫自己看不到，請到 <a href="https://supabase.com/dashboard/project/pjgjxvahhauqluassiuo" target="_blank" rel="noopener">Supabase 後台</a> 左側的 Usage（用量）查看。30 天內登入的帳號是估算值，Supabase 計算的「每月活躍使用者」可能略多一些。</p>
  </section>`;
  bindTips();
}
function hbarsBytes(list) {
  const total = list.reduce((a, x) => a + Number(x.bytes), 0) || 1;
  return `<div class="hbars">${list.map(x => `<div class="hbar" data-tip="${esc(BUCKET_LABEL[x.bucket] || x.bucket)}：${fmtBytes(Number(x.bytes))}・${Number(x.files).toLocaleString()} 個檔案"><span class="n">${esc(BUCKET_LABEL[x.bucket] || x.bucket)}</span><span class="t"><i style="width:${(Number(x.bytes) / total * 100).toFixed(1)}%"></i></span><span>${fmtBytes(Number(x.bytes))}</span></div>`).join("")}</div>`;
}
