// All HTML/SVG rendering: icons, enemy art, cards, the map and screens.
// Everything is drawn with inline SVG — no external assets.

import { resolveDef } from './cards.js';
import { RELIC_BY_ID } from './relics.js';
import { NODE_META, MAP_FLOORS } from './map.js';

const ICON_PATHS = {
  sword: '<path d="M36 6 L42 6 L42 12 L20 34 L14 28 Z"/><path d="M12 30 L18 36 M10 40 L16 34"/>',
  swords: '<path d="M14 6 L20 6 L20 12 L34 30 L28 34 Z"/><path d="M34 6 L28 6 L28 12 L14 30 L20 34 Z"/>',
  shield: '<path d="M24 5 L40 11 V24 C40 35 33 41 24 44 C15 41 8 35 8 24 V11 Z"/><path d="M24 12 V37"/>',
  shieldflame: '<path d="M24 5 L40 11 V24 C40 35 33 41 24 44 C15 41 8 35 8 24 V11 Z"/><path d="M24 32 C18 27 20 20 24 15 C28 20 30 27 24 32 Z"/>',
  hammer: '<path d="M10 16 L28 8 L34 16 L22 24 Z"/><path d="M24 22 L38 38"/>',
  axe: '<path d="M14 42 L34 10"/><path d="M26 6 C36 8 40 16 38 26 C32 20 26 18 20 20 Z"/>',
  fangs: '<path d="M10 10 C12 24 16 34 20 40 C22 30 22 18 20 10 Z"/><path d="M38 10 C36 24 32 34 28 40 C26 30 26 18 28 10 Z"/>',
  flame: '<path d="M24 4 C30 14 38 18 38 29 C38 38 32 44 24 44 C16 44 10 38 10 29 C10 21 16 17 19 11 C21 16 23 18 25 19 C24 13 24 8 24 4 Z"/>',
  drop: '<path d="M24 5 C30 15 37 21 37 30 C37 38 31 43 24 43 C17 43 11 38 11 30 C11 21 18 15 24 5 Z"/>',
  crack: '<path d="M26 4 L18 18 L27 22 L16 36 L24 40 L18 45"/><path d="M18 18 L8 14 M27 22 L38 18 M16 36 L7 38"/>',
  arc: '<path d="M8 38 C8 18 22 8 42 8"/><path d="M34 5 L43 7 L40 16"/><path d="M14 42 C16 28 26 18 40 15"/>',
  wall: '<path d="M7 14 H41 M7 26 H41 M7 38 H41"/><path d="M16 14 V26 M32 14 V26 M24 26 V38 M10 38 V26 M38 38 V26"/>',
  wind: '<path d="M6 18 H30 C38 18 38 9 31 9"/><path d="M6 27 H38 C44 27 43 36 36 36"/><path d="M6 36 H22"/>',
  spark: '<path d="M26 4 L13 27 H23 L19 44 L36 20 H25 Z"/>',
  horn: '<path d="M8 30 C18 34 30 30 38 16 L42 20 C34 38 18 42 8 38 Z"/><path d="M38 16 L42 8"/>',
  hex: '<circle cx="24" cy="24" r="16"/><path d="M24 10 L35 31 H13 Z"/><circle cx="24" cy="24" r="3"/>',
  heart: '<path d="M24 42 C10 31 7 22 12 14 C16 8 23 10 24 16 C25 10 32 8 36 14 C41 22 38 31 24 42 Z"/>',
  skull: '<path d="M13 36 V24 C13 13 18 7 24 7 C30 7 35 13 35 24 V36 H29 V31 H19 V36 Z"/><circle cx="18" cy="23" r="3.4"/><circle cx="30" cy="23" r="3.4"/>',
  smoke: '<path d="M14 40 C8 34 12 27 17 27 C15 19 21 13 27 16 C30 9 40 11 40 19 C45 23 42 31 36 31 L20 31 C16 31 14 35 14 40 Z"/>',
  thorn: '<path d="M24 44 C24 30 24 16 24 6"/><path d="M24 32 C16 30 11 24 10 16 C18 18 23 23 24 32 Z"/><path d="M24 24 C32 22 37 16 38 8 C30 10 25 15 24 24 Z"/>',
  meteor: '<circle cx="31" cy="31" r="11"/><path d="M24 24 L8 8 M31 20 L18 5 M20 31 L5 20"/>',
  coin: '<circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="11"/><path d="M24 17 V31 M19 20 C21 18 27 18 28 21 C29 25 20 24 20 28 C20 31 27 31 29 29"/>',
  campfire: '<path d="M24 6 C28 13 33 16 33 23 C33 29 29 32 24 32 C19 32 15 29 15 23 C15 17 20 14 21 10 C23 13 24 14 25 15 C24 11 24 8 24 6 Z"/><path d="M10 40 L38 34 M10 34 L38 40"/>',
  question: '<path d="M17 16 C17 9 31 8 31 16 C31 22 24 22 24 28"/><circle cx="24" cy="37" r="2.4"/>',
  crown: '<path d="M8 36 L6 16 L17 25 L24 10 L31 25 L42 16 L40 36 Z"/><path d="M9 42 H39"/>',
};

