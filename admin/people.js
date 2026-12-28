// 創作者名單、意見回饋
async function renderCreators() {
  const vw = viewNo;
  if (!me.v3) { $("app").innerHTML = v3Message("創作者名單"); return; }
  const { data, error } = await T(sb.from("creators").select("*").order("created_at", { ascending: false }));
  if (vw !== viewNo) return;
  if (error) { $("app").innerHTML = needV3(error) ? v3Message("創作者名單") : `<section class="card center"><p>${esc(error.message)}</p></section>`; return; }
  const list = data || [];
  const perms = [["can_stickers", "貼紙"], ["can_themes", "主題"], ["can_polaroid", "拍立得"], ["can_zine", "Zine"], ["can_mise", "選物"], ["can_plans", "旅行提案"]];
  $("app").innerHTML = `<h1>創作者</h1><p class="lead">加入名單的人，用這個 Email 登入 Tabigram 後打開 <b>${esc(location.origin)}/admin/</b>，就能上傳、存草稿、送審（只看得到自己的內容）。發布由你決定。</p>
    <section class="card"><div class="section-head"><h2>新增創作者</h2><p>用對方登入 Tabigram 的 Email</p></div>
      <div class="fields">
        <div class="field"><label for="cEmail">Email</label><input id="cEmail" type="email" placeholder="artist@example.com" autocapitalize="off"></div>
        <div class="field"><label for="cName">顯示名稱</label><input id="cName" placeholder="蛋白人"></div>
        <div class="field full"><label>可以做</label><div style="display:flex; gap:14px; flex-wrap:wrap;">${perms.map(([k, l]) => `<label style="display:flex; gap:6px; align-items:center;"><input type="checkbox" data-np="${k}" checked> ${l}</label>`).join("")}</div></div>
        <div class="field full"><label for="cNote">備註（只有你看得到）</label><input id="cNote" placeholder="合作內容、聯絡方式"></div>
      </div><div style="margin-top:12px;"><button class="btn go sm" type="button" id="cAdd">加入名單</button></div></section>
    <div class="bar"><span class="kicker">${list.length} 位 · ${list.filter(c => c.active).length} 位啟用中</span></div>
    <section class="card scroll-x"><table class="mini"><thead><tr><th>Email</th><th>名稱</th>${perms.map(([, l]) => `<th>${l}</th>`).join("")}<th>啟用</th><th></th></tr></thead><tbody>
      ${list.map((c, i) => `<tr><td>${esc(c.email)}</td><td>${esc(c.display_name)}</td>${perms.map(([k]) => `<td><input type="checkbox" data-cp="${i}:${k}" ${c[k] ? "checked" : ""}></td>`).join("")}<td><input type="checkbox" data-cp="${i}:active" ${c.active ? "checked" : ""}></td><td><button class="btn danger" type="button" data-cdel="${i}" style="padding:4px 10px;">移除</button></td></tr>`).join("") || `<tr><td colspan="10" class="empty-note">還沒有創作者</td></tr>`}
    </tbody></table></section>`;
  $("cAdd").addEventListener("click", async () => {
    const email = $("cEmail").value.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return toast("Email 格式不對");
    const row = { email, display_name: $("cName").value.trim(), note: $("cNote").value.trim(), active: true };
    $$("[data-np]").forEach(i => row[i.dataset.np] = i.checked);
    const { error } = await T(sb.from("creators").upsert(row));
    if (error) return toast("加入失敗：" + error.message, 5000);
    toast(`已加入 ${email}`); renderCreators();
  });
  $$("[data-cp]").forEach(inp => inp.addEventListener("change", async () => {
    const [i, k] = inp.dataset.cp.split(":"); const c = list[+i];
    const { error } = await T(sb.from("creators").update({ [k]: inp.checked }).eq("email", c.email));
    if (error) { inp.checked = !inp.checked; return toast("更新失敗：" + error.message, 5000); }
    toast("已更新");
  }));
  $$("[data-cdel]").forEach(b => b.addEventListener("click", async () => {
    const c = list[+b.dataset.cdel];
    if (!await ask(`把 ${c.email} 從名單移除？`, { body: "做好的內容會留著，但這個人不能再登入後台。", ok: "移除", danger: true })) return;
    const { error } = await T(sb.from("creators").delete().eq("email", c.email));
    toast(error ? "移除失敗：" + error.message : "已移除"); renderCreators();
  }));
}

