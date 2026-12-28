// 公告與通知、開關與連結、季節限定色、Zine／選物頁面設定、頁面文案
let anns = [];
async function renderAnnounce() {
  const vw = viewNo;
  if (!me.v3) { $("app").innerHTML = v3Message("公告"); return; }
  const [a, c] = await Promise.all([T(sb.from("app_announcements").select("*").order("date", { ascending: false }).order("id", { ascending: false })), T(sb.from("app_config").select("*").eq("key", "notice").maybeSingle())]);
  if (vw !== viewNo) return;
  if (a.error) { $("app").innerHTML = needV3(a.error) ? v3Message("公告") : `<section class="card center"><p>${esc(a.error.message)}</p></section>`; return; }
  anns = a.data || [];
  const n = (c.data && c.data.value) || {};
  const today = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
  $("app").innerHTML = `<h1>公告與通知</h1>
    <section class="card">
      <div class="section-head"><h2>App 上方通知條</h2><p>臨時的消息：維修、新功能、活動。使用者可以關掉，換新內容會再出現。</p></div>
      <div class="fields">
        <div class="field full"><label class="check" style="border:0; padding:0;"><input type="checkbox" id="nOn" ${n.on ? "checked" : ""}><span><b>顯示通知</b></span></label></div>
        <div class="field full"><label for="nText">內容（中文）</label><input id="nText" value="${esc(n.text || "")}" maxlength="80" placeholder="例如：12/1 晚上 10 點系統維護 30 分鐘"></div>
        <div class="field full"><label for="nTextEn">內容（英文，選填）</label><input id="nTextEn" value="${esc(n.text_en || "")}" maxlength="120"></div>
        <div class="field"><label for="nLink">連結（選填）</label><input id="nLink" value="${esc(n.link || "")}" placeholder="https://…"></div>
        <div class="field"><label for="nUntil">顯示到哪天（選填）</label><input id="nUntil" type="date" value="${esc(n.until || "")}"></div>
        <div class="field"><label for="nLevel">樣式</label><select id="nLevel"><option value="info" ${n.level !== "warn" ? "selected" : ""}>一般（米色）</option><option value="warn" ${n.level === "warn" ? "selected" : ""}>重要（橘色）</option></select></div>
      </div>
      <div style="margin-top:12px;"><button class="btn dark sm" type="button" id="nSave">儲存通知</button></div>
    </section>
    <div class="bar"><span class="kicker">更新公告 · ${anns.length} 則</span><button class="btn go" type="button" id="aNew">＋ 寫一則更新公告</button></div>
    <p class="lead" style="margin-top:-4px;">App 打開時，如果有使用者還沒看過的最新公告，會跳出來一次（第一次使用的新朋友不會跳）。也可以從選單「更新內容」看。</p>
    <div id="aEdit"></div>
    <div class="list">${anns.map((x, i) => `<article class="card"><div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;"><span class="pack-name">${esc(x.title || x.version)}</span><span class="pill ${x.published ? "on" : "draft"}">${x.published ? "已發布" : "草稿"}</span><span class="kicker">${esc(x.date)} · 版本 ${esc(x.version)}</span><span class="sp" style="flex:1;"></span><button class="btn soft sm" type="button" data-aedit="${i}">編輯</button></div>
        <ol style="margin:8px 0 0; padding-left:20px; font-size:14px;">${(x.items || []).map(it => `<li>${esc(it.zh)}</li>`).join("")}</ol></article>`).join("") || `<div class="empty-note">還沒有雲端公告，App 目前顯示的是程式裡內建的那一則。</div>`}</div>`;
  $("nSave").addEventListener("click", async () => {
    const value = { on: $("nOn").checked, text: $("nText").value.trim(), text_en: $("nTextEn").value.trim(), link: $("nLink").value.trim(), until: $("nUntil").value, level: $("nLevel").value };
    if (value.link && !/^https:\/\//.test(value.link)) return toast("連結請用 https:// 開頭");
    const { error } = await T(sb.from("app_config").upsert({ key: "notice", value, updated_at: new Date().toISOString() }));
    toast(error ? "儲存失敗：" + error.message : (value.on ? "通知已更新，使用者重新打開 App 就看得到" : "通知已關閉"), 4000); if (!error) cleanForm($("nSave"));
  });
  const openA = x => {
    const it = x || { version: today, date: today, title: "", title_en: "", items: [], published: false };
    $("aEdit").innerHTML = `<section class="card" style="margin-bottom:12px; "><div class="fields">
      <div class="field"><label for="aVer">版本（不能重複，App 用來判斷看過沒）</label><input id="aVer" value="${esc(it.version)}" ${x ? "readonly" : ""}></div>
      <div class="field"><label for="aDate">日期</label><input id="aDate" type="date" value="${esc(it.date)}"></div>
      <div class="field"><label for="aTitle">標題（中文）</label><input id="aTitle" value="${esc(it.title)}" placeholder="12 月更新"></div>
      <div class="field"><label for="aTitleEn">標題（英文）</label><input id="aTitleEn" value="${esc(it.title_en)}" placeholder="December update"></div>
      <div class="field full"><label for="aItems">內容（中文，一行一項）</label><textarea id="aItems" placeholder="交通改成景點之間的細條\n台鐵、高鐵可以直接查班次">${esc((it.items || []).map(v => v.zh).join("\n"))}</textarea></div>
      <div class="field full"><label for="aItemsEn">內容（英文，一行一項，順序對應中文）</label><textarea id="aItemsEn">${esc((it.items || []).map(v => v.en || "").join("\n"))}</textarea></div>
      <div class="field full"><label class="check" style="border:0; padding:0;"><input type="checkbox" id="aPub" ${it.published ? "checked" : ""}><span><b>發布</b><br><span>勾選後 App 會顯示這則公告</span></span></label></div>
    </div><div style="display:flex; gap:8px; margin-top:12px;"><button class="btn dark sm" type="button" id="aSave">儲存</button><button class="btn soft sm" type="button" id="aCancel">取消</button>${x ? `<button class="btn danger" type="button" id="aDel" style="margin-left:auto;">刪除</button>` : ""}</div></section>`;
    $("aCancel").addEventListener("click", () => { $("aEdit").innerHTML = ""; });
    $("aSave").addEventListener("click", async () => {
      const zh = $("aItems").value.split("\n").map(s => s.trim()).filter(Boolean), en = $("aItemsEn").value.split("\n").map(s => s.trim());
      const row = { version: $("aVer").value.trim(), date: $("aDate").value || today, title: $("aTitle").value.trim(), title_en: $("aTitleEn").value.trim(), items: zh.map((z, k) => ({ zh: z, en: en[k] || "" })), published: $("aPub").checked };
      if (!row.version) return toast("請填版本");
      if (!row.items.length) return toast("至少寫一項內容");
      const { error } = x ? await T(sb.from("app_announcements").update(row).eq("id", x.id)) : await T(sb.from("app_announcements").insert(row));
      if (error) return toast("儲存失敗：" + error.message, 5000);
      toast(row.published ? "已發布，使用者下次打開 App 會看到" : "已存成草稿"); renderAnnounce();
    });
    const del = $("aDel"); if (del) del.addEventListener("click", async () => { if (!await ask("刪除這則公告？", { body: deleteBody(), ok: "刪除", danger: true })) return; const { error } = await T(sb.from("app_announcements").delete().eq("id", x.id)); toast(error ? error.message : "已刪除"); renderAnnounce(); });
    $("aEdit").scrollIntoView({ behavior: "smooth", block: "start" });
  };
  $("aNew").addEventListener("click", () => openA(null));
  $$("[data-aedit]").forEach(b => b.addEventListener("click", () => openA(anns[+b.dataset.aedit])));
}

// =====================================================================
// App 設定：功能開關、連結、Zine 紙張
// =====================================================================
const FLAGS = [
  ["timetable", "台鐵／高鐵查班次", "關掉後，選車站不會出現「查班次」"],
  ["jam_party", "果醬派對", "選單裡的果醬派對入口"],
  ["zine_link", "選單顯示 Tabigram.zine", "Zine 準備好公開時再打開"],
  ["mise_link", "選單顯示 Tabigram.mise（選物）", "選物準備好公開時再打開"],
  ["naver_korea", "韓國改用 NAVER 地圖（預設值）", "使用者自己在個人設定改過的不受影響"],
  ["analytics", "匿名使用統計", "關掉後所有使用者都不再送統計"],
];
// 這幾個開關在 App 端是「沒設定＝關閉」，後台勾選框也要照這個顯示，才不會看起來開著其實是關的
const OFF_BY_DEFAULT = ["zine_link", "mise_link"];
async function renderSettings(which) {
  const vw = viewNo;
  if (!me.v3) { $("app").innerHTML = v3Message("App 設定"); return; }
  const { data, error } = await T(sb.from("app_config").select("*"));
  if (vw !== viewNo) return;
  if (error) { $("app").innerHTML = needV3(error) ? v3Message("App 設定") : `<section class="card center"><p>${esc(error.message)}</p></section>`; return; }
  const cfg = Object.fromEntries((data || []).map(r => [r.key, r.value || {}]));
  const flags = cfg.flags || {}, links = cfg.links || {}, zine = cfg.zine || {}, donate = cfg.donate || {}, mise = cfg.mise || {};
  let seasonal = JSON.parse(JSON.stringify((cfg.seasonal && cfg.seasonal.list) || []));
  let paperFile = null;
  const on = (id, f) => { const el = $(id); if (el) el.addEventListener("click", f); };
  if (which === "seasonal") $("app").innerHTML = `<h1>季節限定色</h1><p class="lead">在設定的日期之間，加進分享卡的配色，排在最前面。過期自動消失，選過的人會退回預設色。</p>
    <section class="card">
      <div class="fields" style="margin-bottom:12px;">
        <div class="field"><label>配色選單下的提示文字（空白就不顯示）</label><input id="ssHint" value="${esc((cfg.seasonal && cfg.seasonal.hint) || "")}" maxlength="40" placeholder="還有更多顏色！季節限定色不定期上架"></div>
        <div class="field"><label>英文版提示（可不填）</label><input id="ssHintEn" value="${esc((cfg.seasonal && cfg.seasonal.hint_en) || "")}" maxlength="60" placeholder="More colors coming — seasonal drops!"></div>
      </div>
      <div id="ssRows"></div>
      <div style="margin-top:12px; display:flex; gap:8px; flex-wrap:wrap;"><button class="btn soft sm" type="button" id="ssAdd">＋ 新增一個顏色</button><button class="btn dark sm" type="button" id="ssSave">儲存季節限定色與提示</button></div>
      <p class="hint" style="margin-top:8px;">「外框」是卡片最外圍的背景；「票卡」是中間放行程文字的那張卡。填了漸層色（2～6 個）就會變成金屬／鐳射那種漸層，不填就是單色。</p></section>`;
  else $("app").innerHTML = `<h1>開關與連結</h1><p class="lead">改完按各自的「儲存」，網站和 App 重新打開就會套用。</p>
    <section class="card"><div class="section-head"><h2>功能開關</h2><p>出問題時可以先關掉，不用改程式</p></div>
      ${FLAGS.map(([k, t, s]) => `<label class="check"><input type="checkbox" data-flag="${k}" ${(OFF_BY_DEFAULT.includes(k) ? flags[k] === true : flags[k] !== false) ? "checked" : ""}><span><b>${t}</b>${s}</span></label>`).join("")}
      <div style="margin-top:12px;"><button class="btn dark sm" type="button" id="sFlags">儲存功能開關</button></div></section>
    <section class="card section"><div class="section-head"><h2>連結</h2><p>App 裡「關於」、意見回饋會用到</p></div>
      <div class="fields">
        <div class="field"><label>Instagram</label><input id="lIg" value="${esc(links.instagram || "")}" placeholder="https://www.instagram.com/…"></div>
        <div class="field"><label>Threads</label><input id="lTh" value="${esc(links.threads || "")}" placeholder="https://www.threads.net/@…"></div>
        <div class="field full"><label>客服 Email</label><input id="lMail" value="${esc(links.support_email || "")}" placeholder="support@tabigram.info"></div>
      </div><div style="margin-top:12px;"><button class="btn dark sm" type="button" id="sLinks">儲存連結</button></div></section>
    <section class="card section"><div class="section-head"><h2>贊助</h2><p>打開後，App 選單會出現「贊助 Tabigram」，按下去先看到你的說明，再連到贊助平台（例如 Buy Me a Coffee、Ko-fi、Portaly）。Tabigram 不經手金流。</p></div>
      <label class="check" style="border:0; padding:0;"><input type="checkbox" id="dOn" ${donate.on ? "checked" : ""}><span><b>打開贊助</b></span></label>
      <div class="fields" style="margin-top:10px;">
        <div class="field full"><label>贊助連結</label><input id="dUrl" value="${esc(donate.url || "")}" placeholder="https://…" inputmode="url"></div>
        <div class="field"><label>選單上的文字</label><input id="dLabel" value="${esc(donate.label || "贊助 Tabigram")}" maxlength="20"></div>
        <div class="field"><label>按鈕文字</label><input id="dBtn" value="${esc(donate.button || "前往贊助")}" maxlength="20"></div>
        <div class="field full"><label>說明（使用者會看到）</label><textarea id="dNote" rows="3" placeholder="Tabigram 由一個人經營，沒有廣告、不賣資料。如果它陪你走過一趟好旅行，歡迎請我喝杯咖啡。">${esc(donate.note || "")}</textarea></div>
      </div>
      <div style="margin-top:12px;"><button class="btn dark sm" type="button" id="sDonate">儲存贊助設定</button></div></section>
    <section class="card section"><div class="section-head"><h2>Tabigram.zine 頁面</h2><p>紙張材質、名稱、強調色</p></div>
      <div class="slot"><div class="slot-img sq" id="zpPrev" style="${zine.paper ? `background:${cssUrl(urlOf("content", zine.paper))} 0 0 / 55px;` : ""}"></div>
        <div><b>紙張材質</b> <span class="kicker">1024×1024 · JPG · 無縫</span>
          <label class="drop" style="margin-top:8px;" id="zpDrop"><b>選擇紙張圖片</b>，或拖到這裡<input type="file" accept="image/png,image/jpeg,image/webp" id="zpInput" hidden></label>
          <div id="zpWarn"></div>
          <details class="spec"><summary><b>上傳規範</b></summary>${SPEC.zinePaper}</details></div></div>
      <div class="fields" style="margin-top:14px;">
        <div class="field"><label>名稱</label><input id="zName" value="${esc((zine.name || "Tabigram.zine").replace(/TabigrAm/g, "Tabigram"))}"></div>
        <div class="field"><label>紙張顯示大小（px，數字越小紋理越細）</label><input id="zScale" type="number" min="128" max="2048" value="${esc(zine.paper_scale || 512)}"></div>
        <div class="field"><label>強調色</label><input id="zAccent" type="color" value="${esc(zine.accent || "#FF4F00")}"></div>
      </div>
      <div class="field" style="margin-top:10px;"><label for="zLook">預設版本（讀者也可以在頁面上方切換）</label><select id="zLook"><option value="riso" ${zine.look !== "news" ? "selected" : ""}>網版套色版（彩色）</option><option value="news" ${zine.look === "news" ? "selected" : ""}>報紙版（黑白、網點照片）</option></select></div>
      <label class="check" style="border:0; padding:0; margin-top:10px;"><input type="checkbox" id="zSamples" ${zine.show_samples !== false ? "checked" : ""}><span><b>還沒有文章時，顯示範例內容</b>關掉後，沒有上架的文章時會顯示「第一期，正在印刷中」。有上架的文章時範例本來就不會出現。</span></label>
      <div style="margin-top:12px; display:flex; gap:8px; flex-wrap:wrap;"><button class="btn dark sm" type="button" id="sZine">儲存 Zine 設定</button><a class="btn ghost sm" href="../zine/" target="_blank" rel="noopener">打開 Zine 頁面</a></div></section>
    <section class="card section"><div class="section-head"><h2>Tabigram.mise 選物</h2><p>App 選單的「選物」入口在上面的「功能開關」打開</p></div>
      <label class="check" style="border:0; padding:0;"><input type="checkbox" id="mSamples" ${mise.show_samples !== false ? "checked" : ""}><span><b>還沒有商品時，顯示範例商品</b>關掉後，沒有上架的商品時會顯示「貨架還在整理中」。每件商品的販售連結在「選物」分頁裡填。</span></label>
      <div style="margin-top:12px; display:flex; gap:8px; flex-wrap:wrap;"><button class="btn dark sm" type="button" id="sMise">儲存選物設定</button><a class="btn ghost sm" href="../mise/" target="_blank" rel="noopener">打開選物頁面</a></div></section>`;
  renderSeasonalRows(seasonal);
  // 從「版型樣本」帶進來：先放進清單，還沒儲存、也還沒上架
  window.addSeasonSamples = list => { if (!$("ssRows")) return; list.forEach((x, i) => seasonal.push({ id: Date.now().toString(36) + i, on: false, kind: "outer", group: "季節限定", starts_on: "", ends_on: "", ...JSON.parse(JSON.stringify(x)) })); renderSeasonalRows(seasonal); toast("已經帶進來，設好日期、勾上架，再按儲存"); };
  on("ssAdd", () => {
    const y = new Date().getFullYear();
    seasonal.push({ id: Date.now().toString(36), on: true, kind: "outer", name: "", name_en: "", group: `${y} 冬季限定`, bg: "#B8323A", text: "#FFFFFF", grad: [], starts_on: "", ends_on: "" });
    renderSeasonalRows(seasonal);
  });
  on("ssSave", () => {
    readSeasonalRows(seasonal);
    const bad = seasonal.find(x => !x.name || !/^#[0-9a-f]{6}$/i.test(x.bg) || !/^#[0-9a-f]{6}$/i.test(x.text) || (x.starts_on && x.ends_on && x.starts_on > x.ends_on));
    if (bad) return toast(bad.name ? `「${bad.name}」的日期或顏色不對` : "每個顏色都要有名稱");
    const clean = seasonal.map(x => { const o = { ...x }; delete o._sel; if (!(o.grad || []).length) { delete o.grad; delete o.gradPos; } return o; });
    save("seasonal", { list: clean, hint: $("ssHint").value.trim(), hint_en: $("ssHintEn").value.trim() }, "季節限定色已更新，使用者重新打開 App 就看得到", $("ssSave"));
  });
  on("sDonate", () => {
    const v = { on: $("dOn").checked, url: $("dUrl").value.trim(), label: $("dLabel").value.trim() || "贊助 Tabigram", button: $("dBtn").value.trim() || "前往贊助", note: $("dNote").value.trim() };
    if (v.url && !/^https:\/\//.test(v.url)) return toast("贊助連結請用 https:// 開頭");
    if (v.on && !v.url) return toast("要打開贊助，先填贊助連結");
    save("donate", v, v.on ? "贊助已打開，選單會出現「" + v.label + "」" : "贊助設定已儲存（目前關閉）", $("sDonate"));
  });
  const save = async (key, value, ok, btn) => { const { error } = await T(sb.from("app_config").upsert({ key, value, updated_at: new Date().toISOString() })); toast(error ? "儲存失敗：" + error.message : ok, 4000); if (!error) cleanForm(btn); };
  on("sFlags", () => { const v = { ...flags }; $$("[data-flag]").forEach(i => v[i.dataset.flag] = i.checked); save("flags", v, "功能開關已更新", $("sFlags")); });
  on("sLinks", () => {
    const v = { instagram: $("lIg").value.trim(), threads: $("lTh").value.trim(), support_email: $("lMail").value.trim() };
    if ([v.instagram, v.threads].some(x => x && !/^https:\/\//.test(x))) return toast("連結請用 https:// 開頭");
    save("links", v, "連結已更新", $("sLinks"));
  });
  wireDrop("zpDrop", "zpInput", async files => {
    try { paperFile = await processImage(files[0], { w: 1024, h: 1024, fit: "cover", fmt: "jpeg", maxKB: 600 }); $("zpPrev").style.background = `${cssUrl(paperFile.preview)} 0 0 / 55px`; $("zpWarn").innerHTML = paperFile.warn.map(w => `<div class="slot-warn">${esc(w)}</div>`).join("") + `<div class="slot-warn" style="color:var(--ok);">已選好，按「儲存 Zine 設定」才會上傳</div>`; }
    catch (e) { toast(e.message, 5000); }
  });
  on("sZine", async () => {
    const v = { ...zine, name: $("zName").value.trim() || "Tabigram.zine", paper_scale: Math.max(128, Math.min(2048, +$("zScale").value || 512)), accent: $("zAccent").value, show_samples: $("zSamples").checked, look: $("zLook").value === "news" ? "news" : "riso" };
    if (paperFile) {
      const path = `zine/paper/${Date.now().toString(36)}.jpg`;
      const { error } = await T(sb.storage.from("content").upload(path, paperFile.blob, { contentType: "image/jpeg", cacheControl: "31536000" }), 60000);
      if (error) return toast("上傳失敗：" + error.message, 5000);
      v.paper = path; paperFile = null;
    }
    save("zine", v, "Zine 設定已更新", $("sZine"));
  });
  on("sMise", () => save("mise", { ...mise, show_samples: $("mSamples").checked }, "選物設定已更新", $("sMise")));
}

// =====================================================================
// 頁面文案：入口頁、亮點頁上標了 data-cms 的文字，可以在這裡改
// - 原本的字直接從頁面讀出來（不用在這裡另外抄一份）
// - 「存成草稿」→ 用預覽連結看（網址加 ?cms=draft）→ 沒問題再「發布」
// - 沒填的欄位就用頁面原本的字；英文沒填，英文版就用原本的英文翻譯
// =====================================================================
const CMS_PAGES = [
  { url: "../", name: "入口頁（landing）", preview: "../?home&cms=draft", live: "../?home", en: true },
  { url: "../highlights/", name: "亮點頁（highlights）", preview: "../highlights/?cms=draft", live: "../highlights/", en: false },
];
async function readCmsFields(pg) {
  const html = await (await fetch(pg.url, { cache: "no-store" })).text();
  const doc = new DOMParser().parseFromString(html, "text/html");
  return [...doc.querySelectorAll("[data-cms]")].map(el => ({ key: el.getAttribute("data-cms"), label: el.getAttribute("data-cms-label") || el.getAttribute("data-cms"), def: el.textContent.trim() }));
}
async function renderPages() {
  const vw = viewNo;
  if (!me.admin) return;
  $("app").innerHTML = `<section class="card center"><p class="hint">讀取頁面中…</p></section>`;
  const [{ data }, ...fields] = await Promise.all([T(sb.from("app_config").select("key,value").in("key", ["pages", "pages_draft"])), ...CMS_PAGES.map(pg => readCmsFields(pg).catch(() => []))]);
  if (vw !== viewNo) return;
  const cfg = Object.fromEntries((data || []).map(r => [r.key, r.value || {}]));
  const live = cfg.pages || {}, draft = cfg.pages_draft || null;
  const cur = draft || live;
  const changed = draft && JSON.stringify(draft) !== JSON.stringify(live);
  $("app").innerHTML = `<h1>頁面文案</h1>
    <p class="lead">改入口頁、亮點頁上的文字，不用動程式。<b>沒填的欄位會用頁面原本的字</b>。先「存成草稿」用預覽連結看看，沒問題再「發布」，使用者重新打開就會看到。${changed ? `<br><span class="pill draft">有還沒發布的草稿</span>` : ""}</p>
    ${CMS_PAGES.map((pg, i) => `<section class="card section"><div class="section-head"><h2>${esc(pg.name)}</h2><p><a href="${pg.preview}" target="_blank" rel="noopener">預覽草稿</a>　·　<a href="${pg.live}" target="_blank" rel="noopener">目前的頁面</a></p></div>
      ${fields[i].length ? fields[i].map(f => { const v = cur[f.key] || {}; return `<div class="field full cms-f"><label>${esc(f.label)} <small class="code">${esc(f.key)}</small></label>
        <div class="hint" style="margin:-2px 0 6px;">原本：${esc(f.def)}</div>
        <textarea data-cms-zh="${esc(f.key)}" rows="${f.def.length > 60 ? 3 : 1}" placeholder="（沒填就用原本的字）" maxlength="600">${esc(v.zh || "")}</textarea>
        ${pg.en ? `<input data-cms-en="${esc(f.key)}" value="${esc(v.en || "")}" placeholder="English（選填）" maxlength="600" style="margin-top:6px;">` : ""}</div>`; }).join("") : `<p class="hint">讀不到這一頁的欄位。</p>`}
    </section>`).join("")}
    <div class="save-bar"><span class="msg">草稿只有用預覽連結才看得到；發布後所有人都會看到。</span>
      <button class="btn soft" type="button" id="cmsReset">清空全部（回到原本的字）</button>
      <button class="btn dark" type="button" id="cmsDraft">存成草稿</button>
      <button class="btn go" type="button" id="cmsPublish">發布</button></div>`;
  const collect = () => {
    const out = {};
    $$("[data-cms-zh]").forEach(t => { const k = t.dataset.cmsZh, zh = t.value.trim(); if (zh) (out[k] = out[k] || {}).zh = zh.slice(0, 600); });
    $$("[data-cms-en]").forEach(t => { const k = t.dataset.cmsEn, en = t.value.trim(); if (en) (out[k] = out[k] || {}).en = en.slice(0, 600); });
    return out;
  };
  const put = async (key, value) => { const { error } = await T(sb.from("app_config").upsert({ key, value, updated_at: new Date().toISOString() })); if (error) throw error; };
  $("cmsDraft").addEventListener("click", async () => { try { await put("pages_draft", collect()); toast("草稿已儲存，用「預覽草稿」看看"); renderPages(); } catch (e) { toast("儲存失敗：" + e.message, 5000); } });
  $("cmsPublish").addEventListener("click", async () => {
    if (!await ask("發布新的文案？", { body: "所有人重新打開頁面就會看到。", ok: "發布" })) return;
    try { const v = collect(); await put("pages_draft", v); await put("pages", v); toast("已發布"); renderPages(); } catch (e) { toast("發布失敗：" + e.message, 5000); }
  });
  $("cmsReset").addEventListener("click", async () => { if (!await ask("清空所有欄位？", { body: "還要按「存成草稿」或「發布」才會生效。", ok: "清空" })) return; $$("[data-cms-zh], [data-cms-en]").forEach(t => { t.value = ""; }); });
}

// ---------- 季節限定色：每一列一個顏色 ----------
function renderSeasonalRows(list) {
  const box = $("ssRows"); if (!box) return;
  if (box.dataset.ready) box.closest("section").dataset.dirty = "1";
  box.dataset.ready = "1";
  const today = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
  box.innerHTML = list.map((x, i) => {
    const grad = (x.grad || []).filter(c => /^#[0-9a-f]{6}$/i.test(c));
    if (grad.length !== (x.grad || []).length) x.grad = grad;
    const live = x.on && (!x.starts_on || today >= x.starts_on) && (!x.ends_on || today <= x.ends_on);
    const bgCss = grad.length >= 2 ? gradCss(x, GRAD_DIR[x.gradDir] || GRAD_DIR.diag) : safeColor(x.bg, "#cccccc");
    return `<div class="ss-row" data-ss="${i}">
      <div class="ss-swatch" style="background:${bgCss}; color:${safeColor(x.text, "#191919")};">Aa<small>${x.kind === "inner" ? "票卡" : "外框"}</small></div>
      <div class="fields" style="margin:0; flex:1;">
        <div class="field"><label>名稱</label><input data-k="name" value="${esc(x.name || "")}" placeholder="聖誕紅" maxlength="20"></div>
        <div class="field"><label>英文名稱</label><input data-k="name_en" value="${esc(x.name_en || "")}" placeholder="Holiday Red" maxlength="20"></div>
        <div class="field"><label>群組（選單上的分類）</label><input data-k="group" value="${esc(x.group || "")}" placeholder="2026 冬季限定" maxlength="20"></div>
        <div class="field"><label>用在</label><select data-k="kind"><option value="outer" ${x.kind !== "inner" ? "selected" : ""}>外框背景</option><option value="inner" ${x.kind === "inner" ? "selected" : ""}>票卡</option></select></div>
        <div class="field"><label>主色</label><input type="color" data-k="bg" value="${safeColor(x.bg, "#B8323A")}"></div>
        <div class="field"><label>文字顏色</label><input type="color" data-k="text" value="${safeColor(x.text, "#FFFFFF")}"></div>
        <div class="field full"><label>漸層（選填）：拖拉色標調位置，點色標換顏色</label>
          <div class="grad-ed" data-gi="${i}">
            <div class="grad-bar" style="background:${gradCss(x)};">${(x.grad || []).map((c, j) => `<button type="button" class="grad-stop${(x._sel || 0) === j ? " on" : ""}" data-j="${j}" style="left:${gradPos(x, j) * 100}%; background:${safeColor(c, "#ffffff")};" aria-label="色標 ${j + 1}"></button>`).join("")}</div>
            <div class="grad-tools">${(x.grad || []).length ? `<input type="color" class="grad-color" value="${safeColor((x.grad || [])[x._sel || 0], "#ffffff")}" aria-label="這個色標的顏色"><span class="hint">色標 ${(x._sel || 0) + 1}／${x.grad.length}・位置 ${Math.round(gradPos(x, x._sel || 0) * 100)}%</span><button type="button" class="btn ghost sm grad-del">刪掉這個色標</button>` : `<span class="hint">目前是單色</span>`}
              <button type="button" class="btn soft sm grad-add">＋ 加一個色標</button>${(x.grad || []).length ? `<button type="button" class="btn ghost sm grad-clear">改回單色</button>` : ""}</div>
            <div class="grad-tools" style="margin-top:8px;"><span class="hint">方向</span>${[["diag", "斜的"], ["h", "橫條"], ["v", "直條"]].map(([k, l]) => `<button type="button" class="chip grad-dir ${(x.gradDir || "diag") === k ? "on" : ""}" data-dir="${k}">${l}</button>`).join("")}
              <span class="hint" style="margin-left:6px;">一鍵套用</span>${Object.entries(GRAD_PRESETS).map(([k, v]) => `<button type="button" class="chip grad-preset" data-preset="${k}">${v.name}</button>`).join("")}</div>
            <p class="hint" style="margin-top:6px;">要做條紋（例如彩虹旗），把兩個色標拖到同一個位置，就會變成俐落的分界。</p>
          </div></div>
        <div class="field"><label>開始日期</label><input type="date" data-k="starts_on" value="${esc(x.starts_on || "")}"></div>
        <div class="field"><label>結束日期</label><input type="date" data-k="ends_on" value="${esc(x.ends_on || "")}"></div>
        <div class="field full" style="display:flex; gap:12px; align-items:center; flex-wrap:wrap;"><label class="check" style="border:0; padding:0;"><input type="checkbox" data-k="on" ${x.on ? "checked" : ""}><span><b>上架</b></span></label>
          <span class="pill ${live ? "pub" : "draft"}">${live ? "現在 App 裡看得到" : x.on ? "還沒到日期／已過期" : "沒有上架"}</span>
          <button class="btn danger" type="button" data-ssdel="${i}" style="margin-left:auto;">刪除</button></div>
      </div></div>`;
  }).join("") || `<p class="empty-note">還沒有季節限定色。按「新增一個顏色」開始，例如聖誕紅、櫻花粉、盛夏海藍。</p>`;
  box.querySelectorAll("input:not(.grad-color), select").forEach(el => el.addEventListener("change", () => { readSeasonalRows(list); renderSeasonalRows(list); }));
  box.querySelectorAll(".grad-ed").forEach(ed => wireGradEditor(ed, list));
  box.querySelectorAll("[data-ssdel]").forEach(b => b.addEventListener("click", () => { readSeasonalRows(list); list.splice(+b.dataset.ssdel, 1); renderSeasonalRows(list); }));
}
// 漸層色標：顏色 grad[]、位置 gradPos[]（0～1）。沒有位置就平均分配
function gradPos(x, j) { const n = (x.grad || []).length; const p = x.gradPos && x.gradPos[j]; return typeof p === "number" && isFinite(p) ? p : n > 1 ? j / (n - 1) : 0; }
const GRAD_DIR = { diag: "135deg", h: "180deg", v: "90deg" };
function gradCss(x, dir) {
  const g = x.grad || []; if (g.length < 2) return safeColor(x.bg, "#cccccc");
  return `linear-gradient(${dir || "90deg"}, ${g.map((c, j) => `${safeColor(c, "#ffffff")} ${(gradPos(x, j) * 100).toFixed(1)}%`).join(", ")})`;
}
// 一鍵套用：之後還是可以拖拉、換色
const GRAD_PRESETS = {
  pride: { name: "彩虹（驕傲）", dir: "h", stops: (() => { const c = ["#E40303", "#FF8C00", "#FFED00", "#008026", "#004DFF", "#750787"]; const o = []; c.forEach((k, i) => { o.push([k, i / 6], [k, (i + 1) / 6]); }); return o; })() },
  gold: { name: "香檳金", dir: "diag", stops: [["#7A5A22", 0], ["#E9D29A", 0.3], ["#B48A3E", 0.55], ["#F7E7B4", 0.8], ["#8C6A2E", 1]] },
  holo: { name: "鐳射", dir: "diag", stops: [["#9EEBFF", 0], ["#E2C6FF", 0.25], ["#FFC6E3", 0.5], ["#FFF1B8", 0.75], ["#B8FFE0", 1]] },
};
function normalizeGrad(x) {
  const g = (x.grad || []).map((c, j) => ({ c, p: gradPos(x, j) })).sort((a, b) => a.p - b.p);
  const sel = x.grad && x.grad[x._sel || 0];
  x.grad = g.map(o => o.c); x.gradPos = g.map(o => Math.round(o.p * 1000) / 1000);
  if (sel) x._sel = Math.max(0, x.grad.indexOf(sel));
}
function wireGradEditor(ed, list) {
  const x = list[+ed.dataset.gi]; if (!x) return;
  const bar = ed.querySelector(".grad-bar"), redraw = () => renderSeasonalRows(list);
  const live = () => { bar.style.background = gradCss(x); const sw = ed.closest(".ss-row").querySelector(".ss-swatch"); if (sw && (x.grad || []).length >= 2) sw.style.background = gradCss(x, GRAD_DIR[x.gradDir] || GRAD_DIR.diag); };
  ed.querySelectorAll(".grad-stop").forEach(st => {
    const j = +st.dataset.j;
    st.addEventListener("pointerdown", e => {
      e.preventDefault(); st.setPointerCapture(e.pointerId); x._sel = j;
      ed.querySelectorAll(".grad-stop").forEach(o => o.classList.toggle("on", o === st));
      const move = ev => {
        const r = bar.getBoundingClientRect(), p = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width));
        x.gradPos = (x.grad || []).map((_, k) => gradPos(x, k)); x.gradPos[j] = p; st.style.left = p * 100 + "%"; live();
      };
      const up = () => { st.removeEventListener("pointermove", move); st.removeEventListener("pointerup", up); st.removeEventListener("pointercancel", up); normalizeGrad(x); redraw(); };
      st.addEventListener("pointermove", move); st.addEventListener("pointerup", up); st.addEventListener("pointercancel", up);
    });
  });
  const col = ed.querySelector(".grad-color");
  if (col) col.addEventListener("input", () => { x.grad[x._sel || 0] = col.value; const st = ed.querySelector(`.grad-stop[data-j="${x._sel || 0}"]`); if (st) st.style.background = col.value; live(); });
  if (col) col.addEventListener("change", redraw);
  const add = ed.querySelector(".grad-add");
  if (add) add.addEventListener("click", () => {
    x.grad = x.grad || []; x.gradPos = x.grad.map((_, k) => gradPos(x, k));
    if (x.grad.length >= 12) return toast("最多 12 個色標");
    if (!x.grad.length) { x.grad = [x.bg || "#B8323A", "#FFFFFF"]; x.gradPos = [0, 1]; x._sel = 1; }
    else { const last = x.gradPos[x.gradPos.length - 1] || 0; x.grad.push(x.grad[x.grad.length - 1]); x.gradPos.push(Math.min(1, last < 0.9 ? last + 0.1 : 1)); x._sel = x.grad.length - 1; normalizeGrad(x); }
    redraw();
  });
  const del = ed.querySelector(".grad-del");
  if (del) del.addEventListener("click", () => { const j = x._sel || 0; x.gradPos = x.grad.map((_, k) => gradPos(x, k)); x.grad.splice(j, 1); x.gradPos.splice(j, 1); x._sel = 0; if (x.grad.length < 2) { x.grad = []; x.gradPos = []; } redraw(); });
  ed.querySelectorAll(".grad-dir").forEach(b => b.addEventListener("click", () => { x.gradDir = b.dataset.dir; redraw(); }));
  ed.querySelectorAll(".grad-preset").forEach(b => b.addEventListener("click", () => {
    const pr = GRAD_PRESETS[b.dataset.preset]; if (!pr) return;
    x.grad = pr.stops.map(s => s[0]); x.gradPos = pr.stops.map(s => s[1]); x.gradDir = pr.dir; x._sel = 0;
    if (b.dataset.preset === "pride") { if (!x.name) x.name = "驕傲彩虹"; if (!x.name_en) x.name_en = "Pride"; x.text = "#FFFFFF"; x.bg = "#750787"; }
    redraw();
  }));
  const clr = ed.querySelector(".grad-clear");
  if (clr) clr.addEventListener("click", () => { x.grad = []; x.gradPos = []; redraw(); });
}
function readSeasonalRows(list) {
  $$("#ssRows .ss-row").forEach(row => {
    const x = list[+row.dataset.ss]; if (!x) return;
    row.querySelectorAll("[data-k]").forEach(el => {
      const k = el.dataset.k;
      if (k === "on") x.on = el.checked;
      else x[k] = el.value.trim();
    });
  });
}