export function icon(name, color = '#ffb347') {
  return `<svg viewBox="0 0 48 48" fill="none" stroke="${color}" stroke-width="3"
    stroke-linecap="round" stroke-linejoin="round">${ICON_PATHS[name] || ICON_PATHS.spark}</svg>`;
}

export function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

// --- enemy & player art (original silhouettes per shape) ---
export function fighterArt(shape, color) {
  const eye = '<circle cx="88" cy="74" r="5" fill="#ffe9a8"/><circle cx="112" cy="74" r="5" fill="#ffe9a8"/>';
  const bodies = {
    imp: `<path d="M62 38 C50 22 44 10 46 2 C58 12 66 22 70 34 Z" fill="${color}"/>
      <path d="M138 38 C150 22 156 10 154 2 C142 12 134 22 130 34 Z" fill="${color}"/>
      <ellipse cx="100" cy="112" rx="46" ry="58" fill="${color}"/>
      <circle cx="100" cy="66" r="34" fill="${color}"/>${eye}
      <path d="M84 92 L92 104 L100 92 L108 104 L116 92" stroke="#2a0f08" stroke-width="4" fill="none"/>
      <path d="M58 118 L26 150 M142 118 L174 150" stroke="${color}" stroke-width="13" stroke-linecap="round"/>
      <path d="M146 150 C168 146 178 132 176 116" stroke="${color}" stroke-width="7" fill="none"/>`,
    hound: `<ellipse cx="96" cy="118" rx="62" ry="34" fill="${color}"/>
      <circle cx="156" cy="88" r="27" fill="${color}"/>
      <path d="M140 66 L132 38 L154 56 Z M168 64 L176 38 L182 66 Z" fill="${color}"/>
      <circle cx="164" cy="84" r="4.5" fill="#ffe9a8"/>
      <path d="M172 100 L186 106 L170 112" fill="#fff3da"/>
      <path d="M56 140 L50 176 M84 146 L82 178 M124 146 L128 178 M148 138 L158 172" stroke="${color}" stroke-width="11" stroke-linecap="round"/>
      <path d="M36 104 C16 96 10 78 16 62" stroke="${color}" stroke-width="9" fill="none" stroke-linecap="round"/>
      <path d="M70 92 C84 80 108 80 124 92" stroke="#ffb347" stroke-width="5" fill="none"/>`,
    sentry: `<path d="M64 178 L72 70 L128 70 L136 178 Z" fill="${color}"/>
      <path d="M66 72 C66 34 82 16 100 16 C118 16 134 34 134 72 Z" fill="#5d6a84"/>
      <rect x="78" y="50" width="44" height="9" rx="4" fill="#14101c"/>
      <circle cx="90" cy="54" r="3.4" fill="#8ef2ff"/><circle cx="110" cy="54" r="3.4" fill="#8ef2ff"/>
      <path d="M100 16 L100 2" stroke="#ffb347" stroke-width="5"/>
      <path d="M40 96 L66 88 L66 150 C56 142 46 128 40 112 Z" fill="#93a5c4"/>
      <path d="M140 92 L172 140" stroke="#c9d4e8" stroke-width="7" stroke-linecap="round"/>
      <circle cx="100" cy="112" r="13" fill="#ffb347"/>`,
    acolyte: `<path d="M100 34 L146 178 L54 178 Z" fill="${color}"/>
      <circle cx="100" cy="58" r="27" fill="#3a2b57"/>${eye.replaceAll('74', '58')}
      <path d="M74 44 C84 22 116 22 126 44" stroke="${color}" stroke-width="10" fill="none"/>
      <path d="M152 178 L152 44" stroke="#8a6a42" stroke-width="7"/>
      <circle cx="152" cy="34" r="13" fill="#b388ff"/>
      <path d="M78 128 H122" stroke="#d9c8ff" stroke-width="5"/>`,
    witch: `<path d="M100 52 L148 178 L52 178 Z" fill="${color}"/>
      <path d="M52 62 L148 62 L104 6 Z" fill="#2f5d3a"/>
      <ellipse cx="100" cy="64" rx="56" ry="10" fill="#2f5d3a"/>
      <circle cx="100" cy="86" r="24" fill="#cfe8c9"/>
      <circle cx="91" cy="84" r="4" fill="#17301d"/><circle cx="109" cy="84" r="4" fill="#17301d"/>
      <circle cx="152" cy="118" r="17" fill="#9fe870" opacity=".85"/>
      <path d="M128 128 L146 120" stroke="${color}" stroke-width="11" stroke-linecap="round"/>`,
    sprite: `<path d="M78 84 C40 60 22 34 26 12 C52 26 74 48 84 72 Z" fill="#bfe8c9" opacity=".8"/>
      <path d="M122 84 C160 60 178 34 174 12 C148 26 126 48 116 72 Z" fill="#bfe8c9" opacity=".8"/>
      <ellipse cx="100" cy="122" rx="30" ry="46" fill="${color}"/>
      <circle cx="100" cy="66" r="25" fill="#d8f2c4"/>
      <circle cx="91" cy="64" r="4" fill="#17301d"/><circle cx="109" cy="64" r="4" fill="#17301d"/>
      <path d="M100 40 L92 18 L108 18 Z M72 104 L48 92 L66 122 Z M128 104 L152 92 L134 122 Z" fill="#2c7a47"/>`,
    brute: `<ellipse cx="100" cy="116" rx="60" ry="62" fill="${color}"/>
      <circle cx="100" cy="56" r="32" fill="${color}"/>
      <path d="M72 76 H128 L120 94 H80 Z" fill="#6e3c1a"/>
      <path d="M84 78 L90 90 L97 78 M104 78 L111 90 L118 78" fill="#fff3da"/>
      <circle cx="86" cy="52" r="5" fill="#ffd166"/><circle cx="114" cy="52" r="5" fill="#ffd166"/>
      <path d="M44 104 L16 158 M156 104 L184 158" stroke="${color}" stroke-width="20" stroke-linecap="round"/>
      <path d="M64 34 L52 12 M136 34 L148 12" stroke="#d8c8a8" stroke-width="8" stroke-linecap="round"/>`,
    doctor: `<path d="M100 60 L140 178 L60 178 Z" fill="${color}"/>
      <circle cx="100" cy="52" r="26" fill="#d8e4e2"/>
      <path d="M100 56 L146 74 L100 82 Z" fill="#2e4a50"/>
      <circle cx="90" cy="48" r="6" fill="#14101c"/><circle cx="90" cy="48" r="2.6" fill="#8ef2ff"/>
      <rect x="72" y="8" width="56" height="12" rx="5" fill="#22373c"/>
      <rect x="82" y="-2" width="36" height="14" rx="4" fill="#22373c"/>
      <path d="M64 112 L34 146 M136 112 L164 140" stroke="${color}" stroke-width="12" stroke-linecap="round"/>
      <circle cx="168" cy="142" r="10" fill="#9fe870"/>`,
    golem: `<path d="M52 178 L44 92 L74 58 L126 58 L156 92 L148 178 Z" fill="${color}"/>
      <path d="M66 58 L76 22 L124 22 L134 58 Z" fill="#5d566e"/>
      <circle cx="88" cy="42" r="5" fill="#ff8c42"/><circle cx="112" cy="42" r="5" fill="#ff8c42"/>
      <path d="M44 96 L12 152 M156 96 L188 152" stroke="${color}" stroke-width="24" stroke-linecap="round"/>
      <path d="M100 84 L122 112 L100 146 L78 112 Z" fill="#ff8c42"/>
      <path d="M60 128 L84 140 M140 128 L118 142" stroke="#2c2838" stroke-width="5"/>`,
    knight: `<path d="M64 178 L70 84 L130 84 L136 178 Z" fill="#5d6f8c"/>
      <path d="M70 84 C70 40 84 22 100 22 C116 22 130 40 130 84 Z" fill="#93a5c4"/>
      <path d="M76 120 H124 M80 148 H120" stroke="#3d4c66" stroke-width="6"/>
      <path d="M100 22 C100 6 116 0 130 4 C118 12 112 20 110 28 Z" fill="#e5484d"/>
      <rect x="80" y="54" width="40" height="8" rx="4" fill="#1c1008"/>
      <circle cx="90" cy="58" r="3.2" fill="#ffb347"/><circle cx="110" cy="58" r="3.2" fill="#ffb347"/>
      <path d="M38 92 L66 84 L66 154 C54 146 44 128 38 110 Z" fill="#b06a34"/>
      <path d="M138 88 L176 34" stroke="#e8ecf4" stroke-width="7" stroke-linecap="round"/>
      <path d="M164 46 L182 30" stroke="#ffb347" stroke-width="5"/>
      <circle cx="100" cy="118" r="12" fill="#ff8c42"/>`,
    sovereign: `<path d="M100 46 L158 186 L42 186 Z" fill="${color}"/>
      <path d="M42 186 L24 84 L66 60 L58 186 Z M158 186 L176 84 L134 60 L142 186 Z" fill="#6e1f38"/>
      <circle cx="100" cy="62" r="29" fill="#2a1420"/>
      <circle cx="88" cy="60" r="5" fill="#ffcf5c"/><circle cx="112" cy="60" r="5" fill="#ffcf5c"/>
      <path d="M70 40 L64 12 L86 28 L100 4 L114 28 L136 12 L130 40 Z" fill="#ffd166"/>
      <path d="M158 186 L158 66" stroke="#8a6a42" stroke-width="7"/>
      <circle cx="158" cy="52" r="15" fill="#ff8c42"/>
      <path d="M78 118 H122 M84 140 H116" stroke="#ffd166" stroke-width="5"/>`,
    player: `<path d="M100 40 L142 178 L58 178 Z" fill="#37506e"/>
      <path d="M70 62 C74 30 126 30 130 62 L118 78 L82 78 Z" fill="#24384f"/>
      <circle cx="100" cy="66" r="20" fill="#e8c39a"/>
      <circle cx="92" cy="64" r="3.4" fill="#241426"/><circle cx="108" cy="64" r="3.4" fill="#241426"/>
      <path d="M132 104 L172 52" stroke="#e8ecf4" stroke-width="7" stroke-linecap="round"/>
      <path d="M158 66 L176 52" stroke="#ffb347" stroke-width="5"/>
      <circle cx="52" cy="118" r="13" fill="#ff8c42"/>
      <path d="M72 118 L58 114 M128 108 L140 100" stroke="#37506e" stroke-width="12" stroke-linecap="round"/>
      <path d="M76 140 H124" stroke="#ffb347" stroke-width="5"/>`,
  };
  const h = shape === 'sovereign' ? 190 : 182;
  return `<svg viewBox="0 0 200 ${h}" width="${shape === 'sovereign' ? 235 : 175}" height="${shape === 'sovereign' ? 225 : 180}">${bodies[shape] || bodies.imp}</svg>`;
}

