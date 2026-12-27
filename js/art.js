// لوحة الصفحة الرئيسية: فلورنسا وقت الغروب من تحت عقد رخام
const ART = (() => {
  const cy = (x, y, h) => `<path d="M${x} ${y}q-${h*.13} -${h*.45} 0 -${h}q${h*.13} ${h*.55} 0 ${h}z" fill="url(#cyp)"/>`;
  const bal = Array.from({length: 13}, (_, i) => `<path d="M${92+i*52} 520h20c0-14-8-16-8-24 0-12 9-14 9-26s-6-14-6-20h-10c0 6-6 8-6 20s9 14 9 26c0 8-8 10-8 24z" fill="url(#mar)"/>`).join('');
  const win = (x, y, w, h) => `<path d="M${x} ${y+h}v-${h-w/2}a${w/2} ${w/2} 0 0 1 ${w} 0v${h-w/2}z" fill="#4a1226"/>`;
  return `<svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" role="img" aria-label="فلورنسا وقت الغروب من تحت عقد رخامي">
<defs>
<linearGradient id="sky" x2="0" y2="1"><stop offset="0" stop-color="#6d1733"/><stop offset=".45" stop-color="#c9505a"/><stop offset=".78" stop-color="#f3a878"/><stop offset="1" stop-color="#fbd9a5"/></linearGradient>
<linearGradient id="mar" x2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#d9c8cb"/></linearGradient>
<linearGradient id="dome" x2="1"><stop offset="0" stop-color="#d4643f"/><stop offset=".55" stop-color="#b3432f"/><stop offset="1" stop-color="#7c2229"/></linearGradient>
<linearGradient id="wall" x2="1"><stop offset="0" stop-color="#f7dcc4"/><stop offset="1" stop-color="#c98f86"/></linearGradient>
<linearGradient id="cyp" x2="1"><stop offset="0" stop-color="#3d4a33"/><stop offset="1" stop-color="#1f2a22"/></linearGradient>
<linearGradient id="riv" x2="0" y2="1"><stop offset="0" stop-color="#f7bd8c"/><stop offset="1" stop-color="#9c3a4e"/></linearGradient>
</defs>
<path fill="url(#sky)" d="M0 0h800v600H0z"/>
<circle cx="238" cy="262" r="46" fill="#fff0cf"/>
<path d="M0 330q110-60 230-26t220-22 350 28v120H0z" fill="#b9606c"/>
<path d="M0 362q150-40 300-14t500-10v90H0z" fill="#91404f"/>
<!-- الكاتدرائية -->
<path d="M352 400v-62h250v62z" fill="url(#wall)"/>
<path d="M352 338l30-20h190l30 20z" fill="#a83f33"/>
<path d="M418 322v-34h138v34z" fill="url(#wall)"/>
${[432,464,496,528].map(x=>`<circle cx="${x}" cy="305" r="7" fill="#4a1226"/>`).join('')}
<path d="M414 290c2-66 34-104 73-118 39 14 71 52 73 118z" fill="url(#dome)"/>
<path d="M452 290c0-60 14-100 35-118M522 290c0-60-14-100-35-118M487 172v118" stroke="#fbe6d3" stroke-width="3.5" fill="none"/>
<path d="M477 176v-22h20v22zM474 154l13-18 13 18z" fill="#fdeee0"/><circle cx="487" cy="132" r="4.5" fill="#e9bf6b"/>
<path d="M312 400V202h36v198z" fill="url(#wall)"/><path d="M308 202h44v-8h-44z" fill="#fdeee0"/>
${win(323,212,14,34)}${win(323,262,14,30)}${win(323,308,14,30)}
<path d="M312 254h36M312 300h36M312 346h36" stroke="#a65a58" stroke-width="2"/>
${[372,404,436,540,572].map(x=>win(x,352,12,28)).join('')}
<!-- بيوت على النهر -->
${[[120,352,64,'#e39a72'],[184,366,48,'#c86a5c'],[232,346,66,'#efb98c'],[606,356,58,'#d98268'],[664,342,62,'#f0c298'],[726,364,60,'#b9535a']].map(([x,y,w,c])=>`<path d="M${x} 432V${y}h${w}v${432-y}z" fill="${c}"/><path d="M${x-4} ${y}l${w/2+4}-14 ${w/2+4} 14z" fill="#8a2f33"/>`+[0,1].map(k=>`<path d="M${x+w*.22+k*w*.36} ${y+16}h9v14h-9zM${x+w*.22+k*w*.36} ${y+42}h9v14h-9z" fill="#5a1530"/>`).join('')).join('')}
<path d="M0 426h800v174H0z" fill="url(#riv)"/>
<path d="M150 446h150M260 462h210M430 448h170M560 466h110M200 478h120" stroke="#ffe3bd" stroke-width="3" stroke-linecap="round" opacity=".7"/>
<path d="M96 432h608v-10H96z" fill="#7d2b3a"/>
${cy(146,428,120)}${cy(176,428,86)}${cy(640,428,104)}${cy(668,428,132)}
<!-- العقد الرخام -->
<path d="M0 0h800v600h-88V300C712 128 574 38 400 38S88 128 88 300v300H0z" fill="url(#mar)"/>
<path d="M88 600V300C88 128 226 38 400 38s312 90 312 262v300" fill="none" stroke="#b98f98" stroke-width="3"/>
<path d="M70 600V300C70 114 218 20 400 20s330 94 330 280v300" fill="none" stroke="#c9a25a" stroke-width="2.5"/>
<path d="M376 14h48l-9 46h-30z" fill="#fff" stroke="#c9a25a" stroke-width="2"/>
<path d="M0 292h100v18H0zM700 292h100v18H700z" fill="#fff"/><path d="M0 310h94v6H0zM706 310h94v6h-94z" fill="#c4a5ab"/>
<path d="M22 316v284M44 316v284M66 316v284M734 316v284M756 316v284M778 316v284" stroke="#cbb3b8" stroke-width="4"/>
${bal}
<path d="M74 434h652v18H74z" fill="#fff"/><path d="M74 452h652v5H74z" fill="#bd9aa2"/>
<path d="M0 520h800v80H0z" fill="url(#mar)"/><path d="M0 520h800v6H0z" fill="#fff"/><path d="M0 526h800v4H0z" fill="#b99aa1"/>
</svg>`;
})();
