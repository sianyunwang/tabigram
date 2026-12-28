// 版型樣本：每一種可以上傳的東西，各做一份真的能用的示範
// 圖都是在這裡用程式畫出來的（自有素材），不會自動上架；「用這個開始做」會變成一份還沒儲存的草稿
const C = { ink: "#2A2724", cream: "#F5EFE3", paper: "#FBF8F1", navy: "#2C4154", sky: "#BFD5DA", sea: "#6F9AA6", deep: "#3E6B7A", moss: "#6F8466", leaf: "#A7B58F", ochre: "#E3AE4A", brick: "#B9573D", blush: "#EBC3AE", orange: "#FF4F00", white: "#FFFFFF" };
const mk = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); f(g, w, h); return c; };
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const rr = (g, x, y, w, h, r, f) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (f) { g.fillStyle = f; g.fill(); } };
const dot = (g, x, y, r, f) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = f; g.fill(); };
const poly = (g, p, f) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = f; g.fill(); };
const line = (g, p, w, s) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.lineWidth = w; g.strokeStyle = s; g.lineCap = g.lineJoin = "round"; g.stroke(); };
// 紙的顆粒：每個點各自加一點深淺，左右上下接起來看不出接縫
function grain(g, w, h, amt, seed) { const d = g.getImageData(0, 0, w, h), r = rng(seed || 7); for (let i = 0; i < d.data.length; i += 4) { const n = (r() - .5) * amt; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n; } g.putImageData(d, 0, 0); }
// 無縫紙紋：短纖維跨過邊界時，另一邊也畫一次
const paperTile = (s, base, fiber, n, amt, seed) => mk(s, s, g => {
  g.fillStyle = base; g.fillRect(0, 0, s, s); const r = rng(seed); g.globalAlpha = .34;
  for (let i = 0; i < n; i++) { const x = r() * s, y = r() * s, a = r() * 6.3, l = 6 + r() * 20, b = (r() - .5) * 8, w = .6 + r() * .9; [-s, 0, s].forEach(dx => [-s, 0, s].forEach(dy => { g.beginPath(); g.moveTo(x + dx, y + dy); g.quadraticCurveTo(x + dx + Math.cos(a) * l / 2 + b, y + dy + Math.sin(a) * l / 2 - b, x + dx + Math.cos(a) * l, y + dy + Math.sin(a) * l); g.strokeStyle = fiber; g.lineWidth = w; g.stroke(); })); }
  g.globalAlpha = 1; grain(g, s, s, amt, seed + 3);
});
// 貼紙的白邊：把圖的輪廓往外推一圈
const sticker = f => { const a = mk(512, 512, f), m = mk(512, 512, g => { g.drawImage(a, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = "#fff"; g.fillRect(0, 0, 512, 512); }); return mk(512, 512, g => { for (let i = 0; i < 40; i++) g.drawImage(m, Math.cos(i / 40 * 6.284) * 13, Math.sin(i / 40 * 6.284) * 13); g.drawImage(a, 0, 0); }); };
const wave = (g, W, y, amp, len, ph, f, H) => { g.beginPath(); g.moveTo(0, H); g.lineTo(0, y); for (let x = 0; x <= W; x += 8) g.lineTo(x, y + Math.sin(x / len + ph) * amp); g.lineTo(W, H); g.closePath(); g.fillStyle = f; g.fill(); };
const gull = (g, x, y, s, c) => { g.beginPath(); g.moveTo(x - s, y - s * .25); g.quadraticCurveTo(x - s * .45, y - s * .62, x, y); g.quadraticCurveTo(x + s * .45, y - s * .62, x + s, y - s * .25); g.lineWidth = s * .13; g.lineCap = "round"; g.strokeStyle = c; g.stroke(); };
const cloud = (g, x, y, s, f) => { g.beginPath(); g.roundRect(x, y, s * 2.4, s * .46, s * .23); g.roundRect(x + s * .5, y - s * .3, s * 1.3, s * .5, s * .25); g.fillStyle = f; g.fill(); };

// ---------- 貼紙：旅行小物 ----------
const STK = [
  ["早班車", "First train", g => { rr(g, 70, 120, 372, 250, 54, C.sea); rr(g, 70, 262, 372, 108, [0, 0, 54, 54], C.cream); rr(g, 104, 158, 134, 92, 16, C.navy); rr(g, 274, 158, 134, 92, 16, C.navy); poly(g, [[118, 236], [168, 172], [192, 172], [142, 236]], "#49647A"); g.fillStyle = C.orange; g.fillRect(70, 270, 372, 14); dot(g, 128, 322, 19, C.ochre); dot(g, 384, 322, 19, C.ochre); rr(g, 206, 304, 100, 36, 8, C.navy); line(g, [[150, 372], [112, 424]], 16, C.ink); line(g, [[362, 372], [400, 424]], 16, C.ink); line(g, [[134, 400], [378, 400]], 12, C.ink); }],
  ["便利商店飯糰", "Onigiri", g => { g.beginPath(); g.moveTo(256, 84); g.quadraticCurveTo(300, 84, 326, 130); g.lineTo(424, 312); g.quadraticCurveTo(452, 392, 372, 400); g.lineTo(140, 400); g.quadraticCurveTo(60, 392, 88, 312); g.lineTo(186, 130); g.quadraticCurveTo(212, 84, 256, 84); g.fillStyle = C.paper; g.fill(); const r = rng(11); g.fillStyle = "#E7DFCE"; for (let i = 0; i < 34; i++) { const x = 150 + r() * 212, y = 160 + r() * 150; g.save(); g.translate(x, y); g.rotate(r() * 3); g.beginPath(); g.ellipse(0, 0, 9, 4.5, 0, 0, 7); g.fill(); g.restore(); } rr(g, 172, 262, 168, 138, 10, C.navy); dot(g, 256, 196, 26, C.brick); }],
  ["雨天也出門", "Rainy day", g => { g.beginPath(); g.moveTo(62, 262); g.arc(256, 262, 194, Math.PI, 0); for (let i = 0; i < 4; i++) g.quadraticCurveTo(450 - 97 * i - 48.5, 218, 450 - 97 * (i + 1), 262); g.closePath(); g.fillStyle = C.ochre; g.fill(); g.beginPath(); g.moveTo(256, 68); g.quadraticCurveTo(160, 130, 159, 262); g.quadraticCurveTo(207, 218, 256, 262); g.quadraticCurveTo(304, 218, 353, 262); g.quadraticCurveTo(352, 130, 256, 68); g.fillStyle = "#EFC673"; g.fill(); line(g, [[256, 66], [256, 46]], 12, C.ink); g.beginPath(); g.moveTo(256, 252); g.lineTo(256, 400); g.arc(222, 400, 34, 0, Math.PI); g.lineWidth = 15; g.lineCap = "round"; g.strokeStyle = C.ink; g.stroke(); }],
  ["旅館鑰匙", "Room key", g => { g.save(); g.translate(256, 256); g.rotate(-.42); rr(g, -150, -58, 172, 116, 30, C.brick); dot(g, -8, 0, 13, C.cream); g.fillStyle = C.cream; g.font = "900 62px 'Noto Sans TC', sans-serif"; g.textAlign = "center"; g.fillText("302", -84, 22); g.beginPath(); g.arc(28, 0, 34, 0, 7); g.lineWidth = 11; g.strokeStyle = "#9A948A"; g.stroke(); rr(g, 60, -9, 128, 18, 6, C.ochre); rr(g, 138, 4, 16, 34, 3, C.ochre); rr(g, 166, 4, 16, 26, 3, C.ochre); g.restore(); }],
  ["喝杯咖啡再走", "Coffee first", g => { g.beginPath(); g.arc(372, 262, 52, -1.4, 1.5); g.lineWidth = 24; g.strokeStyle = C.moss; g.stroke(); g.beginPath(); g.moveTo(112, 190); g.lineTo(376, 190); g.quadraticCurveTo(376, 382, 244, 382); g.quadraticCurveTo(112, 382, 112, 190); g.fillStyle = C.moss; g.fill(); g.beginPath(); g.ellipse(244, 192, 132, 32, 0, 0, 7); g.fillStyle = C.leaf; g.fill(); g.beginPath(); g.ellipse(244, 194, 112, 23, 0, 0, 7); g.fillStyle = "#5B4030"; g.fill(); rr(g, 88, 390, 312, 24, 12, C.ink); [[196, 0], [250, 14], [304, 0]].forEach(([x, d]) => { g.beginPath(); g.moveTo(x, 142 + d); g.bezierCurveTo(x - 24, 118 + d, x + 24, 98 + d, x, 72 + d); g.lineWidth = 12; g.lineCap = "round"; g.strokeStyle = "#C9C2B6"; g.stroke(); }); }],
  ["寄一張明信片", "Postcard", g => { g.save(); g.translate(256, 256); g.rotate(.09); rr(g, -190, -130, 380, 260, 12, C.cream); g.save(); rr(g, -174, -114, 190, 228, 6); g.clip(); g.fillStyle = C.sky; g.fillRect(-174, -114, 190, 228); dot(g, -50, -58, 26, C.orange); poly(g, [[-190, 50], [-104, -48], [-20, 50]], C.navy); poly(g, [[-90, 50], [-16, -14], [60, 50]], C.deep); g.fillStyle = C.sea; g.fillRect(-174, 46, 190, 70); g.restore(); rr(g, 114, -108, 58, 70, 4, C.brick); rr(g, 122, -100, 42, 54, 2, C.blush); [-4, 32, 68].forEach((y, i) => line(g, [[46, y], [i === 2 ? 120 : 168, y]], 8, "#B9B1A3")); g.restore(); }],
  ["山上見", "See you up there", g => { g.save(); g.beginPath(); g.arc(256, 256, 192, 0, 7); g.clip(); g.fillStyle = C.blush; g.fillRect(0, 0, 512, 512); dot(g, 346, 172, 44, C.cream); poly(g, [[40, 372], [206, 132], [372, 372]], C.navy); poly(g, [[206, 132], [162, 196], [186, 214], [206, 192], [228, 218], [250, 196]], C.paper); poly(g, [[210, 400], [352, 226], [500, 400]], C.moss); g.fillStyle = C.leaf; g.fillRect(40, 366, 440, 120); line(g, [[256, 470], [232, 426], [282, 398], [262, 368]], 13, C.cream); g.restore(); }],
  ["拍下來", "Snap", g => { rr(g, 172, 118, 130, 60, 14, C.ink); rr(g, 72, 154, 368, 236, 34, C.ink); rr(g, 72, 224, 368, 104, 0, "#4B463F"); dot(g, 256, 274, 92, C.cream); dot(g, 256, 274, 74, C.navy); dot(g, 256, 274, 42, C.sea); dot(g, 236, 252, 15, C.cream); dot(g, 388, 190, 15, C.orange); rr(g, 104, 178, 52, 26, 6, C.cream); }],
];

// ---------- 分享卡主題 ----------
const themeSea = {
  background: () => mk(1080, 1920, (g, W, H) => { const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, "#BCD3D8"); s.addColorStop(.5, "#E9E3D3"); s.addColorStop(.8, "#F1D9C2"); g.fillStyle = s; g.fillRect(0, 0, W, H); dot(g, 836, 118, 78, "#F6B48C"); cloud(g, 60, 136, 120, "#EEF2EE"); cloud(g, 470, 92, 78, "#DCE8E8"); wave(g, W, 1560, 10, 90, 0, "#A9C6C9", H); wave(g, W, 1650, 14, 120, 1.4, C.sea, H); wave(g, W, 1760, 16, 104, .4, C.deep, H); grain(g, W, H, 14, 5); }),
  paper: () => paperTile(512, "#FAF6EC", "#CFC2A6", 150, 7, 21),
  overlay: () => mk(1080, 1920, g => { gull(g, 262, 188, 54, C.navy); gull(g, 398, 128, 36, C.navy); gull(g, 1010, 356, 34, C.navy); g.save(); g.translate(850, 1806); g.scale(.8, .8); poly(g, [[-116, 0], [120, 0], [84, 54], [-84, 54]], C.brick); g.fillStyle = C.cream; g.fillRect(-84, 14, 170, 8); line(g, [[4, 0], [4, -170]], 9, C.ink); poly(g, [[14, -164], [14, -14], [104, -14]], C.paper); poly(g, [[-6, -140], [-6, -14], [-78, -14]], C.blush); g.restore(); g.fillStyle = "rgba(255,255,255,.72)"; [[700, 1858, 150], [880, 1868, 120], [120, 1720, 170], [320, 1746, 90]].forEach(([x, y, w]) => { g.beginPath(); g.roundRect(x, y, w, 9, 5); g.fill(); }); }),
};
const themeNight = {
  background: () => mk(1080, 1920, (g, W, H) => { const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, "#1D2B3C"); s.addColorStop(.7, "#34506A"); s.addColorStop(1, "#51708A"); g.fillStyle = s; g.fillRect(0, 0, W, H); const r = rng(31); for (let i = 0; i < 120; i++) { g.globalAlpha = .25 + r() * .6; dot(g, r() * W, r() * 1100, 1 + r() * 2.6, "#F6EBD2"); } g.globalAlpha = 1; dot(g, 214, 122, 66, "#F3DFB4"); dot(g, 244, 106, 59, "#1F2E40"); poly(g, [[0, 1700], [180, 1540], [380, 1680], [640, 1500], [860, 1660], [1080, 1560], [1080, 1920], [0, 1920]], "#1E2F40"); grain(g, W, H, 12, 9); }),
  paper: () => paperTile(512, "#F1EDE4", "#BDB4A2", 130, 7, 44),
  overlay: () => mk(1080, 1920, g => { [[0, 22, 150], [0, 58, 184]].forEach(([, a, b]) => { g.beginPath(); g.moveTo(0, a); g.quadraticCurveTo(620, b, 1080, a + 20); g.lineWidth = 4; g.strokeStyle = "#0F1A26"; g.stroke(); }); g.save(); g.translate(0, 1712); g.fillStyle = "#0F1A26"; g.fillRect(0, 92, 1080, 10); rr(g, -60, -30, 860, 118, [0, 60, 20, 0], "#F1EDE4"); g.fillStyle = C.brick; g.fillRect(-60, 58, 852, 12); for (let i = 0; i < 6; i++) rr(g, 26 + i * 108, -6, 78, 46, 8, "#F2C566"); rr(g, 688, -8, 74, 50, [8, 30, 8, 8], "#1D2B3C"); for (let i = 0; i < 7; i++) dot(g, 60 + i * 110, 92, 15, "#0F1A26"); g.restore(); }),
};
// ---------- 拍立得相框 ----------
const frameStamp = () => mk(1200, 1440, (g, W, H) => { g.fillStyle = "#F7F2E6"; g.fillRect(26, 26, W - 52, H - 52); grain(g, W, H, 9, 3); g.globalCompositeOperation = "destination-out"; const n = 17, m = 21; for (let i = 0; i <= n; i++) { const x = 26 + i * (W - 52) / n; dot(g, x, 26, 19, "#000"); dot(g, x, H - 26, 19, "#000"); } for (let i = 0; i <= m; i++) { const y = 26 + i * (H - 52) / m; dot(g, 26, y, 19, "#000"); dot(g, W - 26, y, 19, "#000"); } g.fillRect(120, 115, 960, 1008); g.globalCompositeOperation = "source-over"; g.fillStyle = C.brick; g.font = "900 58px 'Noto Sans TC', sans-serif"; g.textBaseline = "middle"; g.fillText("旅", 120, 1262); g.textAlign = "right"; g.font = "800 58px 'JetBrains Mono', monospace"; g.fillText("80", W - 120, 1262); });
const frameWindow = () => mk(1200, 1440, (g, W, H) => { rr(g, 0, 0, W, H, 70, C.deep); rr(g, 54, 54, W - 108, 1060, 150, "#C9D6D6"); rr(g, 0, 1156, W, 44, 0, "#2F5663"); rr(g, 0, 1144, W, 26, 0, "#C9D6D6"); grain(g, W, H, 8, 13); g.globalCompositeOperation = "destination-out"; rr(g, 96, 101, 1008, 965, 118, "#000"); g.globalCompositeOperation = "destination-in"; rr(g, 0, 0, W, H, 70, "#000"); });
// ---------- 封面 ----------
const coverStreet = (W, H) => mk(W, H, g => { g.fillStyle = "#F0DCC4"; g.fillRect(0, 0, W, H); dot(g, W * .72, H * .3, H * .13, "#F08A5B"); const r = rng(77), cols = [C.navy, C.brick, C.moss, C.deep, "#8A6A52", C.ochre]; let x = -30, i = 0; while (x < W) { const w = 130 + r() * 130, h = H * (.3 + r() * .26), y = H * .78 - h, col = cols[i++ % cols.length]; g.fillStyle = col; g.fillRect(x, y, w, h); poly(g, [[x - 16, y], [x + w / 2, y - 62], [x + w + 16, y]], C.ink); for (let a = 0; a < Math.floor(w / 62); a++) for (let b = 0; b < Math.floor(h / 96); b++) { g.fillStyle = r() > .45 ? "#F6D99B" : "rgba(255,255,255,.18)"; g.fillRect(x + 20 + a * 60, y + 34 + b * 92, 32, 46); } x += w + 6; } g.fillStyle = "#C9B79C"; g.fillRect(0, H * .78, W, H * .22); poly(g, [[W * .42, H * .78], [W * .56, H * .78], [W * .78, H], [W * .2, H]], "#E9DBC3"); line(g, [[0, H * .2], [W * .5, H * .27], [W, H * .18]], 4, C.ink); grain(g, W, H, 12, 6); });
const coverHills = (W, H) => mk(W, H, g => { const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, "#C9DADA"); s.addColorStop(1, "#F3E4CF"); g.fillStyle = s; g.fillRect(0, 0, W, H); dot(g, W * .3, H * .22, W * .09, "#F6B48C"); poly(g, [[-40, H * .62], [W * .3, H * .3], [W * .62, H * .62]], "#7E9AA3"); poly(g, [[W * .3, H * .62], [W * .74, H * .24], [W * 1.2, H * .62]], C.deep); poly(g, [[W * .74, H * .24], [W * .66, H * .31], [W * .71, H * .33], [W * .75, H * .305], [W * .79, H * .335], [W * .835, H * .32]], C.paper); wave(g, W, H * .6, 22, 210, 1, C.leaf, H); wave(g, W, H * .7, 30, 260, 2.4, C.moss, H); wave(g, W, H * .84, 24, 230, .3, "#4F6350", H); g.save(); g.translate(W * .5, H * .78); [[-190, 1], [-120, 1.25], [170, 1.1], [240, .85]].forEach(([x, k]) => { line(g, [[x, 26], [x, -30 * k]], 12, "#5B4030"); poly(g, [[x - 42 * k, -20 * k], [x, -140 * k], [x + 42 * k, -20 * k]], "#3E5546"); }); g.restore(); grain(g, W, H, 11, 8); });
const coverPouch = () => mk(1200, 1200, (g, W, H) => { g.fillStyle = "#E8E1D4"; g.fillRect(0, 0, W, H); g.fillStyle = "#D9CFBD"; g.fillRect(0, 860, W, 340); g.fillStyle = "rgba(60,45,30,.16)"; g.beginPath(); g.ellipse(620, 976, 340, 48, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(420, 430); g.bezierCurveTo(250, 640, 270, 960, 380, 970); g.lineTo(820, 970); g.bezierCurveTo(930, 960, 950, 640, 780, 430); g.closePath(); g.fillStyle = "#8E9C84"; g.fill(); g.beginPath(); g.moveTo(400, 250); g.quadraticCurveTo(470, 330, 432, 432); g.lineTo(768, 432); g.quadraticCurveTo(730, 330, 800, 250); g.quadraticCurveTo(700, 296, 600, 254); g.quadraticCurveTo(500, 296, 400, 250); g.fillStyle = "#A3AF98"; g.fill(); for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(462 + i * 46, 446); g.quadraticCurveTo(440 + i * 53, 580, 430 + i * 57, 700); g.lineWidth = 5; g.strokeStyle = "rgba(50,62,46,.18)"; g.stroke(); } line(g, [[424, 432], [776, 432]], 20, C.cream); g.beginPath(); g.moveTo(776, 432); g.bezierCurveTo(900, 470, 880, 620, 930, 690); g.moveTo(776, 432); g.bezierCurveTo(850, 500, 810, 600, 850, 720); g.lineWidth = 13; g.strokeStyle = C.cream; g.lineCap = "round"; g.stroke(); rr(g, 536, 800, 128, 62, 6, C.cream); grain(g, W, H, 13, 4); });
const SEASON_SAMPLES = [
  { name: "早櫻", name_en: "Early Sakura", bg: "#F3C9CB", text: "#4A2A2E", grad: [] },
  { name: "初雪", name_en: "First Snow", bg: "#DCE6EA", text: "#2C4154", grad: ["#F4F7F6", "#DCE6EA", "#B7CBD4"], gradPos: [0, .55, 1], gradDir: "h" },
  { name: "傍晚的海", name_en: "Dusk Sea", bg: "#2C4154", text: "#FFFFFF", grad: ["#2C4154", "#6F9AA6", "#F0B893"], gradPos: [0, .6, 1], gradDir: "h" },
];
const byName = { artist: "Tabigram", artist_en: "Tabigram" };
const SAMPLES = [
  { k: "stickers", name: "旅行小物", why: "八張剛好排滿兩排。每一張都有乾淨的白邊，縮到很小還看得出是什麼；形狀有方有圓，貼在一起才不會太整齊。", layers: STK.map(([zh, en, f]) => [zh, () => sticker(f), `${zh}:${en}`]),
    data: { name: "旅行小物", name_en: "Little travel things", ...byName }, view: L => pvSticker({ name: "旅行小物", artist: "Tabigram", cover: { preview: L[0].url }, items: L.map((x, i) => ({ preview: x.url, name: STK[i][0] })) }) },
  { k: "themes", name: "海線早班車", why: "看得到的背景只有上面、下面和兩邊，所以重點放在天空和海。裝飾層的海鷗、小船壓在卡片邊上，中間完全透明，不擋照片和文字。", layers: [["背景", themeSea.background, "background"], ["紙卡材質", themeSea.paper, "paper"], ["裝飾層", themeSea.overlay, "overlay"]],
    data: { name: "海線早班車", name_en: "Coast line, first train", ...byName, colors: { text: "#2A2724", sub: "#5B6B6E", accent: "#B9573D" } } },
  { k: "themes", name: "夜車", why: "深色背景配淺色紙卡，文字還是深字，拿到太陽底下也看得清楚。整體只留一個暖色：車窗的光。", layers: [["背景", themeNight.background, "background"], ["紙卡材質", themeNight.paper, "paper"], ["裝飾層", themeNight.overlay, "overlay"]],
    data: { name: "夜車", name_en: "Night train", ...byName, colors: { text: "#1D2B3C", sub: "#5A6672", accent: "#B9573D" } } },
  { k: "polaroid", name: "郵票", why: "照片放大也不會碰到齒孔。寫字區兩邊的字放得很靠邊，中間留給使用者寫的那一句。", layers: [["相框", frameStamp, "frame"]], data: { name: "郵票", name_en: "Postage stamp", ...byName, photo_window: { x: .1, y: .08, w: .8, h: .7 }, caption_color: "#5B4030" } },
  { k: "polaroid", name: "靠窗座位", why: "照片框是圓角的時候，數字填整塊的長寬就好，圓角由相框蓋住。底色深，字的顏色就改成淺色。", layers: [["相框", frameWindow, "frame"]], data: { name: "靠窗座位", name_en: "Window seat", ...byName, photo_window: { x: .08, y: .07, w: .84, h: .67 }, caption_color: "#F5EFE3" } },
  { k: "appthemes", name: "苔庭", why: "紋理很淡，遠看像單色，近看才有紙的感覺。底色比卡片深一點點，卡片自己會浮出來，不用框線。", layers: [["背景紋理", () => paperTile(512, "#E2E7DA", "#B9C3AC", 170, 7, 61), "app_bg"], ["卡片紙質", () => paperTile(512, "#FBFBF5", "#DDE0D0", 80, 4, 62), "app_paper"]],
    data: { name: "苔庭", name_en: "Moss garden", ...byName, app_colors: { bg: "#E2E7DA", card: "#FBFBF5", ink: "#26302A", sub: "#5C685B", accent: "#3F6B4A", border: "#DDE2D3" } } },
  { k: "appthemes", name: "柿子乾", why: "暖色系要小心整片發黃。這一組把彩度放在強調色，底色和卡片都收得很淡。", layers: [["背景紋理", () => paperTile(512, "#F0E4D6", "#D2BDA3", 170, 7, 71), "app_bg"], ["卡片紙質", () => paperTile(512, "#FFFBF5", "#EBDFCF", 80, 4, 72), "app_paper"]],
    data: { name: "柿子乾", name_en: "Dried persimmon", ...byName, app_colors: { bg: "#F0E4D6", card: "#FFFBF5", ink: "#33261D", sub: "#74604F", accent: "#B5451B", border: "#ECDFCF" } } },
  { k: "seasonal", name: "三種季節色", why: "單色、三個色標、由深到淺，各做一個。文字顏色要跟著底色換，漸層兩端都要讀得到。", layers: [], view: () => `<div style="display:grid; gap:8px;">${SEASON_SAMPLES.map(x => `<div style="border-radius:7px; padding:22px 18px 18px; background:${gradCss(x, GRAD_DIR[x.gradDir])}; color:${x.text};"><div style="font:900 18px var(--sans);">${x.name}</div><div style="font-size:12.5px;">${x.name_en}</div></div>`).join("")}</div>` },
  { k: "zine", name: "一篇文章", why: "五種區塊各用一次：段落、圖片、引言、小提醒、地點卡。先給一段有畫面的開頭，再說怎麼走。", layers: [["封面", () => coverStreet(1600, 1000), "cover"], ["內文圖片", () => coverHills(1600, 1000), "img"]],
    data: { title: "下午四點以後的老街", subtitle: "店家快收的時候，才是最好走的時候", issue: "散步提案", author_name: "Tabigram", tags: ["散步", "傍晚"], blocks: [{ type: "text", text: "四點過後，遊覽車開走了，老街才安靜下來。\n\n賣茶的老闆把椅子搬到門口坐著，**跟白天是兩個地方**。" }, { type: "image", caption: "從街尾往山邊看" }, { type: "quote", text: "想看人就早上來，想看街就傍晚來。", by: "茶行老闆" }, { type: "tip", title: "帶零錢", text: "小店多半只收現金，傍晚也比較難找開。" }, { type: "place", title: "街尾的茶行", text: "可以試喝，四點半以後最不趕。", link: "" }] } },
  { k: "mise", name: "一件商品", why: "背景乾淨、商品放中間、不加字。介紹先說為什麼適合帶去旅行，規格另外寫。", layers: [["主圖", coverPouch, "cover"]],
    data: { title: "旅行束口袋", maker: "示範品牌", mise_kind: "goods", price_text: "NT$ 380", shop_name: "示範商店", shop_url: "", description: "換洗衣物一袋、充電線一袋，打開行李箱就不用翻。\n\n布料薄，不用的時候折起來跟手帕一樣大。", spec: "22×28 公分，棉麻", tags: ["收納"] } },
  { k: "plans", name: "兩天一夜的提案", why: "一天三、四個點就好，中間留空。每個點寫清楚怎麼去、待多久。", layers: [["封面", () => coverHills(1200, 1500), "cover"]],
    data: { title: "山裡的兩天，什麼都不趕", subtitle: "一天只排一個區域，傍晚一定回旅館", author_name: "Tabigram", cities: ["示範小鎮"], tags: ["山", "慢旅行"], blocks: [{ type: "day", title: "到了先散步", tz: "Asia/Tokyo" }, { type: "stop", time: "11:00", title: "車站", text: "寄放行李，走路 10 分鐘到街上。", link: "" }, { type: "stop", time: "12:00", title: "蕎麥麵店", text: "中午會排隊，早一點到。", link: "" }, { type: "stop", time: "14:00", title: "河邊步道", text: "平路，來回一個半小時。", link: "" }, { type: "day", title: "早起一次", tz: "Asia/Tokyo" }, { type: "stop", time: "06:30", title: "展望台", text: "有霧的早上最好看，帶外套。", link: "" }, { type: "stop", time: "10:00", title: "市集", text: "買午餐帶上車。", link: "" }, { type: "tip", title: "末班車", text: "山區的車班少，出發前再確認一次時刻。" }] } },
];
// 不用 toBlob：瀏覽器會等有空才做，一次十幾張要等很久
const canvasBlob = (c, type, q) => { const b = atob(c.toDataURL(type, q).split(",")[1]), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return new Blob([a], { type }); };
async function bakeSample(s) {   // 畫好、轉成檔案；同一次打開後台只畫一次
  if (s.L) return s.L;
  await document.fonts.ready;
  const png = ["stickers", "polaroid"].includes(s.k);
  return s.L = Promise.all(s.layers.map(async ([label, f, key]) => { const c = f(), p = png || key === "overlay", blob = canvasBlob(c, p ? "image/png" : "image/jpeg", .86); return { label, key, blob, url: URL.createObjectURL(blob), w: c.width, h: c.height, type: p ? "image/png" : "image/jpeg", ext: p ? "png" : "jpg" }; }));
}
const sampleData = (s, L) => ({ ...JSON.parse(JSON.stringify(s.data || {})), ...Object.fromEntries(L.map(x => [x.key, x.url])) });
function sampleView(s, L) {
  if (s.view) return s.view(L);
  const d = sampleData(s, L);
  if (s.k === "themes") return pvTheme(d); if (s.k === "appthemes") return pvApp(d); if (s.k === "polaroid") return pvPolaroid(d);
  const cv = `<div style="aspect-ratio:${{ zine: "16/10", mise: "1", plans: "4/5" }[s.k]}; background:${cssUrl(d.cover)} center/cover;"></div>`;
  const over = s.k === "zine" ? d.issue : s.k === "mise" ? "選物" : "2 天，" + d.cities.join("、"), sub = s.k === "mise" ? [d.maker, d.price_text] : [d.subtitle, "文：" + d.author_name];
  return `<div class="p-sheet" style="padding:0;">${cv}<div style="padding:12px 14px 14px;"><div class="kicker">${esc(over)}</div><div class="p-name" style="font-size:17px;">${esc(d.title)}</div>${sub.map(x => `<div class="p-by" style="margin-top:4px;">${esc(x)}</div>`).join("")}</div></div>`;
}
const SAMPLE_GROUP = [["stickers", "貼紙包"], ["themes", "分享卡主題"], ["polaroid", "拍立得相框"], ["appthemes", "App 外觀"], ["seasonal", "季節限定色"], ["zine", "Zine"], ["mise", "選物"], ["plans", "旅行提案"]];
let smpF = "";
async function renderSamples() {
  const can = k => navItem(k), groups = SAMPLE_GROUP.filter(([k]) => can(k));
  const list = SAMPLES.filter(s => can(s.k) && (!smpF || s.k === smpF));
  $("app").innerHTML = `<h1>版型樣本</h1><p class="lead">每一種能上傳的東西都先做了一份給你參考。可以下載圖層放進繪圖軟體描著做，也可以直接用它開一份草稿來改。這些只有後台看得到，不會自己上架。</p>
    <div class="fb-tools"><button class="chip ${smpF ? "" : "on"}" type="button" data-sf="">全部</button>${groups.map(([k, l]) => `<button class="chip ${smpF === k ? "on" : ""}" type="button" data-sf="${k}">${l}</button>`).join("")}</div>
    ${list.map((s, i) => `<section class="card smp" id="smp${i}"><div class="smp-v"><div class="skeleton"></div></div><div><div class="kicker">${SAMPLE_GROUP.find(g => g[0] === s.k)[1]}</div><h2 style="font-size:20px;">${esc(s.name)}</h2><p style="margin:8px 0 0; max-width:38em;">${esc(s.why)}</p><div class="layers"></div>
      ${SPEC[s.k] ? `<details class="spec"><summary><b>尺寸與規範</b></summary><div style="margin-top:8px;">${SPEC[s.k]}</div></details>` : ""}<div style="margin-top:14px;"><button class="btn dark sm" type="button" data-use="${i}">${s.k === "seasonal" ? "加進季節限定色" : "用這個開始做"}</button></div></div></section>`).join("")}`;
  $$("[data-sf]").forEach(b => b.addEventListener("click", () => { smpF = b.dataset.sf; renderSamples(); }));
  $$("[data-use]").forEach(b => b.addEventListener("click", () => useSample(list[+b.dataset.use])));
  for (let i = 0; i < list.length; i++) {
    const s = list[i], L = await bakeSample(s), el = $("smp" + i);
    if (!el || tab !== "samples") return;
    el.querySelector(".smp-v").innerHTML = sampleView(s, L);
    const lay = el.querySelector(".layers");
    lay.innerHTML = L.map((x, j) => `<figure><div class="im"${x.ext === "png" ? "" : ` style="background:var(--soft);"`}><img src="${x.url}" alt=""></div><figcaption>${esc(x.label)}<br><span class="hint">${x.w}×${x.h}</span></figcaption><button class="btn soft sm" type="button" data-dl="${j}" style="margin-top:4px;" aria-label="下載${esc(x.label)}">下載</button></figure>`).join("");
    $$("[data-dl]", lay).forEach(b => b.addEventListener("click", () => { const x = L[+b.dataset.dl]; download(x.blob, `${s.k === "stickers" ? x.key.replace(":", "：") : `${s.name}-${x.label}`}.${x.ext}`); }));
    await new Promise(r => setTimeout(r));   // 讓畫面先更新，不要一次卡住
  }
}
async function useSample(s) {
  const L = await bakeSample(s);
  if (s.k === "seasonal") { await showTab("seasonal"); if (window.addSeasonSamples) addSeasonSamples(SEASON_SAMPLES); return; }
  const f = x => ({ blob: x.blob, preview: x.url, warn: [], ext: x.ext, type: x.type }), d = JSON.parse(JSON.stringify(s.data));
  if (s.k === "stickers") await openNew("stickers", { ...d, cover: { blob: L[0].blob, preview: L[0].url }, items: L.map((x, i) => ({ blob: x.blob, preview: x.url, name: STK[i][0], name_en: STK[i][1] })) });
  else {
    const im = L.find(x => x.key === "img"); if (im) { const b = d.blocks.find(x => x.type === "image"); b._file = f(im); b._preview = im.url; }
    await openNew(s.k, { ...d, files: Object.fromEntries(L.filter(x => x.key !== "img").map(x => [x.key, f(x)])) });
  }
  toast("已經帶進來，改好再儲存");
}