export function statusBadges(status, block) {
  const defs = [
    ['block', block, 'Block', '#9fd8ff'], ['strength', status.strength, 'STR', '#ffd166'],
    ['weak', status.weak, 'Weak', '#c9a8ff'], ['vulnerable', status.vulnerable, 'Vuln', '#ff9d9d'],
    ['poison', status.poison, 'Poison', '#9fe870'], ['burn', status.burn, 'Burn', '#ffb347'],
    ['thorns', status.thorns, 'Thorns', '#7be495'],
  ];
  return defs.filter(([, v]) => v > 0)
    .map(([, v, label, color]) => `<span class="badge" style="color:${color}">${label} ${v}</span>`)
    .join('');
}

export function intentLabel(enemy) {
  const move = enemy.intent;
  if (!move) return '';
  if (move.kind === 'attack') {
    const dmg = Math.max(0, move.dmg + enemy.status.strength);
    const shown = enemy.status.weak > 0 ? Math.floor(dmg * 0.75) : dmg;
    return { text: `Attack ${shown}${move.hits > 1 ? ` ×${move.hits}` : ''}`, cls: '' };
  }
  if (move.kind === 'defend') return { text: `Defend +${move.block}`, cls: 'safe' };
  if (move.kind === 'buff') return { text: `${move.label || 'Buff'} +${move.strength} STR`, cls: 'buff' };
  const parts = Object.entries(move.status).map(([k, v]) => `${k} ${v}`).join(', ');
  return { text: `${move.label || 'Hex'}: ${parts}`, cls: 'buff' };
}

