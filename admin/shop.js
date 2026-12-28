// 商店（示意）：給創辦人和律師討論用。假資料，不接資料庫、不收款、不會出現在網站和 App
const SHOP = {
  tabs: [["sell", "上架商品"], ["orders", "訂單"], ["split", "分潤"], ["refund", "退款"], ["open", "開賣前要先決定"]],
  goods: [["貼紙包", "旅行小物", "示範創作者 A", 60, true], ["拍立得相框", "靠窗座位", "示範創作者 B", 90, true], ["分享卡主題", "海線早班車", "示範創作者 A", 120, false]],
  orders: [["示意-0006", "12/26 21:14", "拍立得相框「靠窗座位」", 90, "已付款"], ["示意-0005", "12/26 09:02", "貼紙包「旅行小物」", 60, "已付款"], ["示意-0004", "12/25 18:47", "貼紙包「旅行小物」", 60, "申請退款"], ["示意-0003", "12/24 23:30", "拍立得相框「靠窗座位」", 90, "已付款"], ["示意-0002", "12/24 12:11", "貼紙包「旅行小物」", 60, "已退款"], ["示意-0001", "12/23 08:55", "貼紙包「旅行小物」", 60, "已付款"]],
};
let shopT = "sell", shopCut = 70;
function renderShop() {
  const nt = n => "NT$ " + Math.round(n).toLocaleString(), paid = SHOP.orders.filter(o => o[4] === "已付款");
  const body = {
    sell: () => `<div class="list">${SHOP.goods.map((g, i) => `<article class="card" style="display:flex; gap:12px; align-items:center; flex-wrap:wrap;"><div style="flex:1; min-width:180px;"><b>${g[1]}</b><div class="hint">${g[0]}，${g[2]}</div></div><div class="field" style="width:120px;"><label for="sp${i}">售價</label><input id="sp${i}" type="number" min="0" step="10" value="${g[3]}" data-sp="${i}"></div><label style="display:flex; gap:6px; align-items:center;"><input type="checkbox" data-so="${i}" ${g[4] ? "checked" : ""}>販售中</label></article>`).join("")}</div>`,
    orders: () => `<div class="kpis"><div class="kpi"><div class="v">${paid.length}</div><div class="l">已付款</div></div><div class="kpi"><div class="v">${nt(paid.reduce((a, o) => a + o[3], 0))}</div><div class="l">這個月收入</div></div><div class="kpi"><div class="v">${SHOP.orders.filter(o => o[4] === "申請退款").length}</div><div class="l">等你處理的退款</div></div></div>
      <section class="card scroll-x"><table class="mini"><thead><tr><th>訂單</th><th>時間</th><th>商品</th><th>金額</th><th>狀態</th></tr></thead><tbody>${SHOP.orders.map(o => `<tr><td><code>${o[0]}</code></td><td>${o[1]}</td><td>${o[2]}</td><td>${nt(o[3])}</td><td><span class="pill ${o[4] === "已付款" ? "on" : o[4] === "申請退款" ? "review" : ""}">${o[4]}</span></td></tr>`).join("")}</tbody></table><p class="hint">看不到買的人是誰，只有訂單編號。</p></section>`,
    split: () => { const by = {}; paid.forEach(o => { const g = SHOP.goods.find(x => o[2].includes(x[1])); by[g[2]] = (by[g[2]] || 0) + o[3]; }); const fee = .05;
      return `<section class="card"><div class="field" style="max-width:340px;"><label for="cut">創作者拿到 ${shopCut}%</label><input id="cut" type="range" min="50" max="90" step="5" value="${shopCut}" style="padding:0; min-height:30px; accent-color:var(--char);"></div>
        <table class="mini" style="margin-top:14px;"><thead><tr><th>創作者</th><th>賣出</th><th>金流手續費（假設 5%）</th><th>給創作者</th><th>Tabigram</th></tr></thead><tbody>${Object.entries(by).map(([n, v]) => { const net = v * (1 - fee); return `<tr><td>${n}</td><td>${nt(v)}</td><td>${nt(v * fee)}</td><td><b>${nt(net * shopCut / 100)}</b></td><td>${nt(net * (1 - shopCut / 100))}</td></tr>`; }).join("")}</tbody></table>
        <p class="hint">手續費和比例都是假設的數字，拿來感受不同比例的差別。在 iPhone App 裡賣數位商品，Apple 會另外抽成，還沒算進來。</p></section>`; },
    refund: () => `<div class="list">${SHOP.orders.filter(o => /退款/.test(o[4])).map(o => `<article class="card" style="display:flex; gap:12px; align-items:center; flex-wrap:wrap;"><div style="flex:1; min-width:200px;"><b>${o[2]}</b><div class="hint">${o[0]}，${o[1]}，${nt(o[3])}</div></div>${o[4] === "申請退款" ? `<button class="btn soft sm" type="button" data-rf="${o[0]}">同意退款</button>` : `<span class="pill">已退款</span>`}</article>`).join("")}</div><p class="hint" style="margin-top:12px;">退款後，買的人不能再使用這個版型；已經做好、存下來的卡片不受影響。這條規則也要寫進條款。</p>`,
    open: () => `<section class="card"><p class="hint" style="margin-top:0;">這些是要和律師、會計師確認的題目，不是結論。</p>${[["誰是賣家", "由 Tabigram 賣、再分給創作者，還是創作者自己賣？會影響發票和稅。"], ["要不要成立公司或商業登記", "收錢、開發票之前要先問會計師。"], ["數位商品能不能退", "台灣的七天鑑賞期對數位內容有例外，要怎麼告知、怎麼讓人同意，請律師寫。"], ["App 裡怎麼收錢", "iPhone App 裡的數位商品通常要走 Apple 的內購。只在網站賣、App 裡用，也有規定要看。"], ["創作者合約", "現在的合約是免費授權，要另外加上分潤、付款時間、下架後已購買的人怎麼辦。"], ["未成年人購買", "要不要限制、家長要求退款時怎麼處理。"], ["用哪一家金流", "看手續費、能不能個人申請、撥款多久。"]].map(([a, b]) => `<div style="padding:8px 0;"><b>${a}</b><div class="hint" style="font-size:13.5px;">${b}</div></div>`).join("")}</section>`,
  };
  $("app").innerHTML = `<h1>商店（示意）</h1><div class="mock-flag"><b>這一頁全部是假的。</b>名字、訂單、金額都是示範，按了不會收錢，也不會存起來。用來看看未來的商店後台長什麼樣子，和律師討論時可以打開給對方看。</div>
    <div class="fb-tools">${SHOP.tabs.map(([k, l]) => `<button class="chip ${shopT === k ? "on" : ""}" type="button" data-st="${k}">${l}</button>`).join("")}</div>${body[shopT]()}`;
  $$("[data-st]").forEach(b => b.addEventListener("click", () => { shopT = b.dataset.st; renderShop(); }));
  $$("[data-sp]").forEach(i => i.addEventListener("change", () => { SHOP.goods[+i.dataset.sp][3] = Math.max(0, +i.value || 0); toast("示意畫面，沒有真的儲存"); }));
  $$("[data-so]").forEach(i => i.addEventListener("change", () => { SHOP.goods[+i.dataset.so][4] = i.checked; toast("示意畫面，沒有真的上架"); }));
  $$("[data-rf]").forEach(b => b.addEventListener("click", () => { SHOP.orders.find(o => o[0] === b.dataset.rf)[4] = "已退款"; renderShop(); toast("示意畫面，沒有真的退款"); }));
  if ($("cut")) $("cut").addEventListener("change", e => { shopCut = +e.target.value; renderShop(); });
}