const FB_CAT = { bug: "問題回報", idea: "建議", love: "喜歡", other: "其他" };
let feedback = [], fbFilter = { cat: "all", open: true, q: "" }, fbError = "";
async function loadFeedback() {
  if (!me.admin) return;
  const { data, error } = await T(sb.from("feedback").select("*").order("created_at", { ascending: false }).limit(500));
  fbError = error ? error.message : "";
  feedback = data || [];
}
function updateFbCount() { badges.feedback = feedback.filter(f => !f.handled).length; paintNav(); }
function renderFeedback() {
  updateFbCount();
  if (fbError) {
    $("app").innerHTML = `<section class="card center"><h1>還讀不到回饋</h1><p>請先在 Supabase 的 SQL Editor 執行 SUPABASE_ADMIN_V2.sql（讓管理員可以讀取回饋）。</p><p style="font-size:12px;">${esc(fbError)}</p></section>`;
    return;
  }
  const list = fbVisible();
  const count = c => feedback.filter(f => (c === "all" || f.category === c) && (!fbFilter.open || !f.handled)).length;
  const chip = (k, label) => `<button type="button" class="chip ${fbFilter.cat === k ? "on" : ""}" data-cat="${k}">${label} ${count(k)}</button>`;
  const fmt = t => { const d = new Date(t); return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };
  $("app").innerHTML = `
    <h1>意見回饋</h1>
    <p class="lead">使用者在 App「意見回饋」和「選車站 → 告訴我們」送出的內容。處理完按「已處理」，就會從待處理清單收起來。</p>
    <div class="fb-tools">
      ${chip("all", "全部")}${chip("bug", "問題回報")}${chip("idea", "建議")}${chip("love", "喜歡")}${chip("other", "其他")}
      <button type="button" class="chip ${fbFilter.open ? "on" : ""}" id="fbOpen">只看待處理</button>
      <input class="fb-search" id="fbSearch" type="search" placeholder="搜尋內容、Email（例如「車站資料」）" value="${esc(fbFilter.q)}">
    </div>
    <div class="list" id="fbList">${fbListHtml(list, fmt)}</div>`;
  bindFeedbackActions();
  $$("[data-cat]").forEach(b => b.addEventListener("click", () => { fbFilter.cat = b.dataset.cat; renderFeedback(); }));
  $("fbOpen").addEventListener("click", () => { fbFilter.open = !fbFilter.open; renderFeedback(); });
  const si = $("fbSearch");
  const run = () => { fbFilter.q = si.value; clearTimeout(si._t); si._t = setTimeout(() => { $("fbList").innerHTML = fbListHtml(fbVisible(), fmt); bindFeedbackActions(); }, 250); };
  si.addEventListener("input", e => { if (!e.isComposing) run(); });
  si.addEventListener("compositionend", run);
}
function fbVisible() {
  const q = fbFilter.q.trim().toLowerCase();
  return feedback.filter(f => (fbFilter.cat === "all" || f.category === fbFilter.cat) && (!fbFilter.open || !f.handled)
    && (!q || `${f.message} ${f.email || ""} ${f.page_info || ""} ${f.admin_note || ""}`.toLowerCase().includes(q)));
}
function bindFeedbackActions() {
  $$("[data-fnote]").forEach(i => i.addEventListener("change", async () => {
    const f = feedback.find(x => x.id === Number(i.dataset.fnote)), v = i.value.trim();
    const { error } = await T(sb.from("feedback").update({ admin_note: v }).eq("id", f.id));
    if (error) return toast("備註沒有存成功：" + error.message, 5000);
    f.admin_note = v; toast("備註已儲存");
  })); $$("[data-handled]").forEach(b => b.addEventListener("click", () => toggleHandled(Number(b.dataset.handled), b))); }
function fbListHtml(list, fmt) {
  return `${list.map(f => `<article class="card fb ${f.handled ? "done" : ""}">
        <div class="fb-head"><span class="fb-cat ${esc(f.category)}">${esc(FB_CAT[f.category] || f.category)}</span><span>${esc(fmt(f.created_at))}</span>${f.email ? `<a href="mailto:${esc(f.email)}">${esc(f.email)}</a>` : `<span>沒有留 Email</span>`}</div>
        <div class="fb-msg">${esc(f.message)}</div>
        ${f.page_info ? `<div class="fb-info">${esc(f.page_info)}</div>` : ""}
        <div class="fb-foot">${"admin_note" in f ? `<div class="field"><input data-fnote="${f.id}" value="${esc(f.admin_note || "")}" maxlength="500" placeholder="內部備註（只有管理員看得到）" aria-label="內部備註"></div>` : `<span class="sp"></span>`}
          ${f.email ? `<a class="btn soft sm" href="mailto:${esc(f.email)}?subject=${encodeURIComponent("Tabigram 回覆你的意見")}">回信</a>` : ""}
          <button class="btn ${f.handled ? "ghost" : "dark"} sm" type="button" data-handled="${f.id}">${f.handled ? "改回待處理" : "已處理"}</button>
        </div>
      </article>`).join("") || `<section class="card center"><h2 style="margin-top:6px;">沒有符合的回饋</h2></section>`}`;
}
async function toggleHandled(id, btn) {
  const f = feedback.find(x => x.id === id); if (!f) return;
  btn.disabled = true;
  const { error } = await T(sb.from("feedback").update({ handled: !f.handled }).eq("id", id));
  btn.disabled = false;
  if (error) return toast("更新失敗：" + error.message, 5000);
  f.handled = !f.handled;
  renderFeedback(); updateFbCount();
}
