/* ---------- Bilder im Stil einer Fernsehzeitschrift der 70er ----------
   Statt Emoji-Piktogrammen: gezeichnete Bilder auf Strahlenkranz-Plaketten, warme Farben, dunkelbraune Konturen, Rasterpunkte.
   Alles als SVG im Code, keine fremden Bilder, keine Rechte Dritter. */
(function () {
  var C = { ink: "#3b2314", cream: "#fbefd5", paper: "#fff8e8", mustard: "#e9a93b", gold: "#f2c14e", orange: "#dc6b2f", rust: "#b2462a", brown: "#7a4a2a",
    wood: "#a0612f", avocado: "#8fa23e", olive: "#5f7a34", teal: "#2f7f7a", sky: "#9fd0d3", navy: "#2b3a67", red: "#c8402f", pink: "#f0a29a",
    skin: "#f2c9a0", white: "#fffaf0", black: "#2a1a12", grey: "#cfc3ad", steel: "#8a9aa0" };
  var K = 'stroke="' + C.ink + '" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';
  var k = function (w) { return 'stroke="' + C.ink + '" stroke-width="' + w + '" stroke-linejoin="round" stroke-linecap="round"'; };
  function stern(cx, cy, R, r, n) { n = n || 5; var p = ""; for (var i = 0; i < n * 2; i++) { var a = Math.PI / n * i - Math.PI / 2, rr = i % 2 ? r : R; p += (i ? "L" : "M") + (cx + Math.cos(a) * rr).toFixed(1) + " " + (cy + Math.sin(a) * rr).toFixed(1); } return p + "Z"; }
  function note(x, y, f) { return '<path d="M' + x + " " + y + "v-16l10 3v4l-10-3" + '" fill="' + (f || C.ink) + '" ' + k(1.6) + '/><ellipse cx="' + (x - 3.5) + '" cy="' + y + '" rx="4.2" ry="3.2" fill="' + (f || C.ink) + '" ' + k(1.4) + "/>"; }
  function txt(x, y, s, size, fill, extra) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="900" font-size="' + size + '" fill="' + fill + '" ' + (extra || "") + ">" + s + "</text>"; }
  var fl = function (c) { return 'fill="' + c + '"'; };

  var B = {
    plane: [C.sky, '<path d="M14 70q8-9 18-3q6-8 15-2q9-1 10 7z" ' + fl(C.white) + " " + K + '/><path d="M58 80q6-7 14-2q5-6 12-1q7 0 7 6z" ' + fl(C.white) + " " + K + "/>" +
      '<path d="M22 46l42-18q10-4 13 1q2 5-8 9L27 55z" ' + fl(C.white) + " " + K + '/><path d="M44 37l-9-15h7l16 10z" ' + fl(C.red) + " " + K + '/><path d="M46 46l2 18h7l3-24z" ' + fl(C.red) + " " + K + "/>" +
      '<path d="M24 47l-8-10h6l9 6z" ' + fl(C.red) + " " + K + '/><path d="M56 33l3-1M61 31l3-1M66 29l3-1" ' + k(2.2) + '/><path d="M8 52h12M4 58h14" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>'],
    tv: [C.orange, '<path d="M37 21l11 13M64 18L53 34" fill="none" ' + k(2.6) + '/><circle cx="37" cy="21" r="2.6" ' + fl(C.mustard) + " " + K + '/><circle cx="64" cy="18" r="2.6" ' + fl(C.mustard) + " " + K + "/>" +
      '<path d="M27 77l-4 8M73 77l4 8" ' + k(3) + '/><rect x="17" y="33" width="66" height="45" rx="9" ' + fl(C.wood) + " " + K + '/><path d="M20 40h4M20 46h4M20 52h4" stroke="#7a4524" stroke-width="1.4"/>' +
      '<rect x="23" y="38" width="42" height="35" rx="8" ' + fl(C.teal) + " " + K + '/><rect x="27" y="42" width="34" height="27" rx="6" fill="#4fa19a"/><path d="M29 47q7-4 16-2" fill="none" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/>' +
      '<circle cx="74" cy="46" r="4.5" ' + fl(C.mustard) + " " + K + '/><path d="M74 43v3" ' + k(1.6) + '/><circle cx="74" cy="58" r="4.5" ' + fl(C.cream) + " " + K + '/><path d="M69 66h10M69 70h10" ' + k(1.6) + "/>"],
    radio: [C.teal, '<path d="M33 35q17-17 34 0" fill="none" ' + k(3) + '/><rect x="15" y="34" width="70" height="45" rx="11" ' + fl(C.orange) + " " + K + '/><rect x="21" y="41" width="31" height="32" rx="7" ' + fl(C.cream) + " " + K + "/>" +
      '<path d="M25 47h23M25 52h23M25 57h23M25 62h23M25 67h23" stroke="' + C.brown + '" stroke-width="2"/><rect x="57" y="42" width="23" height="11" rx="3" ' + fl(C.gold) + " " + K + '/><path d="M60 47.5h17" stroke="' + C.ink + '" stroke-width="1"/><path d="M60 45v5M64 45v5M68 45v5M72 45v5M76 45v5" stroke="' + C.ink + '" stroke-width=".7"/><path d="M67 43v9" stroke="' + C.red + '" stroke-width="1.8"/>' +
      '<circle cx="62" cy="66" r="6" ' + fl(C.brown) + " " + K + '/><circle cx="62" cy="66" r="2" ' + fl(C.cream) + '/><circle cx="76" cy="66" r="5" ' + fl(C.brown) + " " + K + "/>"],
    musik: [C.rust, '<rect x="11" y="50" width="78" height="28" rx="7" ' + fl(C.wood) + " " + K + '/><path d="M15 70h70" stroke="#7a4524" stroke-width="1.4"/><ellipse cx="43" cy="52" rx="29" ry="12" ' + fl(C.black) + " " + K + "/>" +
      '<ellipse cx="43" cy="52" rx="22" ry="9" fill="none" stroke="#5a4a40" stroke-width="1"/><ellipse cx="43" cy="52" rx="16" ry="6.5" fill="none" stroke="#5a4a40" stroke-width="1"/><ellipse cx="43" cy="52" rx="8" ry="3.4" ' + fl(C.orange) + '/><path d="M30 47q8-3 18-2" stroke="#fff" opacity=".35" stroke-width="2" fill="none"/>' +
      '<path d="M79 33L74 50L60 53" fill="none" stroke="' + C.grey + '" stroke-width="4" stroke-linecap="round"/><path d="M79 33L74 50L60 53" fill="none" ' + k(1.2) + '/><circle cx="79" cy="33" r="4.5" ' + fl(C.grey) + " " + K + '/><circle cx="78" cy="68" r="3.2" ' + fl(C.mustard) + " " + K + "/>" + note(22, 30, C.ink) + note(68, 22, C.ink)],
    piano: [C.mustard, '<rect x="13" y="26" width="74" height="24" rx="5" ' + fl(C.brown) + " " + K + '/><rect x="31" y="31" width="38" height="11" rx="2" ' + fl(C.cream) + " " + K + '/><path d="M34 35h32M34 38h32" stroke="' + C.ink + '" stroke-width=".8"/>' +
      '<rect x="13" y="48" width="74" height="26" rx="3" ' + fl(C.white) + " " + K + '/><path d="M22 48v26M31 48v26M40 48v26M49 48v26M58 48v26M67 48v26M76 48v26" ' + k(1.2) + "/>" +
      '<g ' + fl(C.black) + '><rect x="19" y="48" width="6" height="15" rx="1"/><rect x="28" y="48" width="6" height="15" rx="1"/><rect x="46" y="48" width="6" height="15" rx="1"/><rect x="55" y="48" width="6" height="15" rx="1"/><rect x="64" y="48" width="6" height="15" rx="1"/><rect x="82" y="48" width="4" height="15" rx="1"/></g>' +
      '<path d="M18 74v9M82 74v9" ' + k(3) + "/>"],
    mic: [C.avocado, '<path d="M23 34q-5 10 0 20M17 30q-8 14 0 28M77 34q5 10 0 20M83 30q8 14 0 28" fill="none" stroke="' + C.cream + '" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M34 42q0 22 16 22q16 0 16-22" fill="none" ' + k(3) + '/><path d="M50 64v13" ' + k(3.4) + '/><path d="M35 81h30" ' + k(4.5) + '/><rect x="38" y="15" width="24" height="40" rx="12" ' + fl(C.grey) + " " + K + "/>" +
      '<path d="M39 23h22M38.5 29h23M38.5 47h23M39 51h22" stroke="#9b8f7a" stroke-width="1.6"/><rect x="38" y="34" width="24" height="7" ' + fl(C.gold) + " " + K + '/><path d="M43 19q3-2 6-2" stroke="#fff" stroke-width="2" opacity=".7" fill="none"/>'],
    star: [C.navy, '<path d="' + stern(50, 53, 33, 14) + '" ' + fl(C.gold) + " " + K + '/><path d="' + stern(50, 53, 17, 7.5) + '" fill="#f7da84"/>' +
      '<path d="M20 22l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM80 70l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" ' + fl(C.cream) + '/><circle cx="78" cy="24" r="2" ' + fl(C.cream) + '/><circle cx="24" cy="74" r="1.6" ' + fl(C.cream) + "/>"],
    tree: [C.teal, '<rect x="45" y="72" width="10" height="11" ' + fl(C.brown) + " " + K + '/><path d="M50 16L67 39H59L73 58H61L78 77H22L39 58H27L41 39H33Z" fill="#4f7a3a" ' + K + "/>" +
      '<path d="M36 46q14 6 28-2M30 65q20 7 40-1" fill="none" stroke="' + C.cream + '" stroke-width="2" stroke-dasharray="1 3.5" stroke-linecap="round"/><circle cx="44" cy="50" r="3.2" ' + fl(C.red) + " " + k(1.4) + '/><circle cx="57" cy="45" r="3" ' + fl(C.gold) + " " + k(1.4) + "/>" +
      '<circle cx="38" cy="70" r="3.2" ' + fl(C.gold) + " " + k(1.4) + '/><circle cx="62" cy="68" r="3.4" ' + fl(C.red) + " " + k(1.4) + '/><circle cx="51" cy="60" r="2.8" ' + fl(C.sky) + " " + k(1.4) + '/><path d="' + stern(50, 14, 8, 3.5) + '" ' + fl(C.gold) + " " + k(1.6) + "/>"],
    leaf: [C.mustard, '<g transform="rotate(-25 38 52)"><path d="M38 22q20 14 0 58q-20-44 0-58z" ' + fl(C.orange) + " " + K + '/><path d="M38 28v48M38 40l-7-5M38 40l7-5M38 52l-9-6M38 52l9-6M38 64l-8-5M38 64l8-5" fill="none" ' + k(1.3) + "/></g>" +
      '<g transform="rotate(30 64 54)"><path d="M64 26q18 12 0 52q-18-40 0-52z" ' + fl(C.rust) + " " + K + '/><path d="M64 32v42M64 44l-6-5M64 44l6-5M64 56l-7-5M64 56l7-5" fill="none" ' + k(1.3) + "/></g>" +
      '<g transform="rotate(5 52 70)"><path d="M52 58q10 6 0 26q-10-20 0-26z" ' + fl(C.gold) + " " + k(1.8) + "/></g>"],
    moon: [C.navy, '<path d="M58 18a32 32 0 1 0 18 56a26 26 0 1 1-18-56z" ' + fl(C.gold) + " " + K + '/><circle cx="40" cy="44" r="3" fill="#d39a32"/><circle cx="34" cy="60" r="2" fill="#d39a32"/>' +
      '<path d="' + stern(76, 26, 6, 2.5) + '" ' + fl(C.cream) + '/><path d="' + stern(84, 50, 4, 1.7) + '" ' + fl(C.cream) + '/><path d="M54 80q6-8 14-3q4-6 11-1q7 0 7 6H52q-3 0 2-2z" ' + fl(C.cream) + " " + k(1.6) + "/>"],
    heart: [C.pink, '<path d="M50 82C19 61 13 43 23 30C32 19 46 23 50 34C54 23 68 19 77 30C87 43 81 61 50 82Z" ' + fl(C.red) + " " + K + '/><path d="M30 34q6-6 12-2" fill="none" stroke="#fff" stroke-width="3.5" opacity=".55" stroke-linecap="round"/>' +
      '<path d="M80 18c-6-4-9 2-6 5l6 5 6-5c3-3 0-9-6-5z" ' + fl(C.cream) + " " + k(1.4) + '/><path d="M18 64c-4-3-7 1-5 4l5 4 5-4c2-3-1-7-5-4z" ' + fl(C.cream) + " " + k(1.4) + "/>"],
    smile: [C.orange, (function () { var r = ""; for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; r += '<path d="M' + (50 + Math.cos(a - .13) * 26).toFixed(1) + " " + (52 + Math.sin(a - .13) * 26).toFixed(1) + "L" + (50 + Math.cos(a) * 38).toFixed(1) + " " + (52 + Math.sin(a) * 38).toFixed(1) + "L" + (50 + Math.cos(a + .13) * 26).toFixed(1) + " " + (52 + Math.sin(a + .13) * 26).toFixed(1) + 'Z" ' + fl(C.gold) + " " + k(1.6) + "/>"; } return r; })() +
      '<circle cx="50" cy="52" r="25" ' + fl(C.gold) + " " + K + '/><path d="M40 47q3-4 6 0M54 47q3-4 6 0" fill="none" ' + k(2.4) + '/><path d="M38 56q12 14 24 0" ' + fl(C.rust) + " " + k(2.2) + '/><circle cx="36" cy="56" r="3.5" ' + fl(C.pink) + '/><circle cx="64" cy="56" r="3.5" ' + fl(C.pink) + "/>"],
    sun: [C.sky, '<g ' + fl(C.gold) + " " + k(1.6) + ">" + (function () { var r = ""; for (var i = 0; i < 9; i++) { var a = Math.PI + i * Math.PI / 8; r += '<path d="M' + (50 + Math.cos(a - .1) * 24).toFixed(1) + " " + (60 + Math.sin(a - .1) * 24).toFixed(1) + "L" + (50 + Math.cos(a) * 38).toFixed(1) + " " + (60 + Math.sin(a) * 38).toFixed(1) + "L" + (50 + Math.cos(a + .1) * 24).toFixed(1) + " " + (60 + Math.sin(a + .1) * 24).toFixed(1) + 'Z"/>'; } return r; })() + "</g>" +
      '<circle cx="50" cy="60" r="20" ' + fl(C.mustard) + " " + K + '/><path d="M8 72q20-12 42 0t42 0V92H8z" ' + fl(C.avocado) + " " + K + '/><path d="M8 82q24-10 46 0t38-2V92H8z" ' + fl(C.olive) + " " + k(1.8) + '/><path d="M24 30q3-3 6 0q3-3 6 0M66 24q3-3 6 0q3-3 6 0" fill="none" ' + k(1.6) + "/>"],
    mask: [C.rust, '<g transform="rotate(-10 34 48)"><path d="M18 26q16-8 32 0v20q0 22-16 26q-16-4-16-26z" ' + fl(C.cream) + " " + K + '/><path d="M24 40q4-4 8 0q-4 3-8 0zM38 40q4-4 8 0q-4 3-8 0z" ' + fl(C.ink) + '/><path d="M25 54q9 10 18 0q-9 4-18 0z" ' + fl(C.red) + " " + k(1.6) + "/></g>" +
      '<g transform="rotate(12 66 54)"><path d="M50 32q16-8 32 0v20q0 22-16 26q-16-4-16-26z" ' + fl(C.sky) + " " + K + '/><path d="M56 47q4 4 8 0q-4-3-8 0zM70 47q4 4 8 0q-4-3-8 0z" ' + fl(C.ink) + '/><path d="M57 66q9-10 18 0q-9-4-18 0z" ' + fl(C.navy) + " " + k(1.6) + "/></g>" +
      '<path d="M48 22q10 4 14-6M50 24q-2 8-8 10" fill="none" stroke="' + C.gold + '" stroke-width="3" stroke-linecap="round"/>'],
    film: [C.mustard, '<circle cx="42" cy="46" r="27" ' + fl(C.steel) + " " + K + '/><circle cx="42" cy="46" r="6" ' + fl(C.grey) + " " + K + "/>" +
      '<g ' + fl(C.ink) + '><circle cx="42" cy="31" r="7"/><circle cx="56" cy="41" r="7"/><circle cx="51" cy="58" r="7"/><circle cx="33" cy="58" r="7"/><circle cx="28" cy="41" r="7"/></g>' +
      '<path d="M60 64l26 12-6 13-26-12z" ' + fl(C.brown) + " " + k(2) + '/><path d="M62 68l3 1.4M68 70.8l3 1.4M74 73.6l3 1.4M58 75l3 1.4M64 77.8l3 1.4M70 80.6l3 1.4" stroke="' + C.cream + '" stroke-width="2"/>'],
    klappe: [C.teal, '<rect x="18" y="42" width="64" height="38" rx="4" ' + fl(C.black) + " " + K + '/><path d="M24 54h30M24 62h40M24 70h22" stroke="' + C.cream + '" stroke-width="2.4" stroke-linecap="round"/>' +
      '<g transform="rotate(-14 18 40)"><rect x="18" y="29" width="64" height="12" rx="2" ' + fl(C.white) + " " + K + '/><path d="M26 29l-6 12M38 29l-6 12M50 29l-6 12M62 29l-6 12M74 29l-6 12" stroke="' + C.black + '" stroke-width="5"/><rect x="18" y="29" width="64" height="12" rx="2" fill="none" ' + K + "/></g>" +
      '<circle cx="20" cy="41" r="3" ' + fl(C.grey) + " " + k(1.6) + "/>"],
    book: [C.avocado, '<path d="M50 32C39 25 25 25 14 29V76C25 72 39 72 50 78C61 72 75 72 86 76V29C75 25 61 25 50 32Z" ' + fl(C.brown) + " " + K + '/><path d="M50 30C40 24 27 24 17 27V72C27 69 40 69 50 74Z" ' + fl(C.white) + " " + K + '/><path d="M50 30C60 24 73 24 83 27V72C73 69 60 69 50 74Z" ' + fl(C.cream) + " " + K + "/>" +
      '<path d="M23 36q10-2 20 1M23 43q10-2 20 1M23 50q10-2 20 1M23 57q10-2 16 1M57 37q10-3 20-1M57 44q10-3 20-1M57 51q10-3 20-1M57 58q8-2 14-1" fill="none" stroke="#a58b6a" stroke-width="1.6" stroke-linecap="round"/><path d="M66 24v22l4-4 4 4V25" ' + fl(C.red) + " " + k(1.8) + "/>"],
    scroll: [C.orange, '<path d="M24 22h44v58H24z" ' + fl(C.paper) + " " + K + '/><path d="M30 32h30M30 39h30M30 46h26M30 53h30M30 60h20" stroke="#a58b6a" stroke-width="1.8" stroke-linecap="round"/>' +
      '<path d="M60 78q-3-6 2-8h18q5 2 2 8z" ' + fl(C.black) + " " + K + '/><rect x="64" y="66" width="12" height="5" rx="1" ' + fl(C.black) + " " + k(1.8) + "/>" +
      '<path d="M71 67C68 50 74 30 88 14C86 34 82 52 71 67Z" ' + fl(C.white) + " " + K + '/><path d="M71 67q6-24 15-48M76 50l-4-4M79 42l-4-4M82 34l-4-3" fill="none" ' + k(1.2) + "/>"],
    church: [C.sky, '<rect x="18" y="50" width="34" height="32" ' + fl(C.cream) + " " + K + '/><path d="M14 52l21-18 21 18z" ' + fl(C.rust) + " " + K + '/><rect x="52" y="34" width="22" height="48" ' + fl(C.cream) + " " + K + "/>" +
      '<path d="M50 36l13-24 13 24z" fill="#5f9e8f" ' + K + '/><circle cx="63" cy="44" r="5" ' + fl(C.white) + " " + k(1.8) + '/><path d="M63 41v3l2 1" fill="none" ' + k(1.2) + '/><path d="M63 12V5M60 8h6" ' + k(1.8) + "/>" +
      '<path d="M58 82V68q5-6 10 0v14" ' + fl(C.brown) + " " + K + '/><path d="M24 74v-8q4-5 8 0v8zM38 74v-8q4-5 8 0v8z" ' + fl(C.sky) + " " + k(1.8) + '/><path d="M8 82h84" ' + k(3) + "/>"],
    anchor: [C.navy, '<path d="M10 80q10-6 20 0t20 0t20 0t20 0" fill="none" stroke="' + C.sky + '" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="20" r="6" fill="none" stroke="' + C.grey + '" stroke-width="5"/><circle cx="50" cy="20" r="6" fill="none" ' + k(1.2) + "/>" +
      '<path d="M50 26v46" stroke="' + C.grey + '" stroke-width="7" stroke-linecap="round"/><path d="M50 26v46" ' + k(1.2) + '/><path d="M36 34h28" stroke="' + C.grey + '" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M24 52q2 22 26 22q24 0 26-22" fill="none" stroke="' + C.grey + '" stroke-width="6" stroke-linecap="round"/><path d="M18 56l6-10 6 10zM70 56l6-10 6 10z" ' + fl(C.grey) + " " + K + "/>" +
      '<path d="M44 20q-18 6-10 22q8 12 26 6q14-6 6-18" fill="none" stroke="' + C.mustard + '" stroke-width="3.4" stroke-linecap="round"/>'],
    news: [C.mustard, '<g transform="rotate(-6 50 52)"><rect x="16" y="20" width="66" height="62" ' + fl(C.paper) + " " + K + "/>" + txt(49, 34, "ZEITUNG", 10, C.ink, 'letter-spacing="1"') + '<path d="M21 38h56" ' + k(1.6) + "/>" +
      '<rect x="21" y="42" width="24" height="18" ' + fl(C.sky) + " " + k(1.6) + '/><path d="M24 57l6-7 5 5 4-3 5 5" fill="none" ' + k(1.2) + '/><path d="M50 44h26M50 49h26M50 54h26M50 59h20M21 65h55M21 70h55M21 75h40" stroke="#8a7458" stroke-width="1.8"/></g>'],
    mountain: [C.sky, '<circle cx="74" cy="26" r="9" ' + fl(C.gold) + " " + k(1.8) + '/><path d="M6 82L34 36L52 62L64 46L94 82Z" ' + fl(C.brown) + " " + K + '/><path d="M34 36L27 48L33 45L38 50L41 46Z" ' + fl(C.white) + " " + k(1.6) + '/><path d="M64 46L59 53L64 51L68 55Z" ' + fl(C.white) + " " + k(1.4) + "/>" +
      '<path d="M20 84l6-14 6 14zM28 84l5-11 5 11zM72 84l6-14 6 14z" fill="#4f7a3a" ' + k(1.8) + "/>"],
    dance: [C.pink, '<path d="M30 40q-6-14 6-24M34 42q8-12 20-14M58 46q-2-16 10-26M62 48q10-10 22-8" fill="none" stroke="' + C.red + '" stroke-width="2.4" stroke-linecap="round"/>' +
      '<g transform="rotate(-18 40 62)"><path d="M14 64q0-12 14-14l30-3q12 0 12 9q0 9-12 11l-34 5q-10 1-10-8z" fill="#f6c5bf" ' + K + '/><path d="M22 58q4-6 18-7q8 0 8 5q-1 5-10 6q-12 1-16-4z" fill="#e98a86" ' + k(1.4) + '/><path d="M58 47q10 1 12 9" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/></g>' +
      '<g transform="rotate(-6 62 70)"><path d="M36 74q0-12 14-14l30-3q12 0 12 9q0 9-12 11l-34 5q-10 1-10-8z" fill="#f6c5bf" ' + K + '/><path d="M44 68q4-6 18-7q8 0 8 5q-1 5-10 6q-12 1-16-4z" fill="#e98a86" ' + k(1.4) + '/></g>' +
      '<path d="M30 40l10 14M58 46l8 12" fill="none" stroke="' + C.red + '" stroke-width="2.4" stroke-linecap="round"/>'],
    hat: [C.teal, '<ellipse cx="50" cy="72" rx="36" ry="9" ' + fl(C.black) + " " + K + '/><path d="M30 70V30q0-6 20-6t20 6v40q-20 6-40 0z" ' + fl(C.black) + " " + K + "/>" +
      '<path d="M30 58q20 6 40 0v8q-20 6-40 0z" ' + fl(C.rust) + " " + k(1.8) + '/><path d="M36 32v24" stroke="#fff" stroke-width="2.4" opacity=".25" stroke-linecap="round"/>'],
    cowboy: [C.mustard, '<path d="M10 62q14 14 40 12q26 2 40-12q-6 10-40 4q-34 6-40-4z" ' + fl(C.brown) + " " + K + '/><path d="M28 64q-2-20 8-34q6-4 14 4q8-8 14-4q10 14 8 34q-22 6-44 0z" ' + fl(C.wood) + " " + K + "/>" +
      '<path d="M28 56q22 6 44 0v6q-22 6-44 0z" ' + fl(C.ink) + '/><path d="M50 34v18" fill="none" ' + k(1.4) + "/>"],
    people: [C.avocado, (function () { var r = "", xs = [[28, C.rust], [72, C.teal], [50, C.mustard]]; xs.forEach(function (p, i) { var y = i === 2 ? 46 : 50;
      r += '<path d="M' + (p[0] - 16) + " 88q0-24 16-26q16 2 16 26z" + '" ' + fl(p[1]) + " " + K + '/><path d="M' + (p[0] - 6) + " " + (y + 18) + "l6 6 6-6" + '" fill="' + C.white + '" ' + k(1.4) + "/>" +
        '<circle cx="' + p[0] + '" cy="' + y + '" r="11" ' + fl(C.skin) + " " + K + '/><path d="M' + (p[0] - 11) + " " + (y - 2) + "q2-12 11-12q10 0 11 12q-4-6-11-6q-7 0-11 6z" + '" ' + fl(i === 1 ? C.mustard : C.brown) + " " + k(1.6) + "/>" +
        '<ellipse cx="' + p[0] + '" cy="' + (y + 5) + '" rx="2.6" ry="3.2" ' + fl(C.ink) + '/><circle cx="' + (p[0] - 4) + '" cy="' + (y - 1) + '" r="1.2" ' + fl(C.ink) + '/><circle cx="' + (p[0] + 4) + '" cy="' + (y - 1) + '" r="1.2" ' + fl(C.ink) + "/>"; }); return r; })() + note(86, 24, C.cream) + note(16, 26, C.cream)],
    candle: [C.navy, '<path d="M24 78q-10-6-2-14q8 4 4 14zM76 78q10-6 2-14q-8 4-4 14z" fill="#4f7a3a" ' + k(1.8) + '/><circle cx="30" cy="80" r="3" ' + fl(C.red) + " " + k(1.2) + '/><circle cx="70" cy="80" r="3" ' + fl(C.red) + " " + k(1.2) + "/>" +
      '<ellipse cx="50" cy="80" rx="20" ry="5" ' + fl(C.gold) + " " + K + '/><rect x="40" y="38" width="20" height="42" rx="3" ' + fl(C.cream) + " " + K + '/><path d="M40 44q4 6 6 0q3 8 6 0" ' + fl(C.cream) + " " + k(1.4) + "/>" +
      '<path d="M50 38v-5" ' + k(1.6) + '/><path d="M50 12q10 12 0 21q-10-9 0-21z" ' + fl(C.orange) + " " + k(1.8) + '/><path d="M50 20q5 7 0 12q-5-5 0-12z" ' + fl(C.gold) + '/><circle cx="50" cy="24" r="16" fill="' + C.gold + '" opacity=".18"/>'],
    search: [C.rust, '<g transform="rotate(-8 40 40)"><rect x="14" y="20" width="44" height="54" ' + fl(C.paper) + " " + K + '/><path d="M20 30h32M20 36h32M20 42h24" stroke="#8a7458" stroke-width="1.8"/>' +
      '<path d="M26 56q8-8 16 0q-8 10-16 0zM28 56q6-5 12 0M30 56q4-3 8 0" fill="none" stroke="' + C.brown + '" stroke-width="1.4"/></g>' +
      '<path d="M66 66l18 18" stroke="' + C.black + '" stroke-width="9" stroke-linecap="round"/><path d="M66 66l18 18" ' + k(1.4) + '/><circle cx="56" cy="54" r="17" ' + fl(C.sky) + " " + k(5) + '/><circle cx="56" cy="54" r="17" fill="none" stroke="' + C.gold + '" stroke-width="3"/><path d="M47 48q4-6 10-6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>'],
    cap: [C.teal, '<rect x="40" y="62" width="40" height="12" rx="6" ' + fl(C.paper) + " " + K + '/><path d="M58 62v12" ' + fl(C.red) + " " + k(4) + '/><ellipse cx="80" cy="68" rx="3" ry="6" ' + fl(C.cream) + " " + k(1.6) + "/>" +
      '<path d="M30 46v14q16 10 32 0V46" ' + fl(C.black) + " " + K + '/><path d="M10 40l36-16 36 16-36 16z" ' + fl(C.black) + " " + K + '/><path d="M46 40l-20 8v16" fill="none" stroke="' + C.gold + '" stroke-width="2.6"/><path d="M23 64h6l-1 10h-4z" ' + fl(C.gold) + " " + k(1.4) + "/>"],
    palette: [C.sky, '<path d="M50 18C24 18 12 36 14 54C16 74 34 84 48 80C58 77 52 68 58 64C66 59 76 66 82 58C90 46 80 18 50 18Z" ' + fl("#e8c48f") + " " + K + '/><ellipse cx="40" cy="64" rx="6" ry="5" ' + fl(C.sky) + " " + k(1.8) + "/>" +
      '<circle cx="34" cy="34" r="6" ' + fl(C.red) + " " + k(1.8) + '/><circle cx="52" cy="28" r="6" ' + fl(C.gold) + " " + k(1.8) + '/><circle cx="70" cy="36" r="6" ' + fl(C.teal) + " " + k(1.8) + '/><circle cx="26" cy="50" r="5.5" ' + fl(C.avocado) + " " + k(1.8) + '/><circle cx="72" cy="52" r="5" ' + fl(C.white) + " " + k(1.8) + "/>" +
      '<path d="M84 14L56 58" stroke="' + C.wood + '" stroke-width="5" stroke-linecap="round"/><path d="M60 52l-6 10 2 2 9-7z" ' + fl(C.rust) + " " + k(1.6) + "/>"],
    party: [C.mustard, '<path d="M30 52q4 18-6 34M52 48q-2 20 6 38M72 54q-4 16 4 32" fill="none" ' + k(1.4) + "/>" +
      '<ellipse cx="30" cy="36" rx="13" ry="16" ' + fl(C.red) + " " + K + '/><ellipse cx="72" cy="38" rx="13" ry="16" ' + fl(C.teal) + " " + K + '/><ellipse cx="52" cy="30" rx="14" ry="17" ' + fl(C.orange) + " " + K + "/>" +
      '<path d="M25 28q2-5 6-6M47 22q2-5 6-6M67 30q2-5 6-6" fill="none" stroke="#fff" stroke-width="2.6" opacity=".6" stroke-linecap="round"/><g ' + fl(C.white) + '><rect x="14" y="66" width="4" height="4" transform="rotate(20 16 68)"/><rect x="84" y="70" width="4" height="4" transform="rotate(-20 86 72)"/><circle cx="88" cy="20" r="2"/><circle cx="12" cy="18" r="2"/></g>'],
    gift: [C.teal, '<rect x="18" y="44" width="64" height="38" rx="3" ' + fl(C.red) + " " + K + '/><rect x="14" y="34" width="72" height="13" rx="3" ' + fl(C.rust) + " " + K + "/>" +
      '<path d="M44 34h12v48H44z" ' + fl(C.gold) + " " + k(1.8) + '/><path d="M50 34q-22-18-22-4q0 6 22 4zM50 34q22-18 22-4q0 6-22 4z" ' + fl(C.gold) + " " + K + '/><circle cx="50" cy="34" r="4" ' + fl(C.mustard) + " " + k(1.8) + "/>"],
    puzzle: [C.rust, '<path d="M14 30h20q-4-12 8-12t8 12h20v20q12-4 12 8t-12 8v20H50q4 10-8 10t-8-10H14V66q10 4 10-8t-10-8z" ' + fl(C.gold) + " " + K + "/>" +
      '<path d="M50 50h20v16H50z" fill="none"/><path d="M44 46q10 0 10 10" fill="none" stroke="#fff" stroke-width="2.6" opacity=".4" stroke-linecap="round"/>'],
    blocks: [C.navy, (function () { var s = 13, out = "", cells = [[2, 1, C.red], [3, 1, C.red], [4, 1, C.red], [3, 2, C.red], [1, 3, C.teal], [1, 4, C.teal], [2, 4, C.teal], [3, 4, C.gold], [4, 4, C.gold], [4, 3, C.gold], [5, 4, C.gold], [5, 2, C.avocado], [5, 3, C.avocado], [6, 3, C.avocado], [6, 4, C.avocado]];
      cells.forEach(function (c) { out += '<rect x="' + (8 + c[0] * s) + '" y="' + (18 + c[1] * s) + '" width="' + s + '" height="' + s + '" rx="2" ' + fl(c[2]) + " " + k(1.8) + '/><path d="M' + (10 + c[0] * s) + " " + (21 + c[1] * s) + "h6" + '" stroke="#fff" stroke-width="1.6" opacity=".5"/>'; }); return out; })()],
    grid9: [C.avocado, '<rect x="16" y="16" width="68" height="68" rx="4" ' + fl(C.paper) + " " + K + '/><path d="M38.7 16v68M61.3 16v68M16 38.7h68M16 61.3h68" ' + k(2.2) + '/><path d="M24 16v68M31 16v68M46 16v68M54 16v68M69 16v68M76 16v68M16 24h68M16 31h68M16 46h68M16 54h68M16 69h68M16 76h68" stroke="#c2ab84" stroke-width=".8"/>' +
      txt(27.5, 31, "5", 11, C.ink) + txt(50, 53, "3", 11, C.ink) + txt(72.5, 76, "9", 11, C.ink) + txt(72.5, 31, "1", 11, C.rust) + txt(27.5, 76, "7", 11, C.rust) + txt(50, 31, "8", 11, C.ink)],
    bird: [C.sky, '<path d="M12 72q30-6 76 2" fill="none" stroke="' + C.brown + '" stroke-width="5" stroke-linecap="round"/><path d="M22 70q-6-8 2-10q6 4-2 10zM72 74q4-10 12-6q-4 8-12 6z" fill="#4f7a3a" ' + k(1.4) + "/>" +
      '<path d="M30 52q0-24 26-24q18 0 18 18q0 22-24 24q-10 0-20-6l-14 4 6-8z" ' + fl(C.brown) + " " + K + '/><path d="M50 40q16 0 20 10q-2 14-18 16q-12-2-12-12q0-12 10-14z" ' + fl(C.orange) + " " + k(1.8) + "/>" +
      '<circle cx="62" cy="38" r="2.6" ' + fl(C.ink) + '/><circle cx="63" cy="37" r=".8" fill="#fff"/><path d="M73 40l9 2-9 3z" ' + fl(C.gold) + " " + k(1.4) + '/><path d="M48 70l-2 6M54 70l1 6" ' + k(1.8) + '/><path d="M34 48q8-6 14 2" fill="none" ' + k(1.4) + "/>"],
    flag: [C.mustard, '<path d="M18 16v72" ' + k(4) + '/><rect x="20" y="20" width="64" height="40" ' + fl(C.navy) + " " + K + '/><path d="M20 20l64 40M84 20L20 60" stroke="#fff" stroke-width="8"/><path d="M20 20l64 40M84 20L20 60" stroke="' + C.red + '" stroke-width="3"/>' +
      '<path d="M52 20v40M20 40h64" stroke="#fff" stroke-width="12"/><path d="M52 20v40M20 40h64" stroke="' + C.red + '" stroke-width="7"/><rect x="20" y="20" width="64" height="40" fill="none" ' + K + "/>"],
    calc: [C.orange, '<rect x="14" y="20" width="72" height="62" rx="4" fill="none" stroke="' + C.wood + '" stroke-width="7"/><rect x="14" y="20" width="72" height="62" rx="4" fill="none" ' + k(1.4) + "/>" +
      (function () { var o = "", cols = [C.red, C.gold, C.teal, C.avocado]; for (var r = 0; r < 4; r++) { var y = 32 + r * 13; o += '<path d="M18 ' + y + 'h64" ' + k(1.6) + "/>"; for (var b = 0; b < 5; b++) { var x = (r % 2 ? 24 : 20) + b * 7 + (b > 2 ? 22 : 0); o += '<ellipse cx="' + x + '" cy="' + y + '" rx="3.6" ry="4.6" ' + fl(cols[r]) + " " + k(1.3) + "/>"; } } return o; })()],
    cards: [C.avocado, '<g transform="rotate(-14 40 56)"><rect x="20" y="24" width="38" height="54" rx="5" ' + fl(C.white) + " " + K + "/>" + txt(28, 38, "A", 11, C.ink) + '<path d="M39 46c-6 8-12 12-6 16c2 1 4 0 6-2c-1 4-2 6-4 7h8c-2-1-3-3-4-7c2 2 4 3 6 2c6-4 0-8-6-16z" ' + fl(C.ink) + "/></g>" +
      '<g transform="rotate(12 60 56)"><rect x="42" y="24" width="38" height="54" rx="5" ' + fl(C.white) + " " + K + "/>" + txt(50, 38, "A", 11, C.red) + '<path d="M61 68C50 60 48 54 52 50c3-3 7-1 9 3c2-4 6-6 9-3c4 4 2 10-9 18z" ' + fl(C.red) + "/></g>"],
    letters: [C.teal, (function () { var o = ""; [["A", 14, 34, -8], ["B", 38, 28, 4], ["C", 62, 36, -4]].forEach(function (t) { o += '<g transform="rotate(' + t[3] + " " + (t[1] + 12) + " " + (t[2] + 12) + ')"><rect x="' + t[1] + '" y="' + t[2] + '" width="24" height="26" rx="3" ' + fl("#f3dcae") + " " + K + "/>" + txt(t[1] + 12, t[2] + 20, t[0], 17, C.ink) + "</g>"; }); return o; })() +
      '<path d="M18 74h64" stroke="' + C.wood + '" stroke-width="6" stroke-linecap="round"/><path d="M18 74h64" ' + k(1.2) + "/>"],
    map: [C.mustard, '<path d="M12 26l24-8 28 8 24-8v58l-24 8-28-8-24 8z" ' + fl(C.paper) + " " + K + '/><path d="M36 18v58M64 26v58" ' + k(1.6) + '/><path d="M36 18l28 8v58l-28-8z" fill="#e8dcc0"/><path d="M36 18v58M64 26v58" ' + k(1.6) + "/>" +
      '<path d="M18 40q8-8 14 0t10 8q10-6 16 4q6 8 14 0" fill="none" stroke="' + C.avocado + '" stroke-width="5" stroke-linecap="round"/><path d="M20 66q14-12 28-4t30-10" fill="none" stroke="' + C.red + '" stroke-width="2" stroke-dasharray="3 3"/>' +
      '<path d="M78 50q0-10-7-10t-7 10q0 6 7 14q7-8 7-14z" ' + fl(C.red) + " " + k(1.8) + '/><circle cx="71" cy="50" r="2.6" ' + fl(C.white) + "/>"],
    question: [C.rust, '<rect x="22" y="16" width="56" height="70" rx="8" ' + fl(C.paper) + " " + K + "/>" + txt(50, 74, "?", 64, C.mustard, 'stroke="' + C.ink + '" stroke-width="2.4" paint-order="stroke"')],
    chat: [C.orange, '<path d="M12 22h46a6 6 0 0 1 6 6v20a6 6 0 0 1-6 6H32l-12 10v-10h-8a6 6 0 0 1-6-6V28a6 6 0 0 1 6-6z" ' + fl(C.paper) + " " + K + '/><circle cx="24" cy="38" r="3" ' + fl(C.ink) + '/><circle cx="35" cy="38" r="3" ' + fl(C.ink) + '/><circle cx="46" cy="38" r="3" ' + fl(C.ink) + "/>" +
      '<path d="M88 46H44a6 6 0 0 0-6 6v16a6 6 0 0 0 6 6h24l12 9v-9h8a6 6 0 0 0 6-6V52a6 6 0 0 0-6-6z" ' + fl(C.sky) + " " + K + '/><path d="M48 56h34M48 63h24" ' + k(2) + "/>"],
    dice: [C.red, '<g transform="rotate(-12 36 56)"><rect x="16" y="36" width="38" height="38" rx="8" ' + fl(C.white) + " " + K + '/><g ' + fl(C.ink) + '><circle cx="26" cy="46" r="3.6"/><circle cx="44" cy="46" r="3.6"/><circle cx="35" cy="55" r="3.6"/><circle cx="26" cy="64" r="3.6"/><circle cx="44" cy="64" r="3.6"/></g></g>' +
      '<g transform="rotate(14 66 40)"><rect x="48" y="22" width="36" height="36" rx="8" ' + fl(C.cream) + " " + K + '/><g ' + fl(C.red) + '><circle cx="58" cy="32" r="3.4"/><circle cx="74" cy="48" r="3.4"/><circle cx="66" cy="40" r="3.4"/></g></g>'],
    phone: [C.avocado, '<path d="M22 80q-6 0-4-8l8-28q2-6 10-6h28q8 0 10 6l8 28q2 8-4 8z" ' + fl(C.red) + " " + K + '/><circle cx="50" cy="60" r="15" ' + fl(C.cream) + " " + K + "/>" +
      (function () { var o = ""; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + .45 + i * .53; o += '<circle cx="' + (50 + Math.cos(a) * 10).toFixed(1) + '" cy="' + (60 + Math.sin(a) * 10).toFixed(1) + '" r="2.4" ' + fl(C.ink) + "/>"; } return o; })() + '<circle cx="50" cy="60" r="4" ' + fl(C.red) + " " + k(1.4) + "/>" +
      '<path d="M18 30q0-14 32-14t32 14q0 6-8 6q-4 0-6-6q-6-4-18-4t-18 4q-2 6-6 6q-8 0-8-6z" ' + fl(C.black) + " " + K + '/><path d="M30 22q10-3 20-3" fill="none" stroke="#fff" stroke-width="2" opacity=".3"/>'],
    bell: [C.teal, '<path d="M22 30q-6 6-6 14M14 26q-8 8-8 20M78 30q6 6 6 14M86 26q8 8 8 20" fill="none" stroke="' + C.cream + '" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M50 16q-4 0-4 4v2q-16 4-18 22l-2 22q-4 4-6 8h60q-2-4-6-8l-2-22q-2-18-18-22v-2q0-4-4-4z" ' + fl(C.gold) + " " + K + '/><path d="M36 40q2-10 10-12" fill="none" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/>' +
      '<path d="M22 74h56" ' + k(3) + '/><circle cx="50" cy="80" r="6" ' + fl(C.brown) + " " + K + "/>"],
    piggy: [C.avocado, '<ellipse cx="48" cy="56" rx="30" ry="22" ' + fl(C.pink) + " " + K + '/><path d="M30 40l2-12 10 8z" ' + fl(C.pink) + " " + K + '/><path d="M32 74v10h8v-6M58 74v10h8v-8" ' + fl(C.pink) + " " + K + "/>" +
      '<ellipse cx="78" cy="54" rx="7" ry="8" ' + fl("#e98a86") + " " + K + '/><circle cx="76" cy="52" r="1.4" ' + fl(C.ink) + '/><circle cx="80" cy="56" r="1.4" ' + fl(C.ink) + '/><circle cx="64" cy="46" r="2.4" ' + fl(C.ink) + "/>" +
      '<path d="M18 54q-8-2-6 6" fill="none" ' + k(2) + '/><rect x="40" y="35" width="14" height="3.4" rx="1.6" ' + fl(C.ink) + "/>" +
      '<g transform="rotate(-12 47 22)"><ellipse cx="47" cy="22" rx="10" ry="10" ' + fl(C.gold) + " " + K + "/>" + txt(47, 26.5, "€", 12, C.brown) + "</g>"],
    post: [C.red, '<rect x="12" y="28" width="76" height="50" rx="4" ' + fl(C.paper) + " " + K + '/><path d="M12 30l38 28 38-28" fill="none" ' + K + '/><path d="M12 78l28-22M88 78L60 56" fill="none" ' + k(1.6) + "/>" +
      '<rect x="68" y="20" width="18" height="22" ' + fl(C.teal) + ' stroke="#fff" stroke-width="2.4" stroke-dasharray="2 2"/><rect x="71" y="23" width="12" height="16" fill="none" stroke="#fff" stroke-width="1"/><path d="M73 35l4-6 3 4 2-2" fill="none" stroke="#fff" stroke-width="1.4"/>' +
      '<path d="M50 70c-8-6-10-9-8-12c2-3 6-2 8 1c2-3 6-4 8-1c2 3 0 6-8 12z" ' + fl(C.red) + " " + k(1.6) + "/>"],
    advent: [C.navy, '<ellipse cx="50" cy="70" rx="38" ry="14" fill="none" stroke="#4f7a3a" stroke-width="12"/><ellipse cx="50" cy="70" rx="38" ry="14" fill="none" ' + k(1.6) + "/>" +
      '<path d="M16 66l6 3M24 77l6-2M40 83l4-5M60 83l-4-5M76 77l-6-2M84 66l-6 3" ' + k(1.6) + "/>" +
      (function () { var o = "", xs = [[24, 60], [42, 56], [60, 56], [78, 60]]; xs.forEach(function (p, i) { o += '<rect x="' + (p[0] - 5) + '" y="' + (p[1] - 26) + '" width="10" height="26" rx="2" ' + fl(C.red) + " " + k(1.8) + '/><path d="M' + p[0] + " " + (p[1] - 26) + "v-3" + '" ' + k(1.4) + "/>" +
        (i < 2 ? '<path d="M' + p[0] + " " + (p[1] - 40) + "q6 7 0 11q-6-4 0-11z" + '" ' + fl(C.gold) + " " + k(1.4) + "/>" : ""); }); return o; })() +
      '<path d="M50 78q-8-8-12 0q4 4 12 0q8 4 12 0q-4-8-12 0z" ' + fl(C.red) + " " + k(1.6) + "/>"],
    globe: [C.orange, '<path d="M34 84h32M50 76v8" ' + k(4) + '/><path d="M22 20q-12 34 16 54" fill="none" stroke="' + C.gold + '" stroke-width="5" stroke-linecap="round"/><circle cx="52" cy="46" r="28" ' + fl(C.sky) + " " + K + "/>" +
      '<path d="M36 30q8-6 14 2q-4 6 2 10q-6 8-14 2q-6-8-2-14zM56 50q10-6 16 4q2 12-8 14q-10-6-8-18zM58 24q8 0 10 6q-6 2-10-6z" fill="' + C.avocado + '" ' + k(1.6) + '/><path d="M24 46h56M52 18q-14 28 0 56M52 18q14 28 0 56" fill="none" stroke="' + C.ink + '" stroke-width="1" opacity=".45"/>' +
      '<path d="M40 26q6-4 14-4" fill="none" stroke="#fff" stroke-width="3" opacity=".55" stroke-linecap="round"/>'],
    castle: [C.pink, '<rect x="18" y="40" width="16" height="44" ' + fl(C.cream) + " " + K + '/><rect x="66" y="40" width="16" height="44" ' + fl(C.cream) + " " + K + '/><rect x="32" y="50" width="36" height="34" ' + fl(C.cream) + " " + K + '/><rect x="42" y="30" width="16" height="22" ' + fl(C.cream) + " " + K + "/>" +
      '<path d="M15 41l11-20 11 20zM63 41l11-20 11 20zM39 31l11-20 11 20z" ' + fl(C.teal) + " " + K + '/><path d="M26 21v-8l8 3-8 3M50 11v-8l8 3-8 3M74 21v-8l8 3-8 3" ' + fl(C.red) + " " + k(1.4) + "/>" +
      '<path d="M43 84V70q7-8 14 0v14" ' + fl(C.brown) + " " + K + '/><path d="M24 54v-6q2-3 4 0v6zM72 54v-6q2-3 4 0v6zM48 44v-6q2-3 4 0v6z" ' + fl(C.navy) + " " + k(1.4) + "/>"],
    slide: [C.orange, '<rect x="14" y="14" width="72" height="72" rx="6" ' + fl(C.wood) + " " + K + "/>" + (function () { var o = "", n = 1; for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) { if (r === 2 && c === 2) continue; var x = 19 + c * 21.5, y = 19 + r * 21.5;
      o += '<rect x="' + x + '" y="' + y + '" width="19" height="19" rx="3" ' + fl(C.paper) + " " + k(1.8) + "/>" + txt(x + 9.5, y + 14.5, n++, 13, C.ink); } return o; })()],
    connect: [C.mustard, '<rect x="12" y="18" width="76" height="64" rx="6" ' + fl("#2f6fb0") + " " + K + "/>" + (function () { var o = "", b = "eeeerereeyrrryeyry".split(""); for (var r = 0; r < 4; r++) for (var c = 0; c < 5; c++) { var ch = b[(r * 5 + c) % b.length];
      o += '<circle cx="' + (22 + c * 14) + '" cy="' + (30 + r * 14) + '" r="5.6" ' + fl(r < 1 ? C.paper : ch === "r" ? C.red : ch === "y" ? C.gold : C.paper) + " " + k(1.6) + "/>"; } return o; })() + '<path d="M16 86l6-6M84 86l-6-6" ' + k(3) + "/>"],
    xo: [C.teal, '<rect x="16" y="16" width="68" height="68" rx="6" ' + fl(C.paper) + " " + K + '/><path d="M38.7 22v56M61.3 22v56M22 38.7h56M22 61.3h56" stroke="' + C.brown + '" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M24 24l10 10M34 24L24 34M66 66l10 10M76 66L66 76M45 45l10 10M55 45L45 55" stroke="' + C.red + '" stroke-width="4" stroke-linecap="round"/><circle cx="72" cy="28" r="6" fill="none" stroke="' + C.navy + '" stroke-width="4"/><circle cx="28" cy="72" r="6" fill="none" stroke="' + C.navy + '" stroke-width="4"/>'],
    city: [C.sky, '<path d="M6 76h88v14H6z" ' + fl("#5b8fb0") + '/><path d="M8 82q8-4 16 0t16 0t16 0t16 0t16 0" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/>' +
      '<rect x="12" y="50" width="14" height="26" ' + fl(C.rust) + " " + k(1.8) + '/><rect x="26" y="42" width="12" height="34" ' + fl(C.cream) + " " + k(1.8) + '/><rect x="62" y="46" width="14" height="30" ' + fl(C.mustard) + " " + k(1.8) + '/><rect x="76" y="54" width="12" height="22" ' + fl(C.rust) + " " + k(1.8) + "/>" +
      '<rect x="42" y="34" width="16" height="42" ' + fl(C.cream) + " " + k(1.8) + '/><path d="M40 36l10-24 10 24z" fill="#5f9e8f" ' + k(1.8) + '/><circle cx="50" cy="42" r="3.4" ' + fl(C.white) + " " + k(1.2) + "/>" +
      '<path d="M16 56h6M16 62h6M30 48h4M30 54h4M30 60h4M66 52h6M66 58h6M80 60h4" stroke="' + C.ink + '" stroke-width="1.6"/>'],
    swan: [C.teal, '<path d="M8 76q10-5 20 0t20 0t20 0t24 0" fill="none" stroke="' + C.sky + '" stroke-width="3" stroke-linecap="round"/><path d="M22 66q4-20 30-16q18 2 24 14q-26 12-54 2z" ' + fl(C.white) + " " + K + "/>" +
      '<path d="M66 60q-12-20 0-36q6-8 12-2" fill="none" stroke="' + C.white + '" stroke-width="8" stroke-linecap="round"/><path d="M66 60q-12-20 0-36q6-8 12-2" fill="none" ' + k(1.4) + '/><path d="M78 22l10 4-10 3z" ' + fl(C.orange) + " " + k(1.4) + '/><circle cx="76" cy="23" r="1.4" ' + fl(C.ink) + '/><path d="M36 56q12-6 24 2" fill="none" ' + k(1.4) + "/>"],
    angel: [C.sky, '<path d="M30 48q-20-12-18 10q10 8 22 2zM70 48q20-12 18 10q-10 8-22 2z" ' + fl(C.white) + " " + K + '/><path d="M36 86q0-30 14-32q14 2 14 32z" ' + fl(C.cream) + " " + K + "/>" +
      '<circle cx="50" cy="40" r="11" ' + fl(C.skin) + " " + K + '/><path d="M39 38q1-12 11-12q10 0 11 12q-4-5-11-5q-7 0-11 5z" ' + fl(C.gold) + " " + k(1.6) + '/><ellipse cx="50" cy="22" rx="11" ry="3.4" fill="none" stroke="' + C.gold + '" stroke-width="3"/>' +
      '<path d="M45 42q1 2 2 0M53 42q1 2 2 0M47 47q3 2 6 0" fill="none" ' + k(1.2) + "/>"],
    num1: [C.rust, '<circle cx="50" cy="52" r="32" ' + fl(C.paper) + " " + K + "/>" + txt(50, 74, "1", 58, C.navy)],
    num2: [C.orange, '<circle cx="50" cy="52" r="32" ' + fl(C.paper) + " " + K + "/>" + txt(50, 74, "2", 58, C.orange)],
    hilfe: [C.red, '<circle cx="50" cy="52" r="32" fill="none" stroke="' + C.white + '" stroke-width="12"/><circle cx="50" cy="52" r="32" fill="none" ' + K + '/><circle cx="50" cy="52" r="20" fill="none" ' + K + "/>" +
      '<path d="M50 20v12M50 72v12M18 52h12M70 52h12" stroke="' + C.red + '" stroke-width="7"/>'],
    ki: [C.navy, ""]
  };


  var RETRO = true; try { RETRO = (localStorage.getItem("design") || "minimal") !== "minimal"; } catch (e) {}
  document.body.classList.add(RETRO ? "retro" : "minimal");
  if (!RETRO) {   // minimalistisch: ruhige, flache Zurück-Knöpfe statt dicker gelber Comic-Optik
    var mst = document.createElement("style");
    mst.textContent = "body.minimal .back{background:#fff;color:#17201d;border:1.5px solid #ddd8cf;box-shadow:0 2px 8px rgba(0,0,0,.08);font-weight:700}" +
      "body.minimal .back:active{transform:translateY(1px);box-shadow:0 1px 3px rgba(0,0,0,.1)}body.minimal .back .bk{width:40px;height:40px;background:#17201d}body.minimal .back .bk svg path{stroke:#fff}" +
      "body.minimal #fback{background:#fff;border:1.5px solid #ddd8cf;box-shadow:0 6px 18px rgba(0,0,0,.18);animation:none}body.minimal #fback .arrow path{stroke:#17201d;stroke-width:6.5}" +
      "body.minimal #fback .ring{stroke:#1f7a3a}";
    document.head.appendChild(mst);
  }
  /* ---------- 70er-Look für die ganze App ---------- */
  var st = document.createElement("style");
  st.textContent = [
    "html{background:#f6ead0;background-image:radial-gradient(rgba(122,74,42,.06) 1px,transparent 1.2px);background-size:5px 5px;min-height:100%}body{background:transparent;color:#2a1a12}",
    "h1,h2,.lextitle,.gq,.gtitle,.htitle,.nowtitle,.kistat{font-family:Fraunces,Georgia,serif;font-variation-settings:'SOFT' 100,'WONK' 0;font-weight:900;letter-spacing:-.005em;color:#3b2314}",
    "h1{position:relative;padding-bottom:14px}h1::after{content:'';position:absolute;left:0;right:0;bottom:2px;height:8px;background:linear-gradient(#b2462a 0 33%,#dc6b2f 33% 66%,#e9a93b 66%);border-radius:2px}",
    "#ki h1::after,#erinn h1::after{left:20%;right:20%}",
    ".tile{background:#fff8e8;border:3px solid #3b2314;box-shadow:0 5px 0 #3b2314;border-radius:18px;font-family:Fraunces,Georgia,serif;font-weight:800;color:#3b2314}",
    ".tile .rbild,.tile > span.rbild{display:block;width:76px;height:76px;margin:0 auto 8px;font-size:0}",
    ".rsvg{display:block;width:100%;height:100%}",
    ".tile.tv{min-height:0}",
    "#home .ht{border:3px solid #3b2314;box-shadow:0 5px 0 #3b2314;font-family:Fraunces,Georgia,serif;font-weight:900;font-variation-settings:'SOFT' 100;text-shadow:0 2px 0 rgba(0,0,0,.25)}",
    "#home .ht .ic.rbild{width:64px;height:64px;display:block;margin:0 auto 6px;filter:drop-shadow(0 2px 0 rgba(0,0,0,.25))}#home .ht.wide .ic.rbild{margin:0}",
    "#home .ht .ic.rbild svg{width:100%;height:100%}",
    ".c10{background:#5f7a34}.c11{background:#2f7f7a}.c8{background:#a16207}.c5{background:#b2462a}.c1{background:#9b2c22}.c2{background:#2b3a67}.c3{background:#6b3f73}.c6{background:#2f6f6a}.c7{background:#3f6b2c}.c9{background:#c0602a}.c12{background:#4a5a2a}",
    ".big{border:3px solid #3b2314;box-shadow:0 5px 0 #3b2314 !important;font-family:Fraunces,Georgia,serif;font-variation-settings:'SOFT' 100;font-weight:800}",
    ".big:active{transform:translateY(3px);box-shadow:0 2px 0 #3b2314 !important}",
    ".big.green{background:#5f7a34}.big.grey{background:#6b5a4a}",
    ".hint{background:#fff1cc;border-color:#e9a93b;color:#3b2314}",
    ".lexhit,.lextext,.kitxt,.gopt{border-color:#3b2314 !important;box-shadow:0 4px 0 #3b2314}",
    ".lexchips div{border-color:#5f7a34;color:#3f5a1f;font-family:Fraunces,Georgia,serif}.lexchips div.on{background:#5f7a34;color:#fff}",
    /* Fernsehen wie eine TV-Zeitschrift */
    "#tv{background:#fff8e8;border:3px solid #3b2314;border-radius:6px;box-shadow:6px 6px 0 #3b2314;padding:14px 14px 20px;margin:8px 4px 20px}",
    "#tv h1{font-size:40px;text-transform:none;text-align:center;margin:6px 0 14px;padding-bottom:18px}#tv h1::after{height:12px;left:-14px;right:-14px}",
    "#tvTiles{grid-template-columns:1fr;gap:0;border-top:3px solid #3b2314}",
    "#tvTiles .tile{display:grid;grid-template-columns:64px 1fr 112px;align-items:center;gap:12px;text-align:left;border:none;border-bottom:2px dashed #b48a5a;border-radius:0;box-shadow:none;background:transparent;padding:12px 4px;font-size:26px}",
    "#tvTiles .tile .rbild{width:64px;height:64px;margin:0;grid-row:1/3}",
    "#tvTiles .tile .tvnow,#tvTiles .tile small{grid-column:2;font-family:Figtree,sans-serif;font-weight:600;font-size:17px;color:#7a4a2a}",
    "#filmTiles .tile{background:#fff8e8}",
    "#tvTiles .tile .tvprev{margin:0;grid-column:3;grid-row:1/3;border:3px solid #3b2314;border-radius:8px;box-shadow:3px 3px 0 #3b2314}",
    "#hilfeBtn{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 14px);z-index:22;display:flex;align-items:center;gap:8px;background:#fff8e8;color:#b2462a;border:3px solid #3b2314;border-radius:99px;" +
      "box-shadow:0 5px 0 #3b2314,0 8px 18px rgba(0,0,0,.25);padding:6px 18px 6px 6px;font-family:Fraunces,Georgia,serif;font-weight:900;font-size:24px}",
    "#hilfeBtn .rbild{width:46px;height:46px}#hilfeBtn:active{transform:translate(-50%,3px)}",
    "body.fsan #hilfeBtn{display:none}"
  ].join("");
  if (RETRO) document.head.appendChild(st);
  var fnt = document.createElement("link"); fnt.rel = "stylesheet"; fnt.href = "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght,SOFT,WONK@9..144,700..900,0..100,0..1&display=swap"; if (RETRO) document.head.appendChild(fnt);

  /* Plakette: Strahlenkranz, heller Kreis, Rasterpunkte, Bodenschatten */
  var nr = 0;
  function hell(hex, f) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; r = Math.round(r + (255 - r) * f); g = Math.round(g + (255 - g) * f); b = Math.round(b + (255 - b) * f); return "rgb(" + r + "," + g + "," + b + ")"; }
  function bild(key) {
    var d = B[key]; if (!d) return ""; var id = "rb" + (++nr), bg = d[0], strahl = "";
    for (var i = 0; i < 16; i += 2) { var a1 = i * Math.PI / 8, a2 = (i + 1) * Math.PI / 8; strahl += "M50 54L" + (50 + Math.cos(a1) * 90).toFixed(1) + " " + (54 + Math.sin(a1) * 90).toFixed(1) + "L" + (50 + Math.cos(a2) * 90).toFixed(1) + " " + (54 + Math.sin(a2) * 90).toFixed(1) + "Z"; }
    return '<svg viewBox="0 0 100 100" class="rsvg" aria-hidden="true"><defs><clipPath id="' + id + 'c"><rect width="100" height="100" rx="22"/></clipPath>' +
      '<pattern id="' + id + 'p" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" fill="' + C.ink + '"/></pattern></defs>' +
      '<g clip-path="url(#' + id + 'c)"><rect width="100" height="100" fill="' + bg + '"/><path d="' + strahl + '" fill="#fff" opacity=".16"/><circle cx="50" cy="54" r="36" fill="' + hell(bg, .35) + '"/>' +
      '<rect width="100" height="100" fill="url(#' + id + 'p)" opacity=".09"/><ellipse cx="50" cy="88" rx="30" ry="4" fill="' + C.ink + '" opacity=".22"/>' + d[1] + "</g>" +
      '<rect x="1.5" y="1.5" width="97" height="97" rx="21" fill="none" stroke="' + C.ink + '" stroke-width="3"/></svg>';
  }
  window.retroBild = bild;

  /* Welches Bild zu welchem Emoji (Kacheln) */
  var EM = { "🎵": "musik", "🎶": "musik", "🎼": "piano", "🎻": "musik", "🎺": "radio", "🎹": "piano", "🎤": "mic", "⭐": "star", "🎆": "party", "🎉": "party", "🎄": "tree", "🌲": "tree", "🌳": "sun", "🍂": "leaf",
    "🌙": "moon", "❤": "heart", "😄": "smile", "😂": "mask", "😌": "moon", "😊": "smile", "🎭": "mask", "🎬": "klappe", "🎥": "film", "🎞": "film", "📺": "tv", "📖": "book", "📜": "scroll", "✒": "scroll", "⛪": "church", "🏛": "church",
    "⚓": "anchor", "📻": "radio", "📰": "news", "☀": "sun", "🏔": "mountain", "💃": "dance", "🩰": "dance", "🦢": "swan", "👼": "angel", "🎅": "gift", "🧚": "castle", "🤠": "cowboy", "🎩": "hat", "🕵": "search", "👥": "people",
    "🕯": "candle", "🔍": "search", "🎓": "cap", "🎨": "palette", "🎁": "gift", "🧩": "puzzle", "🧱": "blocks", "🔢": "grid9", "🐦": "bird", "🇬🇧": "flag", "🧮": "calc", "🃏": "cards", "🔤": "letters", "🗺": "map", "❓": "question",
    "💬": "chat", "🎲": "dice", "1⃣": "num1", "2⃣": "num2", "1": "num1", "2": "num2", "🏙": "city", "🔴": "connect", "⭕": "xo", "❌": "xo", "🔲": "slide", "🧠": "question", "🎧": "radio", "🌍": "globe", "➕": "calc", "✈": "plane", "📮": "post", "📞": "phone", "📷": "heart", "🗓": "party" };
  var HOME = { radio: "radio", anrufen: "phone", melden: "bell", geld: "piggy", post: "post", musik: "musik", tv: "tv", hoeren: "book", spiele: "dice", advent: "advent", lex: "globe", himmel: "plane", karte: "map", familie: "people", wetter: "sun", welt: "globe", zeit: "puzzle", heim: "party" };
  var SPIEL = { "Sudoku": "grid9", "Memory": "cards", "Vogelquiz": "bird", "Tetris": "blocks", "Englisch": "flag", "Musik-Quiz": "piano", "Sprichwörter": "chat", "Buchstabensalat": "letters", "Rechnen": "calc",
    "Schiebepuzzle": "slide", "Vier gewinnt": "connect", "Drei gewinnt": "xo", "Hauptstädte": "globe", "Kopfrechnen": "calc", "Wort raten": "question" };
  function emKey(t) { t = (t || "").replace(/[️‍]/g, "").trim(); return EM[t] || EM[t.replace(/⃣/g, "⃣")] || null; }

  /* Emojis aus Beschriftungen entfernen (Spielkarten aus reinen Emojis bleiben) */
  var EMORE = /(?:[☀-➿⬅-⭕⏩-⏺™ℹⓂ⭐〰〽©®]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|\uD83E[\uDC00-\uDFFF])[️‍⃣]*\s?/g;
  var BUCHST = /[A-Za-zÄÖÜäöüß0-9]/;
  var SEL = ".big, .hint, .msg, .gmsg, .gopt, .ghint, .menu, .lexhit, .tile, h1, h2, .gq, .kistat, .nowtitle, .cb, .kbaction, .toTile, .sbar, label, .sent, #sentHead, #sentMsg";
  function entemoji(root) {
    var els = []; if (root.matches && root.matches(SEL)) els.push(root); var l = root.querySelectorAll ? root.querySelectorAll(SEL) : []; for (var i = 0; i < l.length; i++) els.push(l[i]);
    els.forEach(function (el) {
      if (!BUCHST.test(el.textContent)) return;
      var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false), n;
      while ((n = w.nextNode())) { if (n.parentNode && /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName)) continue; if (n.parentNode && n.parentNode.closest && n.parentNode.closest(".rbild,svg,canvas")) continue;
        EMORE.lastIndex = 0; if (EMORE.test(n.nodeValue)) { var neu = n.nodeValue.replace(EMORE, ""); if (neu !== n.nodeValue) n.nodeValue = neu; } }
    });
  }
  function bilder(root) {
    root = root || document;
    var sp = root.querySelectorAll(".tile > span:first-child, .tile > .tic");
    for (var i = 0; i < sp.length; i++) { var s = sp[i]; if (s.classList.contains("rbild")) continue;
      var tile = s.parentNode, name = tile.textContent.replace(s.textContent, "").trim(), key = SPIEL[name] || emKey(s.getAttribute("data-em") || s.textContent);
      if (!key && s.className === "tic") key = null;
      if (key) { s.className = "rbild"; s.innerHTML = bild(key); } }
    var ht = root.querySelectorAll("#home .ht");
    for (var j = 0; j < ht.length; j++) { var h = ht[j], kk = HOME[h.getAttribute("data-a")] || HOME[h.getAttribute("data-act")], ic = h.querySelector(".ic");
      if (kk && ic && !ic.classList.contains("rbild")) { ic.className = "ic rbild"; ic.innerHTML = bild(kk); } }
    entemoji(root);
  }
  window.retroBilder = bilder;
  if (!RETRO) return;   // minimalistisches Design: Linien-Symbole und bisheriges Aussehen bleiben

  // iconize() der App ersetzt die Emojis vorher durch Linien-Symbole: Emoji merken, damit wir das passende Bild finden
  if (typeof iconize === "function") {
    var _ic = iconize; iconize = function (root) { var sp = (root || document).querySelectorAll(".tile > span:first-child"); for (var i = 0; i < sp.length; i++) if (!sp[i].getAttribute("data-em") && !sp[i].classList.contains("rbild")) sp[i].setAttribute("data-em", sp[i].textContent.trim()); _ic(root); bilder(root); };
  }
  // alles, was später dazukommt (Spiele, Listen, Meldungen), ebenfalls bereinigen
  var offen = [], geplant = false;
  new MutationObserver(function (ms) { ms.forEach(function (m) { var t = m.target.nodeType === 3 ? m.target.parentNode : m.target; if (t) offen.push(t); });
    if (!geplant) { geplant = true; requestAnimationFrame(function () { geplant = false; var l = offen; offen = []; var seen = [];
      l.forEach(function (t) { if (seen.indexOf(t) > -1 || !document.body.contains(t)) return; seen.push(t); var z = t.closest ? (t.closest(SEL) || t) : t; if (z.closest && z.closest("#kbs")) return; bilder(z); }); }); } })
    .observe(document.body, { childList: true, subtree: true, characterData: true });
  bilder(document);
})();
