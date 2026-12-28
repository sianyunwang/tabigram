// 分享卡主題、App 外觀、拍立得相框、Zine、選物、旅行提案：共用清單與編輯器；製作規範與範本；Zine 期數
const SPEC = {
  stickers: `<b>貼紙</b>：PNG 透明背景，最長邊 512px 以上（上傳時會自動縮到 512px），單張處理後 1MB 以內；<b>一包最多 8 張</b>（4×2 剛好排滿，挑起來也不累）。<br><b>封面</b>：正方形 PNG，主角置中。<br><b>檔名</b>寫成「中文:English」（例如 <code>出發囉:Let's go.png</code>）會自動填好名稱。<br><b>不可以</b>：別人的商標、官方 logo、真實人物肖像、照片直接去背。`,
  themes: `一組主題 = 三層圖片＋一組文字顏色，套在 9:16 限動卡上。<br><b>① 背景</b>：1080×1920（直式 9:16），JPG，壓縮後 900KB 以內。主要內容避開最上面、最下面各 250px（Instagram 會蓋住）。<br><b>② 紙卡材質</b>：512×512，JPG，要能<b>無縫拼接</b>（左右、上下接起來看不出接縫），顏色偏淺、不要有明顯圖案，文字要能放在上面。<br><b>③ 裝飾層</b>：1080×1920 <b>透明 PNG</b>，放在最上層的花邊、膠帶、手繪；中間的卡片區（左右各留 130px、上下 310～1600px 之間）保持透明，不要擋到照片和行程文字。<br><b>卡片外的兩行小字</b>：上面的標題在 220～290px、下面的日期和網址在 1605～1650px，直接壓在背景上。這兩條請放單純的底色，不要放圖案；深色或淺色背景都可以，文字會自動換成看得清楚的顏色。<br><b>文字顏色</b>：主要文字、次要文字、強調色三個，和紙卡顏色的對比要夠（主要文字對比 4.5:1 以上）。`,
  polaroid: `<b>相框</b>：1200×1440 <b>透明 PNG</b>，照片的位置挖空（透明），邊框、底部寫字區做成不透明。<br><b>照片框位置</b>：用比例填（0～1），例如左邊 0.08、上面 0.07、寬 0.84、高 0.70。預覽裡藍橘色的就是照片會放的地方。<br><b>字的顏色</b>：底部寫字區的文字顏色。<br>處理後 2MB 以內。`,
  zine: `<b>封面</b>：1600×1000（16:10），JPG，壓縮後 600KB 以內；主角放中間，左右兩側可能被裁掉。<br><b>內文圖片</b>：寬 1600px 以內（會自動縮），JPG，每張 500KB 以內，一篇建議 3～8 張。<br><b>文字</b>：一篇 1 分鐘內讀完（約 300～500 字）。段落之間空一行；<code>**粗體**</code> 可以用。<br><b>區塊</b>：段落、圖片（可加圖說）、引言、旅行小物／小提醒、地點卡（名稱＋一句話＋地圖連結）。<br>照片要是自己拍的或有授權；合作內容請在文末註明。`,
  mise: `<b>主圖</b>：1200×1200 正方形 JPG，500KB 以內；商品放中間、背景乾淨（米白、淺灰、木桌都可以），不要加文字、價格或浮水印。<br><b>其他圖片</b>（選填，最多 3 張）：細節、使用情境、尺寸對照；書可以放內頁。<br><b>價格</b>：寫含稅的售價，例如 <code>NT$ 380</code>；以賣家頁面為準，價格變了請回來更新。<br><b>販售連結</b>：必填，https 開頭（自己的網站、Pinkoi、出版社頁面…）。分潤或合作連結請勾選「合作連結」，頁面會標示。<br><b>不能刊登</b>：菸酒、藥品、醫療器材、保健食品、食品與化妝品、刀械、仿冒品。二手書請寫書況。`,
  plans: `<b>封面</b>：1200×1500（4:5）JPG，600KB 以內；會用在提案頁和分享小卡上，主角放中間偏上。<br><b>行程</b>：用「新的一天」分天，每天放 3～8 個「行程點」（時間、地點、一兩句說明、地圖連結）。<br>封面可以不放。<br><b>提案代碼</b>：第一次儲存後自動產生 6 碼，不能改；上架後才能用。可以在右邊複製邀請文字，或下載含 QR Code 的限動小卡（1080×1920）。<br><b>時區</b>：每天選一次，對方的時間才會對；有航班的那天可以不選，會照機場算。<br><b>從我的旅程帶入</b>：在網站或 App 排好再帶進來最快。私人行程、照片、心情、個人筆記、座位不會帶；備註會帶，上架前看一遍有沒有訂位代號。標成取消的行程也會帶進來，不要的話刪掉。<br><b>第三方的行程</b>：請先取得作者同意，並填「出處」。營業時間、票價這類容易變動的資訊，請寫「出發前再確認」。`,
  zinePaper: `<b>Zine 紙張材質</b>：1024×1024 JPG，<b>必須無縫拼接</b>，600KB 以內。<br>色調偏淺（像米白、淺灰的再生紙），紋理要細，不要有明顯的污點或圖案（重複時會一直出現）。<br>做法建議：掃描真的紙張（300dpi）→ 裁一塊 → 用 Photoshop「濾鏡 → 其他 → 畫面錯位 Offset」修掉接縫。<br>上傳後網站會用「顯示大小」那個數字把它鋪滿整個頁面。`,
};
SPEC.appthemes = `一組 App 外觀主題 = 兩張可以<b>無縫拼接</b>的小圖＋六個顏色，會鋪滿整個 App（不是只有分享卡）。<br><b>① 背景紋理</b>：512×512 JPG，250KB 以內，要能無縫拼接；紋理要細、對比要低（上面會放很多字和卡片）。<br><b>② 卡片紙質</b>（選填）：512×512 JPG，200KB 以內，無縫；比背景更淺、更素，行程文字直接寫在上面。<br><b>顏色</b>：底色、卡片色、主要文字、次要文字、強調色、框線。<b>主要文字對卡片和底色要 4.5:1 以上，次要文字和強調色對卡片要 3:1 以上</b>，右邊會即時算給你看，不夠就不能上架。<br>深色模式時 App 會改用內建的深色，不會套用這個主題。`;
const CT = {
  themes: {
    table: "themes", name: "主題", folder: "themes", perm: "can_themes",
    slots: [
      { key: "background", label: "① 背景", w: 1080, h: 1920, fit: "cover", fmt: "jpeg", maxKB: 900 },
      { key: "paper", label: "② 紙卡材質", w: 512, h: 512, fit: "cover", fmt: "jpeg", maxKB: 300, sq: true },
      { key: "overlay", label: "③ 裝飾層", w: 1080, h: 1920, fit: "contain", fmt: "png", maxKB: 1500 },
    ],
    thumb: r => r.background, lead: "插畫家主題包：背景、紙卡材質、裝飾層三層，加一組文字顏色。上架後會出現在分享卡編輯的「配色 → 主題」裡。",
    filter: r => (r.kind || "card") !== "app",
  },
  appthemes: {
    table: "themes", name: "App 外觀主題", folder: "appthemes", perm: "can_themes",
    slots: [
      { key: "app_bg", label: "① 背景紋理", w: 512, h: 512, fit: "cover", fmt: "jpeg", maxKB: 250, sq: true },
      { key: "app_paper", label: "② 卡片紙質（選填）", w: 512, h: 512, fit: "cover", fmt: "jpeg", maxKB: 200, sq: true, optional: true },
    ],
    thumb: r => r.app_bg, filter: r => r.kind === "app",
    lead: "和 Paper／Silver／Lilac 並列的整個 App 外觀：背景紋理、卡片紙質，加一組顏色。上架後會出現在 App 選單的「風格」裡；使用者選了才會下載圖片。文字對比不夠的主題不能上架（資料庫也會擋）。",
  },
  polaroid: {
    table: "polaroid_frames", name: "拍立得相框", folder: "polaroid", perm: "can_polaroid",
    slots: [{ key: "frame", label: "相框", w: 1200, h: 1440, fit: "contain", fmt: "png", maxKB: 2000 }],
    thumb: r => r.frame, contain: true, lead: "使用者的照片放進挖空的地方。上架後，拍立得編輯畫面會多一排「相框」可以選，網站和 App 都有。",
  },
  zine: {
    table: "zine_articles", name: "Zine 文章", folder: "zine", perm: "can_zine",
    slots: [{ key: "cover", label: "封面", w: 1600, h: 1000, fit: "cover", fmt: "jpeg", maxKB: 600 }],
    thumb: r => r.cover, lead: "Tabigram.zine：輕薄的旅行小誌，一篇 1 分鐘讀完。作家存草稿、送審，管理員發布。", site: "../zine/",
  },
  mise: {
    table: "mise_items", name: "選物", folder: "mise", perm: "can_mise",
    slots: [
      { key: "cover", label: "主圖", w: 1200, h: 1200, fit: "cover", fmt: "jpeg", maxKB: 500, sq: true },
      { key: "photo2", label: "圖片 2", w: 1200, h: 1200, fit: "cover", fmt: "jpeg", maxKB: 500, sq: true, optional: true },
      { key: "photo3", label: "圖片 3", w: 1200, h: 1200, fit: "cover", fmt: "jpeg", maxKB: 500, sq: true, optional: true },
      { key: "photo4", label: "圖片 4", w: 1200, h: 1200, fit: "cover", fmt: "jpeg", maxKB: 500, sq: true, optional: true },
    ],
    thumb: r => r.cover, lead: "Tabigram.mise：旅行生活選物（書與誌也在這裡）。創作者上傳商品圖、說明和販售連結；Tabigram 只介紹、連結出去，不經手交易。", site: "../mise/",
  },
  plans: {
    table: "trip_plans", name: "旅行提案", folder: "plans", perm: "can_plans",
    slots: [{ key: "cover", label: "封面", w: 1200, h: 1500, fit: "cover", fmt: "jpeg", maxKB: 600, optional: true }],
    thumb: r => r.cover, lead: "排好一份行程，把 6 碼提案代碼給對方。對方在網站或 App 輸入代碼、選出發日，就變成他自己的旅程。預設只有拿到代碼的人看得到。", site: "../plans/",
  },
};
const MISE_KIND = { goods: "選物", book: "書", zine: "誌", print: "印刷品", other: "其他" };
// Zine 可選字型：都是 Google Fonts 上免費、可以商用的開源字型
const ZINE_FONTS = {
  serif: { label: "明體（思源宋體）", family: "Noto Serif TC", q: "Noto+Serif+TC:wght@500;700;900" },
  sans: { label: "黑體（思源黑體）", family: "Noto Sans TC", q: "Noto+Sans+TC:wght@400;700;900" },
  kai: { label: "楷體（霞鶩文楷）", family: "LXGW WenKai TC", q: "LXGW+WenKai+TC:wght@400;700" },
  round: { label: "圓體（粉圓）", family: "Huninn", q: "Huninn" },
  hand: { label: "手寫感（芫荽）", family: "Iansui", q: "Iansui" },
};
function loadFont(k) {
  const f = ZINE_FONTS[k]; if (!f || document.getElementById("font-" + k)) return;
  const l = document.createElement("link"); l.id = "font-" + k; l.rel = "stylesheet"; l.href = `https://fonts.googleapis.com/css2?family=${f.q}&display=swap`; document.head.appendChild(l);
}
const fontCss = (k, d) => `'${(ZINE_FONTS[k] || ZINE_FONTS[d]).family}', serif`;
// ===== App 外觀主題：顏色與對比檢查（和資料庫 SUPABASE_APP_THEMES_V13.sql 的規則一樣）=====
const APP_THEME_KEYS = [["bg", "底色"], ["card", "卡片色"], ["ink", "主要文字"], ["sub", "次要文字"], ["accent", "強調色"], ["border", "框線"]];
const APP_THEME_DEFAULT = { bg: "#E7E5E0", card: "#FBFAF7", ink: "#191919", sub: "#67645E", accent: "#C2410C", border: "#D8D5CE" };
function relLum(hex) {
  const v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
}
function contrast(a, b) { const x = relLum(a), y = relLum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
function appThemeCheck(cs) {
  const c = k => safeColor(cs && cs[k], APP_THEME_DEFAULT[k]);
  const items = [["主要文字 ↔ 卡片", contrast(c("ink"), c("card")), 4.5], ["主要文字 ↔ 底色", contrast(c("ink"), c("bg")), 4.5], ["次要文字 ↔ 卡片", contrast(c("sub"), c("card")), 3], ["強調色 ↔ 卡片", contrast(c("accent"), c("card")), 3]];
  return { ok: items.every(([, r, min]) => r >= min), items };
}
function appThemeCheckHtml(cs) {
  const { ok, items } = appThemeCheck(cs);
  return `<div class="hint" style="display:grid; gap:4px;">${items.map(([l, r, min]) => `<div><span class="pill ${r >= min ? "on" : "rejected"}">${r >= min ? "夠" : "不夠"}</span> ${l} <b>${r.toFixed(1)}</b>，要 ${min} 以上</div>`).join("")}<div style="margin-top:4px; font-weight:800; color:${ok ? "var(--ok)" : "var(--danger)"};">${ok ? "可以送審／上架" : "對比不夠，還不能送審"}</div></div>`;
}
let crows = [];
const contentFilter = {};
// ===== 範例內容 → 匯入成草稿（Zine 文章、選物商品）=====
// 範例放在 zine/samples.js、mise/samples.js，網站和後台共用；匯入後就是一般的草稿，可以改、上架或刪除
const SAMPLE_SRC = { zine: { src: "../zine/samples.js", key: "TG_ZINE_SAMPLE" }, mise: { src: "../mise/samples.js", key: "TG_MISE_SAMPLE" } };
function loadSamples(kind) {
  const def = SAMPLE_SRC[kind];
  if (window[def.key]) return Promise.resolve(window[def.key]);
  return new Promise((res) => { const sc = document.createElement("script"); sc.src = def.src; sc.onload = () => res(window[def.key] || []); sc.onerror = () => res([]); document.head.appendChild(sc); });
}
function sampleRow(kind, x) {
  if (kind === "zine") return { id: x.id, status: "draft", title: x.title || "", subtitle: x.subtitle || "", issue: x.issue || "", author_name: x.author_name || "", author_url: "",
    tags: x.tags || [], cover: x.cover || "", blocks: x.blocks || [], read_minutes: x.read_minutes || 1, style: {}, issue_id: null, sort: 100 };
  return { id: x.id, status: "draft", title: x.title || "", maker: x.maker || "", kind: x.kind || "goods", price_text: x.price_text || "", description: x.description || "", spec: x.spec || "",
    book_author: x.book_author || "", publisher: x.publisher || "", pub_year: x.pub_year || "", condition: x.condition || "", shop_name: x.shop_name || "", shop_url: x.shop_url || "",
    is_affiliate: !!x.is_affiliate, tags: x.tags || [], cover: x.cover || "", photo2: "", photo3: "", photo4: "", sort: 100 };
}
async function renderSampleBox(kind) {
  const box = $("sampleBox"); if (!box) return;
  const list = await loadSamples(kind), ct = CT[kind];
  const have = new Set(crows.map(r => r.id));
  const left = list.filter(x => !have.has(x.id));
  box.innerHTML = `<section class="card section" style="margin-top:16px;"><div class="section-head"><h2>範例${esc(ct.name)}</h2><p>網站在還沒有上架內容時會顯示這些範例。匯入後會變成你的<b>草稿</b>，可以直接修改、換圖、上架或刪除。</p></div>
    ${left.length ? left.map(x => `<div class="row-card" style="display:flex; gap:10px; align-items:center; padding:8px 0;">
        <span class="thumb">${x.cover ? `<img src="${esc(urlOf("content", x.cover))}" alt="">` : ""}</span>
        <div style="flex:1; min-width:0;"><b>${esc(x.title)}</b><div class="row-meta">${esc(x.author_name || x.maker || "")}</div></div>
        <button class="btn soft sm" type="button" data-imp="${esc(x.id)}">匯入成草稿</button></div>`).join("")
      + `<div style="margin-top:10px;"><button class="btn dark sm" type="button" id="impAll">全部匯入（${left.length} 個）</button></div>`
      : `<p class="hint">範例都已經匯入了，在上面的清單裡（狀態「草稿」）。</p>`}
    ${kind === "mise" ? `<p class="hint" style="margin-top:8px;">範例商品的販售連結是 example.com，上架前記得換成真的連結。</p>` : ""}</section>`;
  const imp = async ids => {
    const rows = left.filter(x => ids.includes(x.id)).map(x => sampleRow(kind, x));
    const { error } = await T(sb.from(ct.table).insert(rows));
    if (error) return toast("匯入失敗：" + error.message, 5000);
    toast(`已匯入 ${rows.length} 個草稿`); renderContentList(kind);
  };
  box.querySelectorAll("[data-imp]").forEach(b => b.addEventListener("click", () => imp([b.dataset.imp])));
  $("impAll")?.addEventListener("click", () => imp(left.map(x => x.id)));
}
async function renderContentList(kind) {
  const vw = viewNo;
  const ct = CT[kind];
  if (!me.v3) { $("app").innerHTML = v3Message(ct.name); return; }
  if (kind === "zine") await loadIssues();
  if (vw !== viewNo) return;
  const { data, error } = await T(sb.from(ct.table).select("*").order("sort", { ascending: true }).order("created_at", { ascending: false }));
  if (vw !== viewNo) return;
  if (error) { $("app").innerHTML = needV3(error) ? v3Message(ct.name) : `<section class="card center"><h1>讀不到${esc(ct.name)}</h1><p>${esc(error.message)}</p></section>`; return; }
  crows = (data || []).filter(r => (me.admin || r.owner_email === me.email) && (!ct.filter || ct.filter(r)));
  // 篩選：狀態＋關鍵字（篩選中先不顯示排序箭頭，避免排錯位置）
  const cf = contentFilter[kind] || (contentFilter[kind] = { status: "all", q: "" });
  const filtering = cf.status !== "all" || !!cf.q;
  const shown = crows.map((r, i) => [r, i]).filter(([r]) => (cf.status === "all" || r.status === cf.status)
    && (!cf.q || [r.title, r.name, r.id, r.author_name, r.maker, r.artist].some(v => String(v || "").toLowerCase().includes(cf.q.toLowerCase()))));
  const rows = shown.map(([r, i]) => {
    const th = ct.thumb(r);
    return `<article class="card row-card">
      <span class="thumb ${ct.contain ? "contain" : ""}">${th ? `<img src="${esc(urlOf("content", th))}" alt="" loading="lazy">` : ""}</span>
      <div style="min-width:0;">
        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;"><span class="pack-name">${esc(r.title || r.name || r.id)}</span>${r.featured && r.status === "published" ? `<span class="pill star">精選</span>` : ""}${statusPill(r)}</div>
        <div class="row-meta">${kind === "mise" ? `${esc(MISE_KIND[r.kind] || "")} · ${esc(r.maker || "—")}${r.price_text ? ` · ${esc(r.price_text)}` : ""}` : kind === "plans" ? `${esc(r.author_name || "—")} · ${Number(r.days) || 1} 天${r.code ? ` · 分享碼 ${esc(r.code)}` : ""}` : kind === "zine" ? `${esc(r.author_name || "—")}${r.issue_id && issues.find(x => x.id === r.issue_id) ? ` · ${esc(issueLabel(issues.find(x => x.id === r.issue_id)))}` : ""}` : `${esc(r.artist || "—")}`}${me.admin && r.owner_email ? ` · ${esc(r.owner_email)}` : ""} · 更新 ${esc(fmtTime(r.updated_at))}</div>
        ${r.status === "rejected" && r.review_note ? `<div class="note-box">退回原因：${esc(r.review_note)}</div>` : ""}
      </div>
      <div class="pack-actions">
        ${me.admin && !filtering ? `<div class="order"><button class="icon-btn" type="button" data-move="${i}:-1" ${i === 0 ? "disabled" : ""} aria-label="往前">↑</button><button class="icon-btn" type="button" data-move="${i}:1" ${i === crows.length - 1 ? "disabled" : ""} aria-label="往後">↓</button></div>` : ""}
        <button class="btn soft sm" type="button" data-gedit="${esc(r.id)}">${!me.admin && r.status === "published" ? "查看" : "編輯"}</button>
        ${ct.site ? `<a class="btn ghost sm" href="${ct.site}?id=${encodeURIComponent(r.id)}${r.status === "published" ? "" : "&preview=1"}" target="_blank" rel="noopener">預覽</a>` : ""}
        ${me.admin && r.status === "published" ? `<button class="btn ${r.featured ? "soft" : "ghost"} sm" type="button" data-gfeat="${esc(r.id)}">${r.featured ? "取消精選" : "精選"}</button>` : ""}
      </div>
    </article>`;
  }).join("");
  $("app").innerHTML = `
    <h1>${esc(ct.name)}</h1>
    <p class="lead">${esc(ct.lead)}${ct.site ? ` <a href="${ct.site}" target="_blank" rel="noopener">開啟網站</a>` : ""}</p>
    ${specCard(kind)}
    ${kind === "zine" && me.admin ? issuesSectionHtml() : ""}
    <div class="fb-tools" style="margin-top:14px;">${[["all", "全部"], ["draft", "草稿"], ["review", "審核中"], ["published", "上架中"], ["rejected", "退回"]].map(([k, l]) => `<button type="button" class="chip ${cf.status === k ? "on" : ""}" data-cst="${k}">${l} <small>${k === "all" ? crows.length : crows.filter(r => r.status === k).length}</small></button>`).join("")}
      <input class="fb-search" id="cQ" type="search" value="${esc(cf.q)}" placeholder="搜尋標題、作者、代號" aria-label="搜尋"><button class="btn go sm" type="button" id="gNewBtn">新增${esc(ct.name)}</button></div>
    <div class="list">${rows || `<section class="card center"><h2 style="margin-top:6px;">${filtering ? "沒有符合的項目" : `還沒有${esc(ct.name)}`}</h2></section>`}</div>
    ${me.admin && SAMPLE_SRC[kind] ? `<div id="sampleBox"></div>` : ""}`;
  $$("[data-cst]").forEach(b => b.addEventListener("click", () => { cf.status = b.dataset.cst; renderContentList(kind); }));
  $("cQ")?.addEventListener("change", e => { cf.q = e.target.value.trim(); renderContentList(kind); });
  if (me.admin && SAMPLE_SRC[kind]) renderSampleBox(kind);
  if (kind === "zine") bindIssues();
  $("gNewBtn").addEventListener("click", () => openGEditor(kind, null));
  $$("[data-gedit]").forEach(b => b.addEventListener("click", () => openGEditor(kind, b.dataset.gedit)));
  $$("[data-gfeat]").forEach(b => b.addEventListener("click", () => toggleFeatured(ct.table, crows, b.dataset.gfeat, b, () => renderContentList(kind))));
  $$("[data-move]").forEach(b => b.addEventListener("click", () => { const [i, d] = b.dataset.move.split(":").map(Number); moveRow(ct.table, crows, i, d, () => renderContentList(kind)); }));
}
async function openGEditor(kind, id, preset, copyOf) {
  const ct = CT[kind];
  let r = preset || (id ? crows.find(x => x.id === id) : null);
  if (id && !r) { const { data } = await T(sb.from(ct.table).select("*").eq("id", id).maybeSingle()); r = data; }
  // 選物的 kind 欄位（類別）跟編輯器的 kind（內容種類）同名：改叫 mise_kind
  if (r && kind === "mise") { r = { ...r, mise_kind: r.kind }; delete r.kind; }
  // 主題的 kind 欄位（card／app）也跟編輯器的 kind 同名：改叫 theme_kind
  if (r && (kind === "themes" || kind === "appthemes")) { r = { ...r, theme_kind: r.kind }; delete r.kind; }
  gdraft = r ? { kind, isNew: false, ...JSON.parse(JSON.stringify(r)), files: {}, dirty: false, removed: [] }
    : { kind, isNew: true, id: "", name: "", name_en: "", artist: me.creator ? me.creator.display_name : "", artist_en: "", url: "", status: "draft",
        title: "", subtitle: "", issue: "", author_name: me.creator ? me.creator.display_name : "", author_url: "", tags: [], blocks: [],
        colors: { text: "#191919", sub: "#6E6A63", accent: "#FF4F00" }, photo_window: { x: 0.08, y: 0.07, w: 0.84, h: 0.7 }, caption_color: "#191919", files: {}, dirty: false, removed: [], issue_id: null,
        maker: me.creator ? me.creator.display_name : "", mise_kind: "goods", price_text: "", description: "", spec: "", book_author: "", publisher: "", pub_year: "", condition: "", shop_name: "", shop_url: "", is_affiliate: false,
        source_name: "", source_url: "", cities: [], style: {} };
  if (copyOf) Object.assign(gdraft, copyOf, { dirty: true });
  if (!gdraft.style) gdraft.style = {};
  if (!gdraft.colors) gdraft.colors = { text: "#191919", sub: "#6E6A63", accent: "#FF4F00" };
  if (!gdraft.app_colors || !gdraft.app_colors.bg) gdraft.app_colors = Object.assign({}, APP_THEME_DEFAULT, gdraft.app_colors || {});
  if (!gdraft.photo_window) gdraft.photo_window = { x: 0.08, y: 0.07, w: 0.84, h: 0.7 };
  gdraft.blocks = Array.isArray(gdraft.blocks) ? gdraft.blocks.filter(b => b && typeof b === "object") : [];
  if (kind === "zine") await loadIssues();
  if (kind === "plans" && me.v22 === undefined) { const { error } = await T(sb.from("trip_plans").select("listed").limit(1)); me.v22 = !error; }
  const kept = !copyOf && stashGet(kind, gdraft.isNew ? "" : gdraft.id);
  gdraft.kept = kept ? { ...kept, late: kept.base !== (gdraft.updated_at || "") } : null;
  renderGEditor();
  window.scrollTo(0, 0);
}
function slotPreview(d, slot) {
  const f = d.files[slot.key];
  return f ? f.preview : urlOf("content", d[slot.key]);
}
function renderGEditor() {
  viewNo++;
  const d = gdraft, ct = CT[d.kind];
  const locked = !me.admin && d.status === "published";
  const isZine = d.kind === "zine", isMise = d.kind === "mise", isPlan = d.kind === "plans";
  const field = (id, label, val, ph, opts = {}) => `<div class="field ${opts.full ? "full" : ""}"><label for="${id}">${label}</label><input id="${id}" value="${esc(val || "")}" placeholder="${esc(ph || "")}" ${opts.attrs || ""}>${opts.hint ? `<span class="hint">${opts.hint}</span>` : ""}</div>`;
  const area = (id, label, val, ph, hint) => `<div class="field full"><label for="${id}">${label}</label><textarea id="${id}" placeholder="${esc(ph || "")}" style="min-height:110px;">${esc(val || "")}</textarea>${hint ? `<span class="hint">${hint}</span>` : ""}</div>`;
  const fontSel = (id, label, cur, def) => `<div class="field"><label for="${id}">${label}</label><select id="${id}">${Object.entries(ZINE_FONTS).map(([k, f]) => `<option value="${k}" ${(cur || def) === k ? "selected" : ""}>${f.label}</option>`).join("")}</select></div>`;
  const common = isMise ? `
      ${field("gTitle", "商品名稱", d.title, "旅行用亞麻束口袋", { full: true, attrs: 'maxlength="60"' })}
      <div class="field"><label for="gKind">類別</label><select id="gKind">${Object.entries(MISE_KIND).map(([k, v]) => `<option value="${k}" ${d.mise_kind === k ? "selected" : ""}>${v}</option>`).join("")}</select></div>
      ${field("gMaker", "品牌／創作者", d.maker, "例如：蛋白人")}
      ${field("gPrice", "售價（顯示用）", d.price_text, "NT$ 380", { hint: "含稅售價；以賣家頁面為準" })}
      ${field("gShopName", "販售通路名稱", d.shop_name, "例如：Pinkoi、作者官網", {})}
      ${field("gShopUrl", "販售連結（必填）", d.shop_url, "https://…", { full: true, attrs: 'inputmode="url"' })}
      <div class="field full"><label class="check" style="border:0; padding:0;"><input type="checkbox" id="gAff" ${d.is_affiliate ? "checked" : ""}><span><b>這是分潤／合作連結</b>（頁面會標示「合作」，依公平會推薦代言規範需要揭露）</span></label></div>
      ${area("gDesc", "介紹", d.description, "為什麼適合帶去旅行？一兩段就好。", "段落之間空一行。")}
      ${field("gSpec", "規格（選填）", d.spec, "尺寸 22×28cm · 亞麻 · 日本製", { full: true })}
      <div class="field full" id="bookFields" ${["book", "zine"].includes(d.mise_kind) ? "" : "hidden"}><div class="fields" style="margin:0;">
        ${field("gBookAuthor", "作者", d.book_author, "")}
        ${field("gPublisher", "出版社／發行", d.publisher, "")}
        ${field("gPubYear", "出版年", d.pub_year, "2025")}
        ${field("gCondition", "書況（二手書填）", d.condition, "八成新，書口有黃斑")}
      </div></div>
      ${field("gTags", "標籤（用逗號分開）", (d.tags || []).join(", "), "收納, 京都, 文具")}`
    : isPlan ? `
      ${field("gTitle", "提案標題", d.title, "京都東山・慢慢走的三天", { full: true, attrs: 'maxlength="60"' })}
      ${field("gSubtitle", "一句話介紹", d.subtitle, "不趕景點，每天只排一個區域", { full: true, attrs: 'maxlength="100"' })}
      ${field("gAuthor", "作者", d.author_name, "作者名稱")}
      ${field("gAuthorUrl", "作者連結（選填）", d.author_url, "https://…", { attrs: 'inputmode="url"' })}
      ${field("gCities", "城市（用逗號分開）", (d.cities || []).join(", "), "京都, 大阪")}
      ${field("gTags", "標籤（用逗號分開）", (d.tags || []).join(", "), "秋天, 散步, 親子")}
      ${field("gSourceName", "出處（第三方的提案必填）", d.source_name, "例如：某某部落格")}
      ${field("gSourceUrl", "出處連結", d.source_url, "https://…", { attrs: 'inputmode="url"' })}
      ${me.admin ? (me.v22 ? `<div class="field full"><label class="check"><input type="checkbox" id="gListed" ${d.listed ? "checked" : ""}> 也列在公開的提案頁</label><span class="hint">不勾的話，只有拿到代碼或連結的人看得到。</span></div>` : `<div class="note-box calm full">還沒執行 SUPABASE_PLAN_CODE_V22.sql：現在上架的提案會公開列在提案頁，而且網站和 App 還不能用代碼建立旅程。</div>`) : ""}`
    : isZine ? `
      ${field("gTitle", "標題", d.title, "京都秋天，只走一條街", { full: true, attrs: 'maxlength="60"' })}
      ${field("gSubtitle", "副標題（一句話）", d.subtitle, "從出町柳走到下鴨神社的半日提案", { full: true, attrs: 'maxlength="100"' })}
      ${field("gAuthor", "作者", d.author_name, "作者名稱")}
      ${field("gAuthorUrl", "作者連結（選填）", d.author_url, "https://…", { attrs: 'inputmode="url"' })}
      <div class="field"><label for="gIssueId">屬於哪一期</label><select id="gIssueId"><option value="">（還沒分期）</option>${issues.map(x => `<option value="${esc(x.id)}" ${x.id === d.issue_id ? "selected" : ""}>${esc(issueLabel(x))}${x.published ? "" : "（未發布）"}</option>`).join("")}</select></div>
      ${field("gIssue", "專欄名稱（選填）", d.issue, "散步提案")}
      ${field("gTags", "標籤（用逗號分開）", (d.tags || []).join(", "), "京都, 散步, 咖啡")}
      ${fontSel("gFontTitle", "標題字型", d.style.title_font, "serif")}
      ${fontSel("gFontBody", "內文字型", d.style.body_font, "sans")}`
    : `
      ${field("gName", "名稱（中文）", d.name, "", { attrs: 'maxlength="40"' })}
      ${field("gNameEn", "名稱（英文）", d.name_en, "", { attrs: 'maxlength="60"' })}
      ${field("gArtist", "作者（中文）", d.artist, "")}
      ${field("gArtistEn", "作者（英文）", d.artist_en, "")}
      ${field("gUrl", "作品連結（選填）", d.url, "https://…", { full: true, attrs: 'inputmode="url"' })}`;
  $("app").innerHTML = `
    <button class="btn soft sm" type="button" id="gBack">‹ 回到清單</button>
    <h1 style="margin-top:14px;">${d.isNew ? "新增" : "編輯"}${esc(ct.name)} ${d.isNew ? "" : statusPill(d)}</h1>
    <p class="lead">${esc(statusLead(d))}${me.admin && d.owner_email ? `<br>創作者：${esc(d.owner_email)}` : ""}</p>
    ${d.status === "rejected" && d.review_note ? `<div class="note-box" style="margin-bottom:12px;">退回原因：${esc(d.review_note)}</div>` : ""}
    ${d.kept ? `<div class="note-box calm" id="keptBox" style="margin-bottom:12px; display:flex; gap:8px; align-items:center; flex-wrap:wrap;"><span style="flex:1; min-width:200px;">這台裝置上有 ${esc(fmtTime(d.kept.at))} 沒存完的內容（文字和設定，不含圖片）。${d.kept.late ? "這之後內容又更新過，接著改會用這台裝置上的版本。" : ""}</span><button class="btn dark sm" type="button" id="keptUse">接著改</button><button class="btn soft sm" type="button" id="keptDrop">不要了</button></div>` : ""}
    <div class="editor">
      <div>
        <section class="card"><div class="fields">
          ${common}
          ${d.isNew ? field("gId", isZine ? "網址代號（英文小寫，建立後不能改）" : "代號（英文小寫，建立後不能改）", d.id, isZine ? "kyoto-autumn-walk" : "autumn-leaves", { full: true, hint: "只能用英文小寫、數字和 -。沒填會自動產生。", attrs: 'autocapitalize="off" maxlength="40"' }) : ""}
        </div></section>
        <section class="card section">
          <div class="section-head"><h2>圖片</h2><p>上傳時會自動裁切、壓縮成規定的尺寸</p></div>
          ${ct.slots.map(slot => `<div class="slot">
              <div class="slot-img ${slot.sq ? "sq" : ""}">${slotPreview(d, slot) ? `<img src="${esc(slotPreview(d, slot))}" alt="">` : ""}</div>
              <div>
                <b>${slot.label}</b> <span class="kicker">${slot.w}×${slot.h} · ${slot.fmt === "png" ? "透明 PNG" : "JPG"}</span>
                <label class="drop" style="margin-top:8px;" id="drop_${slot.key}"><b>選擇圖片</b>，或拖到這裡<input type="file" accept="image/png,image/jpeg,image/webp" id="inp_${slot.key}" hidden></label>
                ${(d.files[slot.key] && d.files[slot.key].warn || []).map(w => `<div class="slot-warn">${esc(w)}</div>`).join("")}
              </div>
            </div>`).join("")}
          <div style="margin-top:14px;">${specCard(d.kind)}</div>
        </section>
        ${d.kind === "themes" ? `<section class="card section"><div class="section-head"><h2>文字顏色</h2><p>放在紙卡上的字</p></div>
          <div class="fields">
            <div class="field"><label>主要文字</label><input type="color" id="cText" value="${safeColor(d.colors.text, "#191919")}"></div>
            <div class="field"><label>次要文字</label><input type="color" id="cSub" value="${safeColor(d.colors.sub, "#6E6A63")}"></div>
            <div class="field"><label>強調色</label><input type="color" id="cAccent" value="${safeColor(d.colors.accent, "#FF4F00")}"></div>
          </div></section>` : ""}
        ${d.kind === "appthemes" ? `<section class="card section"><div class="section-head"><h2>顏色</h2><p>下面四項對比都要夠才能上架</p></div>
          <div class="fields">${APP_THEME_KEYS.map(([k, l]) => `<div class="field"><label>${l}</label><input type="color" data-ac="${k}" value="${safeColor(d.app_colors[k], APP_THEME_DEFAULT[k])}"></div>`).join("")}</div>
          <div id="acCheck" style="margin-top:10px;"></div></section>` : ""}
        ${d.kind === "polaroid" ? `<section class="card section"><div class="section-head"><h2>照片框位置</h2><p>比例 0～1：左、上、寬、高</p></div>
          <div class="num-row">${["x", "y", "w", "h"].map(k => `<div class="field"><label>${{ x: "左", y: "上", w: "寬", h: "高" }[k]}</label><input type="number" step="0.01" min="0" max="1" data-win="${k}" value="${esc(d.photo_window[k])}"></div>`).join("")}</div>
          <div class="field" style="margin-top:10px;"><label>寫字區文字顏色</label><input type="color" id="cCap" value="${safeColor(d.caption_color, "#191919")}"></div></section>` : ""}
        ${isZine || isPlan ? zineBlocksHtml(d) : ""}
        ${extrasHtml(d)}
        <div class="save-bar">
          <span class="msg" id="gMsg">${ct.site && !d.isNew ? `<a href="${ct.site}?id=${encodeURIComponent(d.id)}&preview=1" target="_blank" rel="noopener" style="color:inherit;">在網站上預覽</a>` : esc(statusLead(d))}</span>
          ${locked ? "" : workflowButtons(d)}
        </div>
      </div>
      <aside class="preview" id="gPreview"></aside>
    </div>`;
  bindGEditor();
  renderGPreview();
}
// ---------- 右邊的預覽：版型樣本也用同一組函式畫 ----------
const pv = (title, body, note) => `<div class="pv"><div class="pv-h">${title}</div>${body}${note ? `<p class="pv-note">${note}</p>` : ""}</div>`;
let pvPhotoUrl = "";
const pvPhoto = () => `${cssUrl(pvPhotoUrl || (pvPhotoUrl = coverHills(720, 760).toDataURL("image/jpeg", .8)))} center/cover`;   // 示意照片（samples.js 畫的）
// 分享卡主題：背景 → 照片 → 紙卡和文字 → 裝飾層（位置和 App 的限動卡一樣，1080×1920）
function pvTheme(t, guide) {
  const c = t.colors || {}, tx = safeColor(c.text, "#191919"), pct = (x, y, w, h) => `position:absolute; left:${x / 10.8}%; top:${y / 19.2}%; width:${w / 10.8}%; height:${h / 19.2}%;`;
  return `<div style="position:relative; aspect-ratio:9/16; overflow:hidden; border-radius:5px; container-type:inline-size; background:${t.background ? `${cssUrl(t.background)} center/cover` : "#C9C4BA"};">
    <div style="${pct(128, 313, 822, 937)} background:#fff; border-radius:2.2cqw; padding:4cqw 4cqw 0;"><div style="height:82%; background:${pvPhoto()}; border-radius:1cqw;"></div><div style="text-align:center; font:700 5.4cqw/2.4 var(--sans); color:#292524;">南禪寺的早上</div></div>
    <div style="${pct(128, 1285, 822, 307)} border-radius:3cqw; background:${t.paper ? `${cssUrl(t.paper)} 0 0/47cqw` : "#F6F3EC"}; padding:3.6cqw 5cqw; color:${tx};"><div style="font:900 4.2cqw/1.4 var(--sans);">哲學之道散步</div><div style="font:600 2.5cqw/1.9 var(--sans); color:${safeColor(c.sub, "#6E6A63")};">沿著水道走，慢慢往北</div><div style="font:800 2.6cqw/2 var(--mono); color:${safeColor(c.accent, "#FF4F00")};">09:30 → 11:00</div></div>
    ${["top:11.7%|DAY 01 // MOMENT LOG|京都，慢慢走|.11|.16", "top:84.2%|2026-11-21|tabigram.info|.83|.87"].map(s => { const [p, a, b, y0, y1] = s.split("|"); return `<div data-ink="${y0},${y1}" data-bg="${esc(t.background || "")}" data-prefer="${tx}" style="position:absolute; ${p}; left:12%; right:12%; display:flex; justify-content:space-between; font:700 2.3cqw/1.6 var(--sans); color:${tx};"><span>${a}</span><span>${b}</span></div>`; }).join("")}
    ${t.overlay ? `<div style="position:absolute; inset:0; background:${cssUrl(t.overlay)} center/cover;"></div>` : ""}
    ${guide ? `<div style="position:absolute; inset:0 0 auto; height:13%; background:rgba(42,39,36,.28); color:#fff; font:500 11px/1.4 var(--sans); padding:6px 8px;">Instagram 會蓋住這裡</div><div style="position:absolute; inset:auto 0 0; height:13%; background:rgba(42,39,36,.28);"></div>` : ""}</div>`;
}
// 卡片外的小字：背景太深或太淺就自動換色（和網站的 themeBandInk 同一套規則）
const inkImg = {};
new MutationObserver(() => document.querySelectorAll("[data-ink]").forEach(async el => {
  const [y0, y1] = el.dataset.ink.split(",").map(Number), url = el.dataset.bg, prefer = el.dataset.prefer; el.removeAttribute("data-ink");
  if (!url) return;
  try {
    const im = await (inkImg[url] = inkImg[url] || new Promise((ok, no) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = no; i.src = url; }));
    const c = document.createElement("canvas"); c.width = 27; c.height = 48; const g = c.getContext("2d"); g.drawImage(im, 0, 0, 27, 48);
    const a = Math.floor(y0 * 48), d = g.getImageData(3, a, 21, Math.max(1, Math.ceil(y1 * 48) - a)).data, m = [0, 0, 0];
    for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) m[k] += d[i + k] / (d.length / 4);
    const hex = "#" + m.map(v => Math.round(v).toString(16).padStart(2, "0")).join("");
    el.style.color = contrast(prefer, hex) >= 4.5 ? prefer : contrast("#FFFDF8", hex) >= contrast("#2A2724", hex) ? "#FFFDF8" : "#2A2724";
  } catch (e) { delete inkImg[url]; }
})).observe(document.documentElement, { childList: true, subtree: true });
// App 外觀：和網站的 creatorPalette 同樣的配法（淡色塊、不加框線）
function pvApp(t) {
  const k = x => safeColor((t.app_colors || {})[x], APP_THEME_DEFAULT[x]), soft = contrast(k("accent"), "#FFFFFF") < 3;
  const mix = (a, b, r) => "#" + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - r) + parseInt(b.slice(i, i + 2), 16) * r).toString(16).padStart(2, "0")).join("");
  const peach = mix(k("accent"), k("card"), .86), pri = soft ? `background:${peach}; color:${k("ink")}` : `background:${k("accent")}; color:#fff`;
  const card = `border-radius:7px; background:${t.app_paper ? `${cssUrl(t.app_paper)} 0 0/256px, ` : ""}${k("card")};`;
  const row = (h, m, title, sub) => `<div style="${card} display:flex; gap:12px; padding:12px; margin-top:8px;"><div style="font:900 15px/1.3 var(--sans); width:44px;">${h}<div style="font-size:11px; font-weight:500; color:${k("sub")};">${m}</div></div><div><div style="font:700 15px/1.4 var(--sans);">${title}</div><div style="font-size:12.5px; color:${k("sub")};">${sub}</div></div></div>`;
  return `<div style="border-radius:7px; overflow:hidden; padding:16px 14px 14px; background:${t.app_bg ? `${cssUrl(t.app_bg)} 0 0/256px, ` : ""}${k("bg")}; color:${k("ink")};">
    <div style="font:900 21px/1.3 var(--sans);">京都，慢慢走</div><div style="font-size:12.5px; color:${k("sub")};">11/21 到 11/24，2 人</div>
    <div style="display:flex; gap:6px; margin:12px 0 4px;"><span style="${pri}; border-radius:5px; padding:4px 12px; font-weight:700; font-size:13px;">第 1 天</span><span style="background:${k("card")}; border-radius:5px; padding:4px 12px; font-size:13px;">第 2 天</span><span style="background:${k("card")}; border-radius:5px; padding:4px 12px; font-size:13px;">第 3 天</span></div>
    ${row("09:30", "1 小時半", "南禪寺", "先看水路閣，再走去哲學之道")}<div style="font-size:12px; color:${k("sub")}; padding:8px 4px 0 68px;">步行 10 分</div>${row("12:00", "1 小時", "午餐，湯豆腐", "預算 ¥3,000")}
    <div style="${pri}; border-radius:7px; text-align:center; font-weight:700; padding:10px; margin-top:12px;">加入行程</div></div>`;
}
function pvPolaroid(t) {
  const p = t.photo_window || {}, w = { x: safeNum(p.x, .08), y: safeNum(p.y, .07), w: safeNum(p.w, .84), h: safeNum(p.h, .7) }, cap = w.y + w.h + (1 - w.y - w.h) * .5;
  return `<div style="position:relative; aspect-ratio:1200/1440; container-type:inline-size;"><div style="position:absolute; left:${w.x * 100}%; top:${w.y * 100}%; width:${w.w * 100}%; height:${w.h * 100}%; background:${pvPhoto()};"></div>
    ${t.frame ? `<div style="position:absolute; inset:0; background:${cssUrl(t.frame)} center/100% 100%;"></div>` : ""}
    <div style="position:absolute; left:0; right:0; top:${cap * 100}%; translate:0 -50%; text-align:center; font:700 6.4cqw/1.2 var(--sans); color:${safeColor(t.caption_color, "#191919")};">南禪寺的早上</div></div>`;
}
let pvSite = false;   // 有網站頁面的內容：小卡／整頁切換
function renderGPreview() {
  const d = gdraft, el = $("gPreview"); if (!d || !el) return;
  if (d.dirty) stash(d);
  const ct = CT[d.kind], img = i => slotPreview(d, ct.slots[i]);
  if (d.kind === "themes") { el.innerHTML = pv("限時動態卡", pvTheme({ background: img(0), paper: img(1), overlay: img(2), colors: d.colors }, true)); return; }
  if (d.kind === "appthemes") { el.innerHTML = pv("App 裡的樣子", pvApp({ app_bg: img(0), app_paper: img(1), app_colors: d.app_colors })); const b = $("acCheck"); if (b) b.innerHTML = appThemeCheckHtml(d.app_colors); return; }
  if (d.kind === "polaroid") { el.innerHTML = pv("相框套上照片", pvPolaroid({ ...d, frame: img(0) }), "照片框的比例或位置不對時，改左邊的四個數字。"); return; }
  const cv = img(0), shot = r => `<div style="aspect-ratio:${r}; background:${cv ? `${cssUrl(cv)} center/cover` : "var(--soft)"};"></div>`;
  const small = (r, over, title, lines, font) => `<div class="p-sheet" style="padding:0;">${shot(r)}<div style="padding:12px 14px 14px;"><div class="kicker">${esc(over)}</div><div class="p-name" style="font-size:17px; margin-top:2px; ${font || ""}">${esc(title)}</div>${lines.filter(Boolean).map(l => `<div class="p-by" style="margin-top:4px;">${esc(l)}</div>`).join("")}</div></div>`;
  const days = d.blocks.filter(b => b.type === "day").length || 1;
  let body;
  if (d.kind === "mise") body = small("1", (MISE_KIND[d.mise_kind] || "") + (d.is_affiliate ? "，合作" : ""), d.title || "商品名稱", [d.maker, d.price_text]);
  else if (d.kind === "plans") body = small("4/5", `${days} 天，${(d.cities || []).join("、") || "城市"}`, d.title || "提案標題", [d.subtitle, `文：${d.author_name || ""}${d.source_name ? `　出處：${d.source_name}` : ""}`]);
  else { loadFont(d.style.title_font || "serif"); body = small("16/10", d.issue || "Tabigram.zine", d.title || "標題", [d.subtitle, `文：${d.author_name || ""}　${Math.max(1, Math.ceil(zineChars(d) / 450))} 分鐘`], `font-family:${fontCss(d.style.title_font, "serif").replace(/"/g, "")};`); }
  const url = `${ct.site}?id=${encodeURIComponent(d.id)}&preview=1`, site = pvSite && !d.isNew;
  // 整頁預覽已經開著就不要重載，免得每打一個字就閃一次
  if (site && el.querySelector("iframe")) return;
  el.innerHTML = `<div class="pv"><div class="pv-h"><button class="chip ${site ? "" : "on"}" type="button" data-pv="">小卡</button><button class="chip ${site ? "on" : ""}" type="button" data-pv="1" ${d.isNew ? "disabled" : ""}>網站整頁</button></div>
    ${site ? `<div class="pv-frame"><iframe src="${url}" title="網站上的樣子"></iframe></div><p class="pv-note">顯示上次儲存的內容。</p>` : body + (d.isNew ? `<p class="pv-note">存過一次後，就能看網站整頁的樣子。</p>` : "")}
    ${d.kind === "plans" && !site ? (d.code ? `<div class="plan-code"><small>提案代碼</small><b>${esc(d.code)}</b></div><p class="pv-note">${d.status === "published" ? "把代碼給對方就能用。" : "上架之後代碼才能用。"}</p><div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:8px;"><button class="btn dark sm" type="button" id="planMsgBtn">複製邀請文字</button><button class="btn soft sm" type="button" id="planCardBtn">下載分享小卡</button></div>` : `<p class="pv-note">第一次儲存後會產生提案代碼。</p>`) : ""}</div>`;
  $$("[data-pv]", el).forEach(b => b.addEventListener("click", () => { pvSite = !!b.dataset.pv; el.innerHTML = ""; renderGPreview(); }));
  const mb = $("planMsgBtn");
  if (mb) mb.addEventListener("click", async () => {
    const t = `${d.title}\n打開就能放進你的旅程：${location.origin}/plans/?c=${d.code}\n或在 Tabigram 輸入提案代碼 ${d.code}`;
    try { await navigator.clipboard.writeText(t); toast("已複製，貼給對方就好"); } catch (e) { ask("複製這段文字", { input: "邀請文字", value: t, ok: "好" }); }
  });
  const cb = $("planCardBtn");
  if (cb) cb.addEventListener("click", async () => {
    if (!window.TGPlanCard || !window.qrcode) return toast("QR Code 元件沒載入，請重新整理");
    cb.disabled = true; cb.textContent = "產生中…";
    try { download(await TGPlanCard.render({ title: d.title, subtitle: d.subtitle, days, cities: d.cities, author: d.author_name, code: d.code, url: `${location.origin}/plans/?c=${d.code}`, cover: cv }), `tabigram-plan-${d.code}.png`); }
    catch (e) { toast("產生失敗：" + e.message, 5000); }
    cb.disabled = false; cb.textContent = "下載分享小卡";
  });
}
function readGFields() {
  const d = gdraft, v = id => ($(id) ? $(id).value.trim() : null);
  const set = (k, id) => { const x = v(id); if (x !== null) d[k] = x; };
  set("title", "gTitle"); set("subtitle", "gSubtitle"); set("author_name", "gAuthor"); set("author_url", "gAuthorUrl"); set("issue", "gIssue");
  set("name", "gName"); set("name_en", "gNameEn"); set("artist", "gArtist"); set("artist_en", "gArtistEn"); set("url", "gUrl");
  if ($("gIssueId")) d.issue_id = $("gIssueId").value || null;
  set("maker", "gMaker"); set("price_text", "gPrice"); set("shop_name", "gShopName"); set("shop_url", "gShopUrl"); set("description", "gDesc"); set("spec", "gSpec");
  set("book_author", "gBookAuthor"); set("publisher", "gPublisher"); set("pub_year", "gPubYear"); set("condition", "gCondition");
  set("source_name", "gSourceName"); set("source_url", "gSourceUrl");
  if ($("gKind")) { d.mise_kind = $("gKind").value; const bf = $("bookFields"); if (bf) bf.hidden = !["book", "zine"].includes(d.mise_kind); }
  if ($("gListed")) d.listed = $("gListed").checked;
  if ($("gAff")) d.is_affiliate = $("gAff").checked;
  if ($("gCities")) d.cities = $("gCities").value.split(/[,，、]/).map(s => s.trim()).filter(Boolean).slice(0, 8);
  if ($("gFontTitle")) d.style = { ...d.style, title_font: $("gFontTitle").value, body_font: $("gFontBody").value };
  if ($("gTags")) d.tags = $("gTags").value.split(/[,，、]/).map(s => s.trim()).filter(Boolean).slice(0, 8);
  if (d.isNew) set("id", "gId");
  if ($("cText")) d.colors = { text: $("cText").value, sub: $("cSub").value, accent: $("cAccent").value };
  $$("[data-win]").forEach(inp => { d.photo_window[inp.dataset.win] = Math.max(0, Math.min(1, parseFloat(inp.value) || 0)); });
  if ($("cCap")) d.caption_color = $("cCap").value;
  $$("[data-ac]").forEach(inp => { d.app_colors[inp.dataset.ac] = inp.value; });
  readSchedule(d);
  $$("[data-bk]").forEach(inp => { const b = d.blocks[+inp.dataset.bi]; if (b) b[inp.dataset.bk] = inp.value; });
}
function bindGEditor() {
  const d = gdraft, ct = CT[d.kind];
  $("gBack").addEventListener("click", async () => { if (!await leave()) return; gdraft = null; renderContentList(d.kind); });
  if ($("keptBox")) {
    $("keptUse").addEventListener("click", () => { const x = JSON.parse(d.kept.d); gdraft = { ...d, ...x, kept: null, files: {}, removed: [], dirty: true }; renderGEditor(); });
    $("keptDrop").addEventListener("click", () => { stashDrop(d.kind, d.isNew ? "" : d.id); d.kept = null; $("keptBox").remove(); });
  }
  $$("#app input, #app textarea, #app select").forEach(el => el.addEventListener("input", () => { d.dirty = true; readGFields(); renderGPreview(); }));
  ct.slots.forEach(slot => wireDrop(`drop_${slot.key}`, `inp_${slot.key}`, async files => {
    try { readGFields(); d.files[slot.key] = await processImage(files[0], slot); if (d[slot.key]) d.removed.push(d[slot.key]); d.dirty = true; renderGEditor(); }
    catch (e) { toast(e.message, 5000); }
  }));
  if (d.kind === "zine" || d.kind === "plans") bindZineBlocks();
  $$("#app input[type=checkbox], #app select").forEach(el => el.addEventListener("change", () => { d.dirty = true; readGFields(); renderGPreview(); }));
  bindWorkflow((status, note) => saveG(status, note));
  bindExtras(ct.table, d, deleteG, () => { readGFields(); const c = JSON.parse(stashClean(d)); ["id", "kind", "created_at", "updated_at", "submitted_at", "published_at", "code", "owner_email", "owner", "review_note", "featured", "listed", "fromTrip", "kept"].forEach(k => delete c[k]);
    openGEditor(d.kind, null, null, { ...c, isNew: true, status: "draft", starts_at: null, ends_at: null, [d.title ? "title" : "name"]: (d.title || d.name) + "（複製）" }); });
}
async function saveG(status, note) {
  readGFields();
  const d = gdraft, ct = CT[d.kind];
  const titled = ["zine", "mise", "plans"].includes(d.kind);
  const label = titled ? d.title : d.name;
  if (!label) return toast(titled ? "請填標題" : "請填中文名稱");
  if (["url", "author_url", "shop_url", "source_url"].some(k => d[k] && !/^https:\/\//.test(d[k]))) return toast("連結請用 https:// 開頭");
  if (badSchedule(d)) return toast("結束時間要晚於開始時間");
  const next = status || d.status || "draft", wasNew = d.isNew;
  if (next !== "draft") {
    if (d.kind === "mise" && !d.shop_url) return toast("送審前請填販售連結");
    if (d.kind === "plans" && !d.blocks.some(b => b.type === "stop")) return toast("送審前請至少加一個行程點");
    if (d.kind === "plans") { const n = planNoTz(d.blocks); if (n) return toast(`第 ${n} 天還沒選時區，對方看到的時間會不對`, 5000); }
    if (d.kind === "appthemes" && !appThemeCheck(d.app_colors).ok) return toast("文字對比不夠，請調整顏色（看「顏色」下面的檢查）", 5000);
    const miss = ct.slots.filter(s => !(d.files[s.key] || d[s.key]) && !s.optional && !(d.kind === "themes" && s.key === "overlay"));
    if (miss.length) return toast(`還缺：${miss.map(s => s.label).join("、")}`);
  }
  let typed = false;
  if (d.isNew) {
    typed = !!slugify(d.id);
    d.id = slugify(d.id || d.name_en || d.title) || (d.kind + "-" + Date.now().toString(36));
    const { data: exist } = await T(sb.from(ct.table).select("id").eq("id", d.id).maybeSingle());
    if (exist && typed) return toast(`代號「${d.id}」已經用過了，換一個`);
    if (exist) d.id += "-" + Date.now().toString(36).slice(-4);   // 自動產生的代號撞到（例如複製一份）：加上編號
  }
  const buttons = $$(".save-bar .btn"); buttons.forEach(b => b.disabled = true);
  const msg = $("gMsg");
  try {
    const stamp = Date.now().toString(36);
    const up = async (f, name) => {
      const path = `${ct.folder}/${d.id}/${stamp}-${name}.${f.ext}`;
      const { error } = await T(sb.storage.from("content").upload(path, f.blob, { contentType: f.type, upsert: false, cacheControl: "31536000" }), 60000);
      if (error) throw new Error("上傳圖片失敗：" + error.message);
      return path;
    };
    msg.textContent = "上傳圖片中…";
    for (const slot of ct.slots) if (d.files[slot.key]) { d[slot.key] = await up(d.files[slot.key], slot.key); delete d.files[slot.key]; }
    if (d.kind === "zine" || d.kind === "plans") {
      for (let i = 0; i < d.blocks.length; i++) { const b = d.blocks[i]; if (b._file) { b.src = await up(b._file, "img" + (i + 1)); delete b._file; delete b._preview; } }
    }
    msg.textContent = "儲存中…";
    const base = { id: d.id, status: next };
    if (me.admin && next === "rejected" && note != null) base.review_note = note;
    if (me.admin && next === "published") base.review_note = "";
    let row;
    if (d.kind === "appthemes") row = { ...base, kind: "app", name: d.name, name_en: d.name_en || d.name, artist: d.artist, artist_en: d.artist_en || d.artist, url: d.url, app_bg: d.app_bg || "", app_paper: d.app_paper || "", app_colors: d.app_colors };
    else if (d.kind === "themes") row = { ...base, name: d.name, name_en: d.name_en || d.name, artist: d.artist, artist_en: d.artist_en || d.artist, url: d.url, background: d.background || "", paper: d.paper || "", overlay: d.overlay || "", colors: d.colors };
    else if (d.kind === "polaroid") row = { ...base, name: d.name, name_en: d.name_en || d.name, artist: d.artist, artist_en: d.artist_en || d.artist, url: d.url, frame: d.frame || "", photo_window: d.photo_window, caption_color: d.caption_color };
    else if (d.kind === "mise") row = { ...base, title: d.title, maker: d.maker, kind: d.mise_kind || "goods", price_text: d.price_text, description: d.description, spec: d.spec,
      book_author: d.book_author, publisher: d.publisher, pub_year: d.pub_year, condition: d.condition, shop_name: d.shop_name, shop_url: d.shop_url, is_affiliate: !!d.is_affiliate, tags: d.tags,
      cover: d.cover || "", photo2: d.photo2 || "", photo3: d.photo3 || "", photo4: d.photo4 || "" };
    else if (d.kind === "plans") row = { ...base, title: d.title, subtitle: d.subtitle, author_name: d.author_name, author_url: d.author_url, source_name: d.source_name, source_url: d.source_url,
      ...(me.admin && me.v22 ? { listed: !!d.listed } : {}), cities: d.cities || [], tags: d.tags, cover: d.cover || "", days: Math.max(1, d.blocks.filter(b => b.type === "day").length),
      blocks: d.blocks.map(b => { const o = { ...b }; delete o._file; delete o._preview; delete o._warn; return o; }) };
    else row = { ...base, style: d.style || {}, issue_id: d.issue_id || null, title: d.title, subtitle: d.subtitle, issue: d.issue, author_name: d.author_name, author_url: d.author_url, tags: d.tags, cover: d.cover || "",
      blocks: d.blocks.map(b => { const o = { ...b }; delete o._file; delete o._preview; delete o._warn; return o; }), read_minutes: Math.max(1, Math.ceil(zineChars(d) / 450)) };
    Object.assign(row, scheduleRow(d));
    if (d.isNew) row.sort = 100;
    let { error } = d.isNew ? await T(sb.from(ct.table).insert(row)) : await T(sb.from(ct.table).update(row).eq("id", d.id));
    if (error && error.code === "23505" && d.isNew) {   // 代號被別人還沒公開的作品用掉（創作者看不到別人的草稿）
      if (typed) { d.id = ""; throw new Error(`代號「${row.id}」已經有人用了，換一個`); }
      row.id = d.id += "-" + Date.now().toString(36).slice(-4); ({ error } = await T(sb.from(ct.table).insert(row)));
    }
    if (error) throw new Error("儲存失敗：" + error.message);
    stashDrop(d.kind, wasNew ? "" : d.id);
    toast(savedMsg(next, d));
    if (gdraft !== d) return refreshBadges();   // 存檔途中已經換到別頁
    const kind = d.kind; gdraft = null; viewNo++;
    await renderContentList(kind); if (me.admin) refreshBadges();
  } catch (e) {
    toast(e.message, 6000); if (msg) msg.textContent = "沒有儲存成功，可以再試一次。"; buttons.forEach(b => b.disabled = false);
  }
}
async function deleteG() {
  const d = gdraft, ct = CT[d.kind];
  if (!await ask(`刪除「${d.title || d.name || d.id}」？`, { body: deleteBody(), ok: "刪除", danger: true })) return;
  const { error } = await T(sb.from(ct.table).delete().eq("id", d.id));
  if (error) return toast("刪除失敗：" + error.message, 5000);
  stashDrop(d.kind, d.id);
  toast("已刪除"); const kind = d.kind; gdraft = null; renderContentList(kind); refreshBadges();
}

// ---------- Zine 區塊 ----------
const BLK_ZINE = { text: "段落", image: "圖片", quote: "引言", tip: "旅行小物／小提醒", place: "地點卡" };
const BLK_PLAN = { day: "新的一天", stop: "行程點", tip: "小提醒", image: "圖片" };
let BLK = BLK_ZINE;
// 提案的行程點：種類、時區、幣別。對方輸入代碼後照這些變成行程卡（規則在網站 planToRows、App PlanTrip）
const PLAN_KINDS = { "": "景點、吃的、住的", transit: "交通", transfer: "轉乘（接上一段）", flight: "航班", road: "自駕" };
const PLAN_CUR = { "": "幣別", "NT$": "NT$", "¥": "日圓 ¥", "₩": "韓元 ₩", "US$": "US$", "HK$": "HK$", "€": "€", "£": "£", "฿": "泰銖 ฿", "S$": "S$" };
const PLAN_TZ = { "": "選時區", "Asia/Taipei": "台灣", "Asia/Tokyo": "日本", "Asia/Seoul": "韓國", "Asia/Hong_Kong": "香港、澳門", "Asia/Shanghai": "中國", "Asia/Bangkok": "泰國", "Asia/Ho_Chi_Minh": "越南", "Asia/Singapore": "新加坡", "Asia/Kuala_Lumpur": "馬來西亞", "Asia/Manila": "菲律賓",
  "Asia/Makassar": "峇里島", "Europe/London": "英國", "Europe/Paris": "法國", "Europe/Berlin": "德國", "Europe/Rome": "義大利", "Europe/Madrid": "西班牙", "Europe/Zurich": "瑞士", "America/New_York": "美國東岸", "America/Chicago": "美國中部", "America/Denver": "美國山區", "America/Phoenix": "亞利桑那", "America/Los_Angeles": "美國西岸", "Pacific/Honolulu": "夏威夷",
  "America/Vancouver": "溫哥華", "America/Toronto": "多倫多", "Australia/Sydney": "雪梨", "Australia/Melbourne": "墨爾本", "Pacific/Auckland": "紐西蘭" };
// 新的一天：時區、城市先跟前一天一樣
function newBlock(blocks, type) {
  if (type !== "day") return { type };
  const p = blocks.filter(b => b.type === "day").pop();
  return p ? { type, tz: p.tz || "", city: p.city || "" } : { type };
}
// 第幾天還沒選時區（有航班的那天照機場算，可以不選）；都選了回傳 0
function planNoTz(blocks) {
  const days = [];
  for (const b of blocks) {
    if (b.type === "day") days.push({ tz: b.tz, stop: false, fly: false });
    else if (b.type === "stop") { if (!days.length) days.push({ tz: "", stop: false, fly: false }); const x = days[days.length - 1]; x.stop = true; if (b.kind === "flight") x.fly = true; }
  }
  return days.findIndex(x => x.stop && !x.tz && !x.fly) + 1;
}
// 我的旅程 → 提案的行程。雲端的主行程本來就沒有私人行程、照片、心情、個人筆記；座位也不帶。「取消」只記在個人手札，所以會帶進來
function tripToBlocks(t) {
  const s = (v, n) => (typeof v === "string" || typeof v === "number" ? String(v) : "").trim().slice(0, n), https = v => /^https:\/\//i.test(s(v, 500)) ? s(v, 500) : "";
  const out = [], days = Array.isArray(t && t.days) ? t.days.slice(0, 60) : [];
  for (const day of days) {
    const items = (Array.isArray(day.items) ? day.items : []).filter(x => x && typeof x === "object" && !x.isPrivate);
    const tzs = items.map(x => s(x.startTz, 40)).filter(Boolean);
    out.push({ type: "day", title: s(day.theme, 60), city: s(day.location, 40), tz: tzs[tzs.length - 1] || "" });
    for (const x of items) {
      const b = { type: "stop", kind: "", title: s(x.title, 80), time: x.noTime ? "" : s(x.startTime, 5), end: x.noTime ? "" : s(x.endTime, 5), text: s(x.note, 1000), link: https(x.mapUrl), url: https(x.url), sub: s(x.subtitle, 80) };
      if (Number(x.cost) > 0) { b.cost = String(Number(x.cost)); b.cur = s(x.currency, 8); }
      if (x.type === "flight") Object.assign(b, { kind: "flight", from: s(x.depIata, 3), to: s(x.arrIata, 3), route: s(x.flightNo, 12) });
      else if (x.type === "roadtrip") Object.assign(b, { kind: "road", from: s(x.roadFrom, 60), to: s(x.roadTo, 60), route: s(x.roadHighway, 60), via: s(x.roadStops, 120) });
      const legs = x.type === "transit" && Array.isArray(x.transitLegs) ? x.transitLegs.filter(l => l && typeof l === "object") : [];
      const leg = l => ({ from: s(l.from, 60), to: s(l.to, 60), route: s(l.line, 60) });
      if (x.type === "transit") Object.assign(b, { kind: "transit" }, legs[0] ? leg(legs[0]) : {});
      out.push(b);
      legs.slice(1).forEach(l => out.push({ type: "stop", kind: "transfer", ...leg(l) }));
    }
  }
  return out;
}
async function pickMyTrip() {
  const { data, error } = await T(sb.from("trips").select("id,title,updated_at").eq("owner_id", user.id).order("updated_at", { ascending: false }).limit(100));
  if (error) return toast("讀不到你的旅程：" + errMsg(error), 5000);
  if (!(data || []).length) return toast("雲端還沒有你的旅程。先用同一個帳號在網站或 App 排好、登入同步", 5000);
  const p = panel(`<h2>帶入哪一趟旅程？</h2><p>行程、時間、地點、交通和備註會帶進來。私人行程、照片、心情、個人筆記、座位不會帶。</p><div class="find-list">${data.map((x, i) => `<a href="#" data-tr="${i}">${esc(x.title || "未命名旅行")}<span>更新 ${esc(String(x.updated_at || "").slice(0, 10))}</span></a>`).join("")}</div><div class="dlg-b"><button class="btn soft" type="button" data-close>取消</button></div>`);
  $$("[data-tr]", p).forEach(a => a.addEventListener("click", async e => {
    e.preventDefault(); const x = data[+a.dataset.tr], d = gdraft; p.close();
    if (d.blocks.length && !await ask("換成這趟旅程的行程？", { body: "現在寫好的行程會被換掉。", ok: "換掉" })) return;
    const r = await T(sb.from("trips").select("payload").eq("id", x.id).eq("owner_id", user.id).maybeSingle());
    if (r.error || !r.data) return toast("這趟旅程讀不出來，再試一次", 5000);
    if (gdraft !== d) return;
    readGFields(); d.blocks = tripToBlocks(r.data.payload); d.fromTrip = true; d.dirty = true;
    if (!d.title) d.title = String(x.title || "").slice(0, 60);
    if (!(d.cities || []).length) d.cities = [...new Set(d.blocks.filter(b => b.type === "day").map(b => b.city).filter(Boolean))].slice(0, 8);
    renderGEditor(); toast("帶進來了，還沒儲存");
  }));
}
function zineChars(d) { return (d.blocks || []).reduce((n, b) => n + String(b.text || "").length + String(b.title || "").length, 0) + String(d.subtitle || "").length; }
function zineBlocksHtml(d) {
  const plan = d.kind === "plans"; BLK = plan ? BLK_PLAN : BLK_ZINE;
  let dayN = 0;
  const b2 = (b, i) => {
    const ta = (k, ph) => `<textarea data-bi="${i}" data-bk="${k}" placeholder="${esc(ph)}">${esc(b[k] || "")}</textarea>`;
    const inp = (k, ph) => `<input data-bi="${i}" data-bk="${k}" value="${esc(b[k] || "")}" placeholder="${esc(ph)}" aria-label="${esc(ph)}">`;
    const sel = (k, label, o) => `<select data-bi="${i}" data-bk="${k}" ${k === "kind" ? "data-bkind" : ""} aria-label="${label}">${b[k] && !o[b[k]] ? `<option value="${esc(b[k])}" selected>${esc(b[k])}</option>` : ""}${Object.entries(o).map(([v, t]) => `<option value="${v}" ${(b[k] || "") === v ? "selected" : ""}>${t}</option>`).join("")}</select>`;
    let body = "";
    if (b.type === "text") body = ta("text", "段落文字。段落之間空一行；**粗體** 可以用。");
    else if (b.type === "image") body = `<div class="blk-img">${b._preview || b.src ? `<img src="${esc(b._preview || urlOf("content", b.src))}" alt="">` : ""}<label class="btn soft sm" >選擇圖片<input type="file" accept="image/png,image/jpeg,image/webp" data-bimg="${i}" hidden></label></div>${(b._warn || []).map(w => `<div class="slot-warn">${esc(w)}</div>`).join("")}${inp("caption", "圖說（選填）")}`;
    else if (b.type === "quote") body = ta("text", "引言內容") + inp("by", "說的人（選填）");
    else if (b.type === "tip") body = inp("title", "例如：旅行好物｜折疊水壺") + ta("text", "一兩句說明");
    else if (b.type === "day") body = `<div class="kicker" style="margin-bottom:6px;">第 ${++dayN} 天</div>` + inp("title", "這一天的主題，例如：東山散步") + `<div class="blk-2">${inp("city", "城市，例如：京都（抓天氣用）")}${sel("tz", "時區", PLAN_TZ)}</div>`;
    else if (b.type === "stop") {
      const k = PLAN_KINDS[b.kind] ? b.kind : "", move = k && k !== "flight";
      body = `<div class="blk-3">${sel("kind", "種類", PLAN_KINDS)}${inp("time", "開始 09:30")}${inp("end", "結束 10:30")}</div>`
        + (k === "transfer" ? "" : inp("title", k ? "標題（可以空白，會寫成 起點 → 終點）" : "地點，例如：南禪寺"))
        + (k ? `<div class="blk-3">${inp("from", k === "flight" ? "出發機場 TPE" : "起點")}${inp("to", k === "flight" ? "抵達機場 NRT" : "終點")}${inp("route", k === "flight" ? "航班 BR198" : k === "road" ? "公路（選填）" : "路線，例如：JR山手線")}</div>` : inp("sub", "分店、入口（選填）"))
        + (k === "road" ? inp("via", "途經點，用、分開（選填）") : "")
        + ta("text", "一兩句說明：怎麼去、待多久、推薦什麼")
        + `<div class="blk-3">${sel("cur", "幣別", PLAN_CUR)}${inp("cost", "費用（選填）")}${move ? "" : inp("url", "官網、訂位 https://…")}</div>` + (move ? "" : inp("link", "地圖連結（選填，https://…）"));
    }
    else if (b.type === "place") body = inp("title", "地點名稱，例如：下鴨神社") + ta("text", "一句話介紹") + inp("link", "地圖連結（選填，https://…）");
    return `<div class="blk"><div class="blk-head"><span class="kicker">${String(i + 1).padStart(2, "0")} · ${BLK[b.type]}</span>
      <button class="icon-btn" type="button" data-bup="${i}" ${i === 0 ? "disabled" : ""} aria-label="往上">↑</button><button class="icon-btn" type="button" data-bdown="${i}" ${i === d.blocks.length - 1 ? "disabled" : ""} aria-label="往下">↓</button><button class="icon-btn rm" type="button" data-brm="${i}" aria-label="移除" style="color:var(--danger);">✕</button></div>${body}</div>`;
  };
  return `<section class="card section"><div class="section-head"><h2>${plan ? "行程" : "內文"}</h2><p>${plan ? `${d.blocks.filter(b => b.type === "day").length || 0} 天 · ${d.blocks.filter(b => b.type === "stop").length} 個行程點` : `約 ${zineChars(d)} 字 · 一篇 300～500 字最剛好`}</p></div>
    ${d.blocks.map(b2).join("") || `<div class="empty-note">還沒有內容。用下面的按鈕加一段。</div>`}
    ${plan ? `<div class="note-box calm" id="tripNote" ${d.fromTrip ? "" : "hidden"}>已經從你的旅程帶進來。上架前請看一遍備註，把訂位代號、電話這類個人資料刪掉。</div>` : ""}
    <div class="blk-add">${plan ? `<button class="btn dark sm" type="button" id="fromTrip">從我的旅程帶入</button>` : ""}${Object.entries(BLK).map(([k, v]) => `<button class="btn soft sm" type="button" data-badd="${k}">＋ ${v}</button>`).join("")}</div></section>`;
}
function bindZineBlocks() {
  const d = gdraft;
  const rerender = () => { readGFields(); d.dirty = true; renderGEditor(); };
  $$("[data-badd]").forEach(b => b.addEventListener("click", () => { readGFields(); d.blocks.push(newBlock(d.blocks, b.dataset.badd)); d.dirty = true; renderGEditor(); }));
  $$("[data-brm]").forEach(b => b.addEventListener("click", () => { readGFields(); const [x] = d.blocks.splice(+b.dataset.brm, 1); if (x && x.src) d.removed.push(x.src); rerender(); }));
  const mv = (i, j) => { readGFields(); [d.blocks[i], d.blocks[j]] = [d.blocks[j], d.blocks[i]]; rerender(); };
  $$("[data-bup]").forEach(b => b.addEventListener("click", () => mv(+b.dataset.bup, +b.dataset.bup - 1)));
  $$("[data-bdown]").forEach(b => b.addEventListener("click", () => mv(+b.dataset.bdown, +b.dataset.bdown + 1)));
  $$("[data-bkind]").forEach(s => s.addEventListener("change", rerender));
  const ft = $("fromTrip"); if (ft) ft.addEventListener("click", pickMyTrip);
  $$("[data-bimg]").forEach(inp => inp.addEventListener("change", async () => {
    const f = inp.files[0]; if (!f) return;
    try { readGFields(); const r = await processImage(f, { w: 1600, h: 1600, fit: "max", fmt: "jpeg", maxKB: 500 }); const b = d.blocks[+inp.dataset.bimg]; if (b.src) d.removed.push(b.src); b._file = r; b._preview = r.preview; b._warn = r.warn; d.dirty = true; renderGEditor(); }
    catch (e) { toast(e.message, 5000); }
  }));
}

// =====================================================================
// 製作規範：圖解＋可以下載的製作範本（PNG，在 Photoshop／Procreate 裡當底圖）
// =====================================================================
const SPEC_SVG = {
  stickers: `<svg viewBox="0 0 220 220" width="150" aria-hidden="true"><rect x="10" y="10" width="200" height="200" fill="#F3F1EC" stroke="#D6D2CA"/><rect x="26" y="26" width="168" height="168" fill="none" stroke="#FF4F00"/><circle cx="110" cy="110" r="70" fill="#fff" stroke="#191919" stroke-width="2"/><circle cx="110" cy="110" r="62" fill="#FFE6DA"/><text x="110" y="114" font-size="12" text-anchor="middle" fill="#191919" font-weight="700">主角</text><text x="110" y="205" font-size="10" text-anchor="middle" fill="#6E6A63">512×512 · 白邊 6～10px</text></svg>`,
  themes: `<svg viewBox="0 0 120 213" width="120" aria-hidden="true"><rect x="1" y="1" width="118" height="211" rx="6" fill="#E5E0D5" stroke="#D6D2CA"/><rect x="1" y="1" width="118" height="28" fill="rgba(25,25,25,.15)"/><rect x="1" y="184" width="118" height="28" fill="rgba(25,25,25,.15)"/><rect x="10" y="47" width="100" height="120" rx="5" fill="#F6F3EC" stroke="#FF4F00"/><text x="60" y="18" font-size="7" text-anchor="middle" fill="#191919">0–250 IG 會蓋住</text><text x="60" y="200" font-size="7" text-anchor="middle" fill="#191919">1670–1920 IG 會蓋住</text><text x="60" y="104" font-size="7.5" text-anchor="middle" fill="#191919">行程卡片區</text><text x="60" y="114" font-size="6.5" text-anchor="middle" fill="#6E6A63">左右 90 · 上下 420–1500</text><text x="60" y="124" font-size="6.5" text-anchor="middle" fill="#6E6A63">裝飾層這裡保持透明</text></svg>`,
  polaroid: `<svg viewBox="0 0 120 144" width="120" aria-hidden="true"><rect x="1" y="1" width="118" height="142" fill="#FBF9F4" stroke="#D6D2CA"/><rect x="10" y="10" width="100" height="101" fill="#6E8FB5" opacity=".55" stroke="#FF4F00"/><text x="60" y="62" font-size="7.5" text-anchor="middle" fill="#191919">照片（挖空透明）</text><text x="60" y="72" font-size="6.5" text-anchor="middle" fill="#191919">左 0.08 上 0.07 寬 0.84 高 0.70</text><text x="60" y="130" font-size="7.5" text-anchor="middle" fill="#6E6A63">寫字區</text></svg>`,
  mise: `<svg viewBox="0 0 120 120" width="120" aria-hidden="true"><rect x="1" y="1" width="118" height="118" fill="#F3F1EC" stroke="#D6D2CA"/><rect x="22" y="22" width="76" height="76" fill="none" stroke="#FF4F00"/><text x="60" y="58" font-size="8" text-anchor="middle" fill="#191919">商品放中間</text><text x="60" y="70" font-size="6.5" text-anchor="middle" fill="#6E6A63">1200×1200 · 不加字</text></svg>`,
  plans: `<svg viewBox="0 0 120 150" width="110" aria-hidden="true"><rect x="1" y="1" width="118" height="148" fill="#D9D3C7" stroke="#D6D2CA"/><rect x="12" y="12" width="96" height="90" fill="none" stroke="#FF4F00"/><text x="60" y="58" font-size="8" text-anchor="middle" fill="#191919">主角放這裡</text><text x="60" y="125" font-size="6.5" text-anchor="middle" fill="#6E6A63">1200×1500 · 下方可能被裁</text></svg>`,
  zine: `<svg viewBox="0 0 160 100" width="160" aria-hidden="true"><rect x="1" y="1" width="158" height="98" fill="#D9D3C7" stroke="#D6D2CA"/><rect x="25" y="1" width="110" height="98" fill="none" stroke="#FF4F00"/><text x="80" y="52" font-size="8" text-anchor="middle" fill="#191919">主角放中間</text><text x="80" y="62" font-size="6.5" text-anchor="middle" fill="#6E6A63">1600×1000 · 左右可能被裁</text></svg>`,
};
const TEMPLATES = {
  stickers: [{ label: "貼紙範本 512×512", w: 512, h: 512, draw(g, W, H) { g.strokeStyle = "#FF4F00"; g.setLineDash([12, 8]); g.lineWidth = 3; g.strokeRect(24, 24, W - 48, H - 48); g.setLineDash([]); label(g, "主角放在虛線裡；外圍留 6～10px 白邊；背景要透明", W / 2, H - 10, 16); } }],
  themes: [{ label: "背景／裝飾層範本 1080×1920", w: 1080, h: 1920, draw(g, W, H) {
    g.fillStyle = "rgba(25,25,25,.18)"; g.fillRect(0, 0, W, 250); g.fillRect(0, H - 250, W, 250);
    g.strokeStyle = "#FF4F00"; g.lineWidth = 6; g.setLineDash([24, 16]); g.strokeRect(130, 310, W - 260, 1280); g.setLineDash([]); g.fillStyle = "rgba(255,79,0,.18)"; g.fillRect(130, 220, W - 260, 70); g.fillRect(130, 1605, W - 260, 45);
    label(g, "標題文字在這一條", W / 2, 266, 30); label(g, "日期和網址在這一條", W / 2, 1638, 30);
    label(g, "0–250：Instagram 會蓋住", W / 2, 140, 40); label(g, "1670–1920：Instagram 會蓋住", W / 2, H - 110, 40);
    label(g, "卡片區（左右 130、上下 310–1590）", W / 2, 960, 40); label(g, "裝飾層在這塊盡量保持透明", W / 2, 1020, 34);
  } }, { label: "紙卡材質範本 512×512", w: 512, h: 512, draw(g, W, H) { g.strokeStyle = "rgba(255,79,0,.6)"; g.lineWidth = 2; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke(); label(g, "要能無縫拼接（上下左右接得起來）", W / 2, H - 14, 16); } }],
  polaroid: [{ label: "相框範本 1200×1440", w: 1200, h: 1440, draw(g, W, H) {
    g.fillStyle = "#FBF9F4"; g.fillRect(0, 0, W, H); g.clearRect(W * .08, H * .07, W * .84, H * .7);
    g.strokeStyle = "#FF4F00"; g.lineWidth = 5; g.setLineDash([20, 14]); g.strokeRect(W * .08, H * .07, W * .84, H * .7); g.setLineDash([]);
    label(g, "照片位置：這裡要挖空（透明）", W / 2, H * .42, 40); label(g, "左 0.08 上 0.07 寬 0.84 高 0.70（可以改，在後台填）", W / 2, H * .47, 30);
    label(g, "寫字區", W / 2, H * .88, 40);
  } }],
  zine: [{ label: "封面範本 1600×1000", w: 1600, h: 1000, draw(g, W, H) { g.fillStyle = "#D9D3C7"; g.fillRect(0, 0, W, H); g.strokeStyle = "#FF4F00"; g.lineWidth = 6; g.setLineDash([24, 16]); g.strokeRect(250, 0, W - 500, H); g.setLineDash([]); label(g, "主角放在虛線裡（手機上左右可能被裁掉）", W / 2, H / 2, 44); } }],
};
function label(g, t, x, y, size) { g.setLineDash([]); g.font = `700 ${size}px 'Noto Sans TC', sans-serif`; g.textAlign = "center"; g.lineWidth = size / 5; g.strokeStyle = "rgba(255,255,255,.9)"; g.strokeText(t, x, y); g.fillStyle = "#191919"; g.fillText(t, x, y); }
function downloadTemplate(kind, i) {
  const t = TEMPLATES[kind][i], c = document.createElement("canvas"); c.width = t.w; c.height = t.h;
  t.draw(c.getContext("2d"), t.w, t.h);
  c.toBlob(b => { download(b, `tabigram-template-${kind}-${t.w}x${t.h}.png`); }, "image/png");
}
function specCard(kind) {
  const open = !me.admin;   // 創作者預設展開
  return `<details class="spec" ${open ? "open" : ""}><summary><b>製作規範與範本</b>${open ? "" : "（點開）"}</summary>
    <div style="display:flex; gap:16px; flex-wrap:wrap; align-items:flex-start; margin-top:10px;">
      <div style="flex:none;">${SPEC_SVG[kind] || ""}</div>
      <div style="flex:1; min-width:240px;">${SPEC[kind]}
        <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:10px;">${(TEMPLATES[kind] || []).map((t, i) => `<button type="button" class="btn soft sm" data-tpl="${kind}:${i}">下載${esc(t.label)}</button>`).join("")}</div>
      </div>
    </div></details>`;
}
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-tpl]"); if (b) { const [k, i] = b.dataset.tpl.split(":"); downloadTemplate(k, +i); } });

// =====================================================================
// Zine 期數（管理員）：一季一期；首頁放當季號，過季的收進往期書架
// =====================================================================
let issues = [];
const SEASON = { spring: "春", summer: "夏", autumn: "秋", winter: "冬", special: "特別號" };
const issueLabel = x => `No.${String(x.number).padStart(2, "0")} ${x.name || SEASON[x.season] || ""}${x.title ? `・${x.title}` : ""}`;
async function loadIssues() {
  const { data, error } = await T(sb.from("zine_issues").select("*").order("starts_on", { ascending: false }));
  issues = error ? [] : (data || []);
  return !error;
}
function issuesSectionHtml() {
  const today = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
  const current = issues.filter(x => x.published && x.starts_on <= today).sort((a, b) => b.starts_on.localeCompare(a.starts_on))[0];
  return `<section class="card" style="margin-bottom:14px;">
    <div class="section-head"><h2>期數</h2><p>開始日期到了就自動變成「當季號」，舊的自動收進往期書架</p></div>
    ${issues.length ? `<table class="mini"><thead><tr><th>期數</th><th>開始</th><th>狀態</th><th></th></tr></thead><tbody>${issues.map((x, i) => `<tr><td>${esc(issueLabel(x))}</td><td>${esc(x.starts_on)}</td><td>${x.id === (current && current.id) ? `<span class="pill on">當季號</span>` : x.published ? (x.starts_on > today ? `<span class="pill review">已排程</span>` : `<span class="pill draft">往期</span>`) : `<span class="pill draft">未發布</span>`}</td><td style="text-align:right;"><button class="btn soft sm" type="button" data-issue="${i}">編輯</button></td></tr>`).join("")}</tbody></table>` : `<div class="empty-note">還沒有期數。沒有期數時，Zine 首頁會列出所有文章。</div>`}
    <div style="margin-top:10px;"><button class="btn go sm" type="button" id="issueNew">＋ 新增一期</button></div>
    <div id="issueEdit"></div></section>`;
}
function bindIssues() {
  const nb = $("issueNew"); if (!nb) return;
  nb.addEventListener("click", () => openIssue(null));
  $$("[data-issue]").forEach(b => b.addEventListener("click", () => openIssue(issues[+b.dataset.issue])));
}
function openIssue(x) {
  const today = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
  const m = new Date(Date.now() + 8 * 3600e3).getUTCMonth() + 1;
  const guess = m >= 3 && m <= 5 ? "spring" : m >= 6 && m <= 8 ? "summer" : m >= 9 && m <= 11 ? "autumn" : "winter";
  const it = x || { id: "", number: (issues[0] ? issues[0].number + 1 : 1), name: SEASON[guess], title: "", season: guess, year: new Date().getFullYear(), starts_on: today, intro: "", cover: "", paper: "", paper_scale: 512, accent: "#FF4F00", published: false };
  const files = {};
  $("issueEdit").innerHTML = `<div class="card" style="margin-top:12px; "><div class="fields">
    <div class="field"><label>代號（英文，例如 2026-autumn）</label><input id="iId" value="${esc(it.id)}" ${x ? "readonly" : ""} placeholder="${it.year}-${guess}"></div>
    <div class="field"><label>期數號碼</label><input id="iNum" type="number" min="0" value="${esc(it.number)}"></div>
    <div class="field"><label>季節</label><select id="iSeason">${Object.entries(SEASON).map(([k, v]) => `<option value="${k}" ${it.season === k ? "selected" : ""}>${v}</option>`).join("")}</select></div>
    <div class="field"><label>名稱（顯示在期數旁邊）</label><input id="iName" value="${esc(it.name)}" placeholder="秋"></div>
    <div class="field full"><label>這一期的標題</label><input id="iTitle" value="${esc(it.title)}" placeholder="慢慢走的秋天"></div>
    <div class="field full"><label>前言（一兩句）</label><textarea id="iIntro" style="min-height:70px;">${esc(it.intro)}</textarea></div>
    <div class="field"><label>開始日期（這天起成為當季號）</label><input id="iStart" type="date" value="${esc(it.starts_on)}"></div>
    <div class="field"><label>主色</label><input id="iAccent" type="color" value="${safeColor(it.accent, "#FF4F00")}"></div>
  </div>
  <div class="slot" style="margin-top:14px;"><div class="slot-img">${it.cover ? `<img src="${esc(urlOf("content", it.cover))}" alt="">` : ""}</div><div><b>這一期的封面</b> <span class="kicker">1600×1000 · JPG</span><label class="drop" style="margin-top:8px;" id="iCoverDrop"><b>選擇圖片</b><input type="file" accept="image/*" id="iCoverInp" hidden></label><div id="iCoverMsg"></div></div></div>
  <div class="slot"><div class="slot-img sq" style="${it.paper ? `background:${cssUrl(urlOf("content", it.paper))} 0 0 / 55px;` : ""}"></div><div><b>這一期的紙張（選填）</b> <span class="kicker">1024×1024 · 無縫 JPG</span><label class="drop" style="margin-top:8px;" id="iPaperDrop"><b>選擇紙張</b>，沒有就用「App 設定」裡的<input type="file" accept="image/*" id="iPaperInp" hidden></label><div id="iPaperMsg"></div></div></div>
  <label class="check" style="margin-top:10px;"><input type="checkbox" id="iPub" ${it.published ? "checked" : ""}><span><b>發布</b>開始日期到了就會出現在 Zine 首頁</span></label>
  <div style="display:flex; gap:8px; margin-top:12px;"><button class="btn dark sm" type="button" id="iSave">儲存這一期</button><button class="btn soft sm" type="button" id="iCancel">取消</button></div></div>`;
  const pick = (dropId, inpId, msgId, key, spec) => wireDrop(dropId, inpId, async fs => { try { files[key] = await processImage(fs[0], spec); $(msgId).innerHTML = files[key].warn.map(w => `<div class="slot-warn">${esc(w)}</div>`).join("") + `<div class="slot-warn" style="color:var(--ok);">已選好，儲存時上傳</div>`; } catch (e) { toast(e.message, 5000); } });
  pick("iCoverDrop", "iCoverInp", "iCoverMsg", "cover", { w: 1600, h: 1000, fit: "cover", fmt: "jpeg", maxKB: 600 });
  pick("iPaperDrop", "iPaperInp", "iPaperMsg", "paper", { w: 1024, h: 1024, fit: "cover", fmt: "jpeg", maxKB: 600 });
  $("iCancel").addEventListener("click", () => { $("issueEdit").innerHTML = ""; });
  $("iSave").addEventListener("click", async () => {
    const id = x ? x.id : (slugify($("iId").value) || `${new Date().getFullYear()}-${$("iSeason").value}`);
    const row = { id, number: +$("iNum").value || 0, season: $("iSeason").value, name: $("iName").value.trim(), title: $("iTitle").value.trim(), intro: $("iIntro").value.trim(), starts_on: $("iStart").value || today, accent: $("iAccent").value, published: $("iPub").checked, year: +($("iStart").value || today).slice(0, 4), updated_at: new Date().toISOString() };
    for (const key of ["cover", "paper"]) if (files[key]) {
      const path = `zine/issues/${id}/${Date.now().toString(36)}-${key}.jpg`;
      const { error } = await T(sb.storage.from("content").upload(path, files[key].blob, { contentType: "image/jpeg", cacheControl: "31536000" }), 60000);
      if (error) return toast("上傳失敗：" + error.message, 5000);
      row[key] = path;
    }
    const { error } = x ? await T(sb.from("zine_issues").update(row).eq("id", id)) : await T(sb.from("zine_issues").insert(row));
    if (error) return toast(needV3(error) ? "請先執行 SUPABASE_ADMIN_V4.sql" : "儲存失敗：" + error.message, 5000);
    toast("已儲存"); renderContentList("zine");
  });
  $("issueEdit").scrollIntoView({ behavior: "smooth", block: "nearest" });
}