export function cardHtml(entry, opts = {}) {
  const def = resolveDef(entry);
  const cls = ['card', def.rarity, opts.big ? 'big' : '', opts.mini ? 'mini' : '',
    opts.selected ? 'selected' : '', opts.unplayable ? 'unplayable' : ''].join(' ');
  const rot = opts.rotation ? `transform: rotate(${opts.rotation}deg) translateY(${Math.abs(opts.rotation) * 1.1}px);` : '';
  return `<div class="${cls}" style="${rot}" ${opts.attrs || ''} title="${escapeHtml(def.name)}">
    <div class="cost">${def.cost}</div>
    <div class="cname">${escapeHtml(def.name)}</div>
    <div class="cart">${icon(def.icon, def.type === 'attack' ? '#ff9d6b' : def.type === 'power' ? '#d9b8ff' : '#8ef2d8')}</div>
    <div class="ctype">${def.type} · ${def.rarity}</div>
    <div class="ctext">${def.text}</div>
    ${opts.key ? `<div class="key">[${opts.key}]</div>` : ''}
  </div>`;
}

export function relicHtml(relicId, opts = {}) {
  const relic = RELIC_BY_ID[relicId];
  if (opts.card) {
    return `<div class="reliccard" ${opts.attrs || ''}>${icon(relic.icon, '#ffd166')}
      <h3>${relic.name}</h3><p>${relic.text}</p></div>`;
  }
  return `<span class="relic" title="${escapeHtml(relic.name)} — ${escapeHtml(relic.text)}">${icon(relic.icon, '#ffd166')}</span>`;
}

