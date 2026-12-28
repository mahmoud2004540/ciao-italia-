// لوحة الرئيسية: كاتدرائية فلورنسا بخطوط دهبي على أسود، وانعكاسها في النهر
const ART = (() => {
  const arch = (x, y, w, h) => `M${x} ${y + h}v-${h - w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0v${h - w / 2}`;
  const row = (n, x, step, y, w, h) => Array.from({ length: n }, (_, i) => arch(x + i * step, y, w, h)).join('');
  const box = (x, y, w, h) => `<path class="f" d="M${x} ${y}h${w}v${h}H${x}z"/>`;
  const cyp = (x, h) => `<path class="f" d="M${x} 560q-${h * .13}-${h * .45} 0-${h}q${h * .13} ${h * .55} 0 ${h}z"/><path class="t" d="M${x} 560V${560 - h * .8}"/>`;
  const home = (x, w, h) => box(x, 560 - h, w, h) + `<path class="f" d="M${x - 5} ${560 - h}l${w / 2 + 5}-16 ${w / 2 + 5} 16z"/><path class="t" d="${row(2, x + w * .2, w * .36, 574 - h, 10, 20)}"/><path class="lit" d="${arch(x + w * .56, 606 - h, 10, 20)}z"/>`;
  // القبة: ضلوع بتتجمع عند الفانوس
  const ribs = [-118, -82, -42, 0, 42, 82, 118].map(d => `M${470 + d} 330C${470 + d * 1.02} 236 ${470 + d * .62} 178 ${470 + d * .16} 146`).join('');
  const rings = [[300, 124], [262, 114], [224, 95], [188, 68]].map(([y, r]) => `M${470 - r} ${y}q${r} 20 ${r * 2} 0`).join('');
  const tower = [0, 1, 2, 3].map(i => box(232, 236 + i * 81, 62, 81) + `<path class="t" d="M226 ${236 + i * 81}h74M238 ${246 + i * 81}h50v61h-50z"/><path class="${i % 2 ? 't' : 'lit'}" d="${arch(243, 254 + i * 81, 16, 44)}z"/><path class="${i % 2 ? 'lit' : 't'}" d="${arch(267, 254 + i * 81, 16, 44)}z"/>`).join('');
  const city = `
${home(20, 56, 92)}${home(82, 66, 124)}${home(154, 58, 84)}${home(690, 62, 104)}${home(758, 70, 136)}${home(834, 58, 88)}
${tower}<path class="f" d="M224 236l39-24 39 24z"/><path d="M263 212v-22M257 198h12"/>
${box(330, 440, 296, 120)}<path class="f" d="M318 440l46-34h228l46 34z"/><path class="t" d="M330 456h296M330 540h296M364 406l-20 34M592 406l20 34"/>
${box(352, 330, 236, 76)}<path class="t" d="M344 330h252M344 340h252M352 394h236"/>${[382, 426, 470, 514, 558].map(x => `<circle class="lit" cx="${x}" cy="367" r="12"/><circle class="t" cx="${x}" cy="367" r="17"/>`).join('')}
<path class="f" d="M344 330C344 220 400 164 452 146h36C540 164 596 220 596 330z"/><path d="${ribs}"/><path class="t" d="${rings}"/>
<path class="f" d="M452 146v-34h36v34zM446 112l24-34 24 34z"/><path class="t" d="${row(2, 457, 14, 119, 9, 22)}"/><circle class="lit" cx="470" cy="70" r="7"/><path d="M470 62V38M462 46h16"/>
<path class="t" d="${row(6, 342, 48, 466, 30, 70)}"/><path class="lit" d="${arch(396, 478, 18, 58)}zM${arch(540, 478, 18, 58).slice(1)}z"/><path class="f" d="${arch(446, 470, 48, 90)}"/><path class="lit" d="${arch(455, 484, 30, 76)}z"/>
${cyp(196, 128)}${cyp(648, 150)}${cyp(674, 104)}${cyp(318, 84)}`;
  const stars = [[70, 90], [150, 180], [120, 300], [360, 60], [610, 120], [680, 60], [720, 250], [850, 170], [820, 330], [40, 380], [560, 40], [190, 60]].map(([x, y], i) => `<path d="M${x} ${y - 5 - i % 3 * 2}v${10 + i % 3 * 4}M${x - 5 - i % 3 * 2} ${y}h${10 + i % 3 * 4}"/>`).join('');
  return `<svg viewBox="0 0 900 760" preserveAspectRatio="xMidYMax slice" role="img" aria-label="كاتدرائية فلورنسا بالليل مرسومة بخطوط دهبي">
<defs><linearGradient id="gd" gradientUnits="userSpaceOnUse" x1="0" y1="40" x2="900" y2="600"><stop offset="0" stop-color="#f7e2ac"/><stop offset=".5" stop-color="#d3a659"/><stop offset="1" stop-color="#a87a35"/></linearGradient>
<radialGradient id="gl" gradientUnits="userSpaceOnUse" cx="470" cy="420" r="460"><stop offset="0" stop-color="#5a3f17" stop-opacity=".62"/><stop offset="1" stop-color="#0f0d0b" stop-opacity="0"/></radialGradient>
<linearGradient id="fd" x2="0" y2="1"><stop offset="0" stop-color="#0f0d0b" stop-opacity=".5"/><stop offset="1" stop-color="#0f0d0b"/></linearGradient>
<g id="city" fill="none" stroke="url(#gd)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${city}</g></defs>
<path fill="#0f0d0b" d="M0 0h900v760H0z"/><path fill="url(#gl)" d="M0 0h900v760H0z"/>
<g stroke="#d3a659" stroke-width="1.4" stroke-linecap="round" opacity=".75">${stars}</g>
<path d="M742 78a40 40 0 1 0 40 58 34 34 0 1 1-40-58z" fill="url(#gd)"/>
<use href="#city"/><use href="#city" transform="matrix(1 0 0 -.5 0 846)"/>
<path fill="url(#fd)" d="M0 566h900v194H0z"/><path d="M0 563h900" stroke="url(#gd)" stroke-width="3"/>
<path d="M120 590h180M380 604h190M640 588h150M220 626h120M470 640h170M90 660h110M700 640h120" stroke="#d3a659" stroke-width="2" stroke-linecap="round" opacity=".45"/>
</svg>`;
})();
