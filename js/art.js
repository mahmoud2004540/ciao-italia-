// لوحة الرئيسية: ساحل أمالفي من فوق. نهار في الوضع الفاتح وليل في الغامق
const ART = (() => {
  const ld = (a, b) => `style="stop-color:light-dark(${a},${b})"`;
  const wall = ['#ffe9c9', '#f7a27a', '#ffd257', '#ffffff', '#f4877d', '#ffc79a', '#fbe08e', '#f9b5a4'];
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const arch = (x, y, w, h) => `M${x} ${y + h}v-${h - w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0v${h - w / 2}z`;
  // البيت: حيطة، جنب مضلل، شبابيك مقوّسة، وسطح
  const house = (x, y, w, h, c) => {
    const n = w > 92 ? 3 : 2, g = w * .82 / n, a = [], lit = [];
    for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) (rnd() > .45 ? lit : a).push(arch(x + g * i + g * .3, y + 18 + r * 44, 13, 25));
    return `<path d="M${x} ${y}h${w}v${h}H${x}z" fill="${c}"/><path d="M${x + w * .84} ${y}h${w * .16}v${h}h-${w * .16}z" fill="#8c3b52" opacity=".28"/>
<path d="M${x - 3} ${y - 7}h${w + 6}v8H${x - 3}z" fill="#fff"/><path d="${a.join('')}" class="wd"/><path d="${lit.join('')}" class="wl"/><path d="M${x + 6} ${y + 91}h${w * .74}v4H${x + 6}z" fill="#fff" opacity=".85"/>`;
  };
  const tree = (x, y, r) => `<path d="M${x - r} ${y}c-${r * .3}-${r} ${r * .5}-${r * 1.5} ${r}-${r * 1.4}s${r * 1.3} ${r * .4} ${r} ${r * 1.4}z" fill="#2f7d4f"/><path d="M${x + r * .2} ${y}c${r * .5}-${r * .4} ${r * .4}-${r} 0-${r * 1.35} ${r * .7} 0 ${r * 1.1} ${r * .6} ${r * .8} ${r * 1.35}z" fill="#1d5a3d"/>`;
  let town = '';
  for (let r = 0; r < 7; r++) {
    const y = 262 + r * 92, end = r > 5 ? 560 : 200 + r * 88;
    for (let x = -30 - rnd() * 40; x < end;) {
      const w = 74 + rnd() * 40;
      town += rnd() < .16 ? tree(x + 38, y + 100, 34) : house(x, y + rnd() * 26 - 13, w, 150, wall[(rnd() * 8) | 0]);
      x += w + 3;
    }
    town += tree(end + 16, y + 118, 30);
  }
  const scales = Array.from({ length: 5 }, (_, r) => Array.from({ length: 9 }, (_, i) => `<path d="M${322 + i * 20 + (r % 2) * 10} ${430 + r * 19}a10 12 0 0 0 20 0z" fill="${['#ffd83d', '#1d9a8a', '#1b61c0'][(i + r) % 3]}"/>`).join('')).join('');
  const boat = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M8 26q-106 10-190 44 90-14 190-32z" fill="#fff" opacity=".35"/><path d="M0 12h118q-10 26-30 28H20Q4 36 0 12z" fill="#fff"/><path d="M8 28h100q-8 11-20 12H20q-8-3-12-12z" fill="#e8543a"/><path d="M34-6h40l12 18H28z" fill="#cfe6f5"/><path d="M-6 44h120q-50 12-120 0z" fill="#06326f" opacity=".35"/></g>`;
  const umb = (x, y, c) => `<ellipse cx="${x + 8}" cy="${y + 24}" rx="26" ry="6" fill="#a8763d" opacity=".4"/><path d="M${x} ${y}v24" stroke="#fff" stroke-width="3"/><path d="M${x - 25} ${y + 3}a25 22 0 0 1 50 0z" fill="${c}"/><path d="M${x - 8} ${y + 3}q0-20 8-22 8 2 8 22z" fill="#fff"/>`;
  const leaf = (x, y, a, s = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M0 0c26-34 78-38 118-4C82 28 28 30 0 0z" fill="#3f9a4c"/><path d="M0 0c40 6 80 4 118-4C82 28 28 30 0 0z" fill="#23703c"/></g>`;
  const lemon = (x, y, a, s = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M0-62c14 0 16 10 28 18 22 14 28 60 4 84-12 10-20 12-26 24-4 6-12 6-16 0-6-12-14-14-24-24-24-26-18-70 6-84C-16-52-14-62 0-62z" fill="url(#lem)"/><path d="M-22-24c-10 12-12 28-8 42" stroke="#fffbd6" stroke-width="7" stroke-linecap="round" fill="none"/></g>`;
  return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMinYMin slice" role="img" aria-label="بيوت ملونة على ساحل أمالفي وبحر أزرق وفرع ليمون">
<defs>
<linearGradient id="sky" x2="0" y2="1"><stop offset="0" ${ld('#6cc4ee', '#07142f')}/><stop offset="1" ${ld('#fdf0c8', '#2b4c86')}/></linearGradient>
<linearGradient id="sea" x2="0" y2="1"><stop offset="0" ${ld('#1f86cc', '#17498a')}/><stop offset=".3" ${ld('#1262b3', '#0d3468')}/><stop offset="1" ${ld('#0d4a9c', '#08203f')}/></linearGradient>
<linearGradient id="lem" x2="1" y2="1"><stop offset="0" stop-color="#ffe95a"/><stop offset="1" stop-color="#f3ab0c"/></linearGradient>
<clipPath id="dm"><path d="M322 536c0-70 34-112 80-112s80 42 80 112z"/></clipPath></defs>
<path fill="url(#sky)" d="M0 0h1600v220H0z"/><circle cx="1010" cy="84" r="38" style="fill:light-dark(#fff7cf,#f4f1de)"/>
<path d="M820 206q90-76 176-44 60-62 150-20 130-10 210 64z" style="fill:light-dark(#7fb6dc,#27457a)"/><path d="M1180 206q120-58 230-30 90-26 190 0v30z" style="fill:light-dark(#5f9fd0,#1d3866)"/>
<path fill="url(#sea)" d="M0 200h1600v700H0z"/>
<path d="M900 222h210M960 238h150M1220 230h170M1290 270h120M840 440h70M860 610h90M1010 862h130M1240 850h190" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".28"/>
<path d="M0 70q110-54 190 30 96 40 120 150 120 90 190 220 90 80 150 210 90 90 130 220H0z" style="fill:light-dark(#5b9a63,#1b4a47)"/><path d="M190 100q96 40 120 150 120 90 190 220 90 80 150 210 90 90 130 220h-70Q560 640 400 440 260 300 190 100z" style="fill:light-dark(#2f7450,#123634)"/>
${town}
<path d="M306 700V536h192v164z" fill="#fff"/><path d="M470 536h28v164h-28z" fill="#8c3b52" opacity=".25"/><path d="M322 536c0-70 34-112 80-112s80 42 80 112z" fill="#e9f3f2"/><g clip-path="url(#dm)">${scales}<path d="M440 424h60v120h-40q10-70-20-120z" fill="#06326f" opacity=".3"/></g><path d="M392 426v-26h20v26zM400 400v-22h4v22zM394 386h16v4h-16z" fill="#fff"/><path d="M314 532h176v8H314z" fill="#ffd83d"/><path d="${arch(382, 590, 40, 84)}" class="wl"/>
<path d="M0 838q300-44 640-14 130 14 236 76H0z" fill="#f6dca4"/><path d="M640 824q130 14 236 76h36q-120-78-272-76z" fill="#fff" opacity=".75"/>
${[60, 150, 240, 330, 420, 510, 600, 690].map((x, i) => umb(x, 846 + i % 2 * 18, i % 2 ? '#e8543a' : '#ffd83d')).join('')}
${boat(800, 330, .6)}${boat(700, 500, .8)}${boat(890, 760, 1)}
<path d="M500-20q90 80 230 74" stroke="#6b4a2a" stroke-width="12" fill="none" stroke-linecap="round"/>
${leaf(560, 30, 100, 1.05)}${leaf(640, 50, 20, 1.1)}${leaf(690, 56, 72, 1)}${leaf(520, 0, 150, 1)}${leaf(720, 50, -24, .9)}
${lemon(604, 136, 8, 1.05)}${lemon(700, 170, -10, 1.2)}${leaf(650, 60, 110, .8)}
</svg>`;
})();