export function topBarHtml(run, extra = '') {
  const hpPct = Math.max(0, (run.hp / run.maxHp) * 100);
  return `<div class="topbar">
    <span class="brand">Emberdeck</span>
    <span class="stat"><span class="hpbar"><div style="width:${hpPct}%"></div>
      <span>${Math.max(0, run.hp)} / ${run.maxHp} HP</span></span></span>
    <span class="stat" style="color:var(--gold)">${icon('coin', '#ffd166').replace('<svg', '<svg width="22" height="22"')} <b>${run.gold}</b> gold</span>
    <span class="stat">Floor <b>${run.floor}</b> / ${MAP_FLOORS + 1}</span>
    <button class="chipbtn" data-action="deck">Deck (${run.deck.length})</button>
    <button class="chipbtn" data-action="mute" title="Toggle sound (M)">${extra.muted ? 'Sound: off' : 'Sound: on'}</button>
    <span class="relics">${run.relics.map((id) => relicHtml(id)).join('') || '<span style="color:var(--dim)">no relics yet</span>'}</span>
  </div>`;
}

const NODE_COLORS = {
  battle: '#c9506b', elite: '#e5484d', rest: '#4ecdc4',
  shop: '#ffd166', event: '#b388ff', boss: '#ff8c42',
};

export function mapHtml(map, currentId, reachableIds) {
  const W = 920; const H = 648;
  const x = (col) => 110 + col * 140;
  const y = (floor) => H - 36 - (floor - 1) * ((H - 118) / MAP_FLOORS);
  const all = [...map.rows.flat(), map.boss];
  let edges = '';
  for (const node of all) {
    for (const nextId of node.next) {
      const target = map.byId[nextId];
      const walked = node.visited && (target.visited || target.id === currentId);
      const open = node.id === currentId && reachableIds.includes(nextId);
      edges += `<line x1="${x(node.col)}" y1="${y(node.floor)}" x2="${x(target.col)}" y2="${y(target.floor)}"
        stroke="${walked ? '#ffb347' : open ? '#ffe3b3' : 'rgba(200,180,220,.28)'}"
        stroke-width="${walked || open ? 4 : 2}" ${open ? 'stroke-dasharray="7 5"' : ''}/>`;
    }
  }
  if (!currentId) {
    edges += map.rows[0].map((n) => `<line x1="${x(n.col)}" y1="${H - 6}" x2="${x(n.col)}" y2="${y(1)}"
      stroke="#ffe3b3" stroke-width="3" stroke-dasharray="7 5"/>`).join('');
  }
  const nodes = all.map((node) => {
    const reachable = reachableIds.includes(node.id);
    const isCurrent = node.id === currentId;
    const r = node.type === 'boss' ? 25 : 18;
    const fill = node.visited ? '#5a3d1e' : '#241631';
    const stroke = isCurrent ? '#ffffff' : reachable ? '#ffe3b3' : NODE_COLORS[node.type];
    return `<g class="node ${reachable ? 'reachable' : ''}" ${reachable ? `data-action="node" data-id="${node.id}"` : ''}
        transform="translate(${x(node.col)},${y(node.floor)})">
      ${reachable ? `<circle class="halo" r="${r + 9}" fill="none" stroke="#ffb347" stroke-width="3"/>` : ''}
      <circle class="core" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${isCurrent ? 4 : 2.5}"/>
      <g transform="translate(${-r * 0.62},${-r * 0.62}) scale(${r * 1.24 / 48})"
         fill="none" stroke="${node.visited ? '#ffb347' : NODE_COLORS[node.type]}"
         stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
        ${ICON_PATHS[NODE_META[node.type].glyph]}
      </g>
      ${isCurrent ? `<text x="${r + 8}" y="5" fill="#fff" font-size="14" font-weight="bold">YOU</text>` : ''}
      <title>${NODE_META[node.type].label} — floor ${node.floor}</title>
    </g>`;
  }).join('');
  const floorLabels = Array.from({ length: MAP_FLOORS + 1 }, (_, i) => i + 1)
    .map((f) => `<text x="34" y="${y(f) + 5}" fill="rgba(230,210,240,.5)" font-size="14" font-family="Verdana">${f}</text>`)
    .join('');
  return `<svg class="mapsvg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">
    ${floorLabels}${edges}${nodes}</svg>`;
}

export function mapLegendHtml() {
  return Object.entries(NODE_META).map(([type, meta]) => `
    <div><span style="width:30px;height:30px;display:inline-grid;place-items:center;border:2px solid ${NODE_COLORS[type]};
      border-radius:50%;background:#241631">${icon(meta.glyph, NODE_COLORS[type]).replace('<svg', '<svg width="19" height="19"')}</span>
      ${meta.label}</div>`).join('');
}
