// KOMET KITCHEN rendering: bright pastel space, chunky readable cards,
// hungry planet customers with big intent badges. Canvas 1280x800.
import { TAGS, RELICS } from './data.js';
import { cardById, intentText, reachable } from './engine.js';

export const W = 1280, H = 800;
export let hits = []; // {x,y,w,h,action,data} rebuilt every frame
const FONT = '"Baloo 2","Comic Sans MS",system-ui,sans-serif';

function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
function text(g, s, x, y, size, color = '#2b2350', align = 'center', weight = 800) {
  g.font = `${weight} ${size}px ${FONT}`; g.fillStyle = color;
  g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y);
}
function wrap(g, s, x, y, maxW, size, color, lh = 1.18) {
  g.font = `600 ${size}px ${FONT}`; g.fillStyle = color;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const words = s.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (g.measureText(line + ' ' + w).width > maxW && line) {
      g.fillText(line, x, yy); yy += size * lh; line = w;
    } else line = line ? line + ' ' + w : w;
  }
  if (line) g.fillText(line, x, yy);
  return yy;
}

let starsBg = null;
function bg(g, t) {
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#2a1a5e'); grad.addColorStop(0.55, '#5b2a86'); grad.addColorStop(1, '#b23a8f');
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  if (!starsBg) {
    starsBg = Array.from({ length: 170 }, (_, i) => ({
      x: (i * 733 % 1280), y: (i * 389 % 800), r: 1 + (i % 3), p: i * 0.7,
    }));
  }
  starsBg.forEach((s) => {
    g.globalAlpha = 0.45 + 0.4 * Math.sin(t * 1.6 + s.p);
    g.fillStyle = '#fff7d6'; g.beginPath(); g.arc(s.x, s.y, s.r, 0, 7); g.fill();
  });
  g.globalAlpha = 1;
  // big soft planet low right + comet streak
  g.fillStyle = '#ff9e6d'; g.beginPath(); g.arc(1180, 760, 190, 0, 7); g.fill();
  g.fillStyle = '#ffb703'; g.beginPath(); g.arc(1130, 700, 150, 0, 7); g.fill();
  g.strokeStyle = 'rgba(255,244,200,.75)'; g.lineWidth = 5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(90 + (t * 60 % 300), 90); g.lineTo(210 + (t * 60 % 300), 60); g.stroke();
}

function hud(g, run) {
  rr(g, 14, 12, 1252, 52, 16); g.fillStyle = 'rgba(255,251,240,.94)'; g.fill();
  text(g, '🚀 KOMET KITCHEN', 36, 39, 24, '#5b2a86', 'left');
  text(g, `❤ ${run.hp}/${run.maxHp}`, 430, 39, 24, '#e63950');
  text(g, `⭐ ${run.stars}`, 580, 39, 24, '#d98a00');
  text(g, `🃏 Deck ${run.deck.length}`, 740, 39, 22, '#2b2350');
  text(g, `Floor ${run.floor + 1}/9`, 920, 39, 22, '#2b2350');
  run.relics.slice(0, 6).forEach((id, i) => {
    const r = RELICS.find((x) => x.id === id);
    g.fillStyle = '#ffe45e'; g.beginPath(); g.arc(1030 + i * 40, 38, 16, 0, 7); g.fill();
    text(g, '✦', 1030 + i * 40, 39, 18, '#8a5a00');
    if (r) hits.push({ x: 1014 + i * 40, y: 22, w: 32, h: 32, action: 'relic-tip', data: r });
  });
}

export function drawCard(g, card, x, y, w, h, opts = {}) {
  const tag = TAGS[card.tag] || TAGS.hearty;
  g.save();
  if (opts.rot) { g.translate(x + w / 2, y + h / 2); g.rotate(opts.rot); g.translate(-w / 2, -h / 2); x = 0; y = 0; }
  g.shadowColor = 'rgba(20,8,50,.45)'; g.shadowBlur = opts.lift ? 26 : 12; g.shadowOffsetY = opts.lift ? 14 : 6;
  rr(g, x, y, w, h, 16); g.fillStyle = '#fffbf0'; g.fill();
  g.shadowBlur = 0; g.shadowOffsetY = 0;
  rr(g, x, y, w, h, 16);
  g.strokeStyle = opts.selected ? '#ffe45e' : tag.color; g.lineWidth = opts.selected ? 6 : 4; g.stroke();
  rr(g, x + 6, y + 6, w - 12, h * 0.42, 12); g.fillStyle = tag.soft; g.fill();
  // dish icon: cloche dome with steam
  const cx = x + w / 2, cy = y + h * 0.27;
  g.fillStyle = tag.color;
  g.beginPath(); g.arc(cx, cy + 12, w * 0.2, Math.PI, 0); g.fill();
  rr(g, cx - w * 0.27, cy + 12, w * 0.54, 7, 3); g.fill();
  g.beginPath(); g.arc(cx, cy - w * 0.2 - 2, 6, 0, 7); g.fill();
  g.strokeStyle = tag.color; g.lineWidth = 3; g.lineCap = 'round';
  [-18, 0, 18].forEach((dx, i) => {
    g.beginPath();
    g.moveTo(cx + dx, cy - w * 0.2 - 14);
    g.quadraticCurveTo(cx + dx + 7, cy - w * 0.2 - 26, cx + dx, cy - w * 0.2 - 38 - (i % 2) * 5);
    g.stroke();
  });
  // cost orb
  g.fillStyle = opts.dim ? '#9a93b8' : '#ff8c1a';
  g.beginPath(); g.arc(x + 24, y + 24, 19, 0, 7); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke();
  text(g, card.type === 'curse' ? '✕' : String(card.cost), x + 24, y + 25, 22, '#fff');
  text(g, tag.label, x + w - 8, y + 20, 13, tag.color, 'right');
  wrap(g, card.name, cx, y + h * 0.505, w - 18, Math.max(14, w * 0.105), '#2b2350', 1.02);
  text(g, card.type.toUpperCase(), cx, y + h * 0.685, 12, '#8a84ad');
  wrap(g, card.text, cx, y + h * 0.78, w - 20, Math.max(12.5, w * 0.088), '#4a4370', 1.16);
  if (opts.dim) { rr(g, x, y, w, h, 16); g.fillStyle = 'rgba(43,35,80,.45)'; g.fill(); }
  g.restore();
}

function drawCustomer(g, foe, x, y, scale, t) {
  const bob = Math.sin(t * 2 + foe.wob) * 7;
  g.save(); g.translate(x, y + bob); g.scale(scale, scale);
  if (foe.flash > 0) { g.shadowColor = '#ff5a3c'; g.shadowBlur = 40 * foe.flash; }
  g.fillStyle = foe.hue;
  if (foe.shape === 'ring') {
    g.beginPath(); g.arc(0, 0, 62, 0, 7); g.fill();
    g.strokeStyle = '#ffe45e'; g.lineWidth = 13;
    g.beginPath(); g.ellipse(0, 10, 98, 26, -0.25, 0, 7); g.stroke();
  } else if (foe.shape === 'moon') {
    g.beginPath(); g.arc(0, 0, 64, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.35)';
    [[-26, -18, 13], [24, 22, 10], [30, -30, 8]].forEach(([a, b, r]) => {
      g.beginPath(); g.arc(a, b, r, 0, 7); g.fill();
    });
  } else if (foe.shape === 'jelly') {
    g.beginPath(); g.arc(0, 0, 60, Math.PI, 0);
    g.quadraticCurveTo(60, 46, 34, 40); g.quadraticCurveTo(16, 58, 0, 42);
    g.quadraticCurveTo(-16, 58, -34, 40); g.quadraticCurveTo(-60, 46, -60, 0); g.fill();
  } else if (foe.shape === 'critic') {
    g.beginPath(); g.arc(0, 0, 66, 0, 7); g.fill();
    g.fillStyle = '#2b2350'; rr(g, -42, -96, 84, 44, 8); g.fill();
    rr(g, -58, -56, 116, 12, 6); g.fill();
    text(g, '★', 0, -74, 30, '#ffe45e');
  } else {
    g.beginPath();
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2, r = i % 2 ? 52 : 66;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.closePath(); g.fill();
  }
  g.shadowBlur = 0;
  // face: hungry eyes + open mouth
  g.fillStyle = '#2b2350';
  g.beginPath(); g.arc(-22, -14, 7, 0, 7); g.arc(22, -14, 7, 0, 7); g.fill();
  g.fillStyle = '#fff';
  g.beginPath(); g.arc(-24, -17, 2.6, 0, 7); g.arc(20, -17, 2.6, 0, 7); g.fill();
  g.fillStyle = '#7a1f3d';
  g.beginPath(); g.ellipse(0, 20, 17, 13 + Math.sin(t * 5 + foe.wob) * 3, 0, 0, 7); g.fill();
  g.fillStyle = '#ff8fa3';
  g.beginPath(); g.ellipse(0, 27, 10, 6, 0, 0, 7); g.fill();
  g.restore();
}

function foePositions(foes) {
  if (foes.length === 1) return [{ x: 900, y: 330, s: 1.25 }];
  if (foes.length === 2) return [{ x: 790, y: 320, s: 1.05 }, { x: 1050, y: 320, s: 1.05 }];
  return [{ x: 700, y: 320, s: 0.95 }, { x: 920, y: 300, s: 0.95 }, { x: 1140, y: 320, s: 0.95 }];
}

function drawCombat(g, run, t, mouse) {
  const c = run.combat;
  // player food truck (left)
  g.save(); g.translate(215, 400 + Math.sin(t * 1.8) * 5);
  g.fillStyle = '#ff7ab8'; rr(g, -105, -70, 210, 120, 26); g.fill();
  g.fillStyle = '#fffbf0'; rr(g, -88, -52, 120, 66, 14); g.fill();
  text(g, '🍜', -28, -18, 52);
  g.fillStyle = '#2ec4a6'; rr(g, 42, -52, 46, 66, 12); g.fill();
  text(g, 'OPEN', 65, -18, 17, '#fff');
  g.fillStyle = '#ffe45e';
  [-70, 0, 70].forEach((dx) => { g.beginPath(); g.arc(dx, -84, 11, 0, 7); g.fill(); });
  g.strokeStyle = '#2b2350'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(-90, -84); g.quadraticCurveTo(0, -112, 90, -84); g.stroke();
  g.fillStyle = '#2b2350';
  g.beginPath(); g.arc(-58, 58, 24, 0, 7); g.arc(62, 58, 24, 0, 7); g.fill();
  g.fillStyle = '#fff';
  g.beginPath(); g.arc(-58, 58, 10, 0, 7); g.arc(62, 58, 10, 0, 7); g.fill();
  g.restore();
  text(g, 'YOUR COMET KITCHEN', 215, 512, 19, '#fff');
  if (c.block > 0) {
    rr(g, 150, 528, 130, 38, 19); g.fillStyle = '#2ec4a6'; g.fill();
    text(g, `🛡 Block ${c.block}`, 215, 548, 20, '#fff');
  }
  if (c.powers.length) text(g, `Powers: ${c.powers.join(' · ')}`, 215, 486, 16, '#ffe9a8');

  const pos = foePositions(c.foes);
  c.foes.forEach((foe, i) => {
    const p = pos[i]; foe.x = p.x / W;
    if (foe.hp <= 0) { text(g, '😋 FULL!', p.x, p.y, 34, '#ffe45e'); return; }
    // intent badge
    const label = intentText(foe);
    const danger = foe.intent && foe.intent.k === 'atk';
    rr(g, p.x - 74, p.y - 168, 148, 46, 23);
    g.fillStyle = danger ? '#ff5a3c' : '#fffbf0'; g.fill();
    g.strokeStyle = '#2b2350'; g.lineWidth = 3; g.stroke();
    text(g, label, p.x, p.y - 144, 25, danger ? '#fff' : '#2b2350');
    drawCustomer(g, foe, p.x, p.y, p.s, t);
    text(g, foe.name, p.x, p.y + 104, 21, '#fff');
    // hp bar
    rr(g, p.x - 85, p.y + 120, 170, 24, 12); g.fillStyle = 'rgba(20,8,50,.65)'; g.fill();
    rr(g, p.x - 82, p.y + 123, 164 * Math.max(0, foe.hp / foe.maxHp), 18, 9);
    g.fillStyle = '#7be382'; g.fill();
    text(g, `${Math.max(0, foe.hp)} / ${foe.maxHp}`, p.x, p.y + 133, 16, '#173d1e');
    const status = [
      foe.sizzle ? `🔥${foe.sizzle}` : '', foe.seasoned ? `🧂${foe.seasoned}` : '',
      foe.chilled ? `❄${foe.chilled}` : '', foe.strength ? `▲${foe.strength}` : '',
      foe.block ? `🛡${foe.block}` : '',
    ].filter(Boolean).join('  ');
    if (status) text(g, status, p.x, p.y + 160, 18, '#ffe9a8');
    hits.push({ x: p.x - 95, y: p.y - 120, w: 190, h: 240, action: 'foe', data: i });
  });

  // energy orb + piles
  g.fillStyle = '#ff8c1a'; g.beginPath(); g.arc(86, 690, 52, 0, 7); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 5; g.stroke();
  text(g, `${c.energy}/${c.maxEnergy}`, 86, 684, 30, '#fff');
  text(g, 'ENERGY', 86, 714, 14, '#fff');
  text(g, `Draw ${c.drawPile.length}`, 86, 762, 17, '#fff');
  text(g, `Discard ${c.discard.length}`, 1164, 566, 17, '#fff');
  if (c.combo > 0) text(g, `🌈 TASTE COMBO x${c.combo}`, 640, 136, 26, '#ffe45e');

  // hand fan
  const n = c.hand.length, cw = 168, ch = 238;
  const span = Math.min(820, n * 146);
  c.hand.forEach((id, i) => {
    const card = cardById(id);
    const fx = n === 1 ? 660 : 660 - span / 2 + (span / (n - 1 || 1)) * i;
    const rot = n === 1 ? 0 : (i / (n - 1) - 0.5) * 0.16;
    const hover = mouse.x > fx - cw / 2 && mouse.x < fx + cw / 2 && mouse.y > 540;
    const lift = hover || c.selected === i;
    const y = 800 - ch + 8 - (lift ? 54 : 0) + Math.abs(i - (n - 1) / 2) * 7;
    drawCard(g, card, fx - cw / 2, y, cw, ch,
      { rot: lift ? 0 : rot, lift, selected: c.selected === i, dim: card.cost > c.energy || card.type === 'curse' });
    hits.push({ x: fx - cw / 2, y, w: cw, h: ch, action: 'card', data: i });
    text(g, String(i + 1), fx, 786, 15, 'rgba(255,255,255,.85)');
  });

  rr(g, 1078, 596, 172, 62, 31); g.fillStyle = '#2ec4a6'; g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke();
  text(g, 'END TURN ⏭', 1164, 628, 24, '#fff');
  hits.push({ x: 1078, y: 596, w: 172, h: 62, action: 'end-turn' });
  text(g, c.selected >= 0 ? 'Now click a customer to serve it!' :
    'Click a card, then a customer · keys 1-9 play · Space ends turn', 640, 96, 19, 'rgba(255,255,255,.92)');
}

const NODE_ICON = { battle: '🍽', elite: '👑', shop: '🛒', rest: '🌙', event: '✨', boss: '⭐' };
const NODE_LABEL = { battle: 'Serve', elite: 'ELITE', shop: 'Market', rest: 'Rest', event: 'Wonder', boss: 'CRITIC' };

function drawMap(g, run, t) {
  text(g, '🗺 THE STAR ROUTE', 36, 104, 30, '#fff', 'left');
  const reach = reachable(run).map((r) => `${r.row}:${r.col}`);
  run.map.forEach((row) => row.forEach((n) => {
    n.next.forEach((c) => {
      const m = run.map[n.row + 1][c];
      g.strokeStyle = 'rgba(255,244,200,.4)'; g.lineWidth = 4; g.setLineDash([8, 8]);
      g.beginPath(); g.moveTo(n.x * W, n.y * H); g.lineTo(m.x * W, m.y * H); g.stroke();
      g.setLineDash([]);
    });
  }));
  run.map.forEach((row) => row.forEach((n) => {
    const x = n.x * W, y = n.y * H;
    const isReach = reach.includes(`${n.row}:${n.col}`);
    const isHere = run.at && run.at.row === n.row && run.at.col === n.col;
    const r = n.type === 'boss' ? 44 : 34;
    if (isReach) {
      g.fillStyle = `rgba(255,228,94,${0.35 + 0.2 * Math.sin(t * 4)})`;
      g.beginPath(); g.arc(x, y, r + 13, 0, 7); g.fill();
    }
    g.fillStyle = n.done ? '#6f6796' : n.type === 'boss' ? '#ffe45e' :
      n.type === 'elite' ? '#ff5a3c' : '#fffbf0';
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    g.strokeStyle = isHere ? '#2ec4a6' : '#2b2350'; g.lineWidth = isHere ? 6 : 3; g.stroke();
    text(g, NODE_ICON[n.type], x, y - 4, n.type === 'boss' ? 38 : 30);
    text(g, NODE_LABEL[n.type], x, y + r + 14, 15, '#fff');
    if (isReach) hits.push({ x: x - r, y: y - r, w: r * 2, h: r * 2, action: 'node', data: n });
  }));
  text(g, 'Every stop is a choice: fight for cards, rest to heal, shop for relics.', 640, 770, 19, 'rgba(255,255,255,.9)');
}

function bigButton(g, x, y, w, label, action, data, color = '#ff8c1a') {
  rr(g, x, y, w, 60, 30); g.fillStyle = color; g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke();
  text(g, label, x + w / 2, y + 31, 25, '#fff');
  hits.push({ x, y, w, h: 60, action, data });
}

function drawTitle(g, run, t) {
  text(g, 'KOMET', 640, 190, 118, '#ffe45e');
  text(g, 'KITCHEN', 640, 300, 118, '#fff');
  text(g, '🍜 a roguelike deckbuilder food-truck odyssey 🚀', 640, 378, 30, '#ffd9ec');
  wrap(g, 'Serve hungry planets with a deck of dishes. Chain spicy, sweet, fresh and hearty cards into taste combos, read every customer intent, and cross the star route to face the Critic Supreme.',
    640, 448, 820, 23, '#fff', 1.3);
  bigButton(g, 490, 540, 300, '▶ START COOKING', 'start');
  text(g, 'Mouse or keys 1-9 to play cards · Space ends turn · D views deck', 640, 648, 19, 'rgba(255,255,255,.9)');
  // sample cards fanned
  ['volcano-sambal', 'rainbow-dessert', 'meteor-meatball'].forEach((id, i) => {
    drawCard(g, cardById(id), 120 + i * 36, 470 + Math.sin(t * 2 + i) * 6, 150, 212, { rot: -0.14 + i * 0.13 });
    drawCard(g, cardById(['aurora-salad', 'comet-curry', 'grand-feast'][i]),
      1010 - i * 36, 470 + Math.cos(t * 2 + i) * 6, 150, 212, { rot: 0.14 - i * 0.13 });
  });
}

function drawReward(g, run, t) {
  const r = run.reward;
  text(g, r.boss ? '⭐ THE CRITIC IS FULL! ⭐' : '😋 CUSTOMER SATISFIED!', 640, 150, 44, '#ffe45e');
  text(g, `Tips earned: ⭐ ${r.stars} stars`, 640, 205, 26, '#fff');
  if (r.relic) {
    const rel = RELICS.find((x) => x.id === r.relic);
    text(g, `Relic found: ✦ ${rel.name} — ${rel.text}`, 640, 248, 22, '#ffe9a8');
  }
  text(g, 'Add one dish to your deck:', 640, 300, 24, '#fff');
  r.picks.forEach((id, i) => {
    const x = 300 + i * 250;
    drawCard(g, cardById(id), x, 340, 200, 284, { lift: true });
    hits.push({ x, y: 340, w: 200, h: 284, action: 'reward-card', data: id });
  });
  bigButton(g, 540, 672, 200, 'Skip card', 'reward-skip', null, '#8a84ad');
}

function drawShop(g, run) {
  text(g, '🛒 FLOATING MARKET', 640, 130, 42, '#ffe45e');
  text(g, `You have ⭐ ${run.stars} stars`, 640, 178, 24, '#fff');
  run.shop.cards.forEach((item, i) => {
    const x = 130 + i * 235;
    drawCard(g, cardById(item.id), x, 220, 190, 270, { dim: item.sold || run.stars < item.price });
    text(g, item.sold ? 'SOLD' : `⭐ ${item.price}`, x + 95, 522, 24, '#ffe45e');
    if (!item.sold) hits.push({ x, y: 220, w: 190, h: 270, action: 'shop-card', data: i });
  });
  if (run.shop.relic) {
    const rel = RELICS.find((x) => x.id === run.shop.relic.id);
    rr(g, 1060, 220, 190, 270, 16); g.fillStyle = '#fff3c4'; g.fill();
    g.strokeStyle = '#ffb703'; g.lineWidth = 4; g.stroke();
    text(g, '✦', 1155, 290, 54, '#d98a00');
    wrap(g, rel.name, 1155, 350, 170, 22, '#2b2350');
    wrap(g, rel.text, 1155, 412, 165, 16, '#4a4370');
    text(g, run.shop.relic.sold ? 'SOLD' : `⭐ ${run.shop.relic.price}`, 1155, 522, 24, '#ffe45e');
    if (!run.shop.relic.sold) hits.push({ x: 1060, y: 220, w: 190, h: 270, action: 'shop-relic' });
  }
  bigButton(g, 330, 600, 300, run.shop.removed ? 'Card removed ✓' :
    `Remove a card ⭐ ${run.shop.removePrice}`, 'shop-remove', null, '#b23a8f');
  bigButton(g, 680, 600, 260, 'Leave market ▶', 'leave', null, '#2ec4a6');
}

function drawRest(g, run) {
  text(g, '🌙 A QUIET ORBIT', 640, 210, 46, '#ffe45e');
  wrap(g, 'The comet kitchen drifts, engines sighing. Steam curls from a pot of something restorative.',
    640, 290, 760, 24, '#fff', 1.3);
  bigButton(g, 340, 400, 280, '🍲 Feast: heal 24', 'rest-heal', null, '#2ec4a6');
  bigButton(g, 660, 400, 280, '🔪 Sharpen: +6 max HP', 'rest-max', null, '#ff8c1a');
}

function drawEvent(g, run) {
  const ev = run.event;
  text(g, `✨ ${ev.title}`, 640, 200, 42, '#ffe45e');
  wrap(g, ev.body, 640, 280, 800, 24, '#fff', 1.3);
  ev.choices.forEach((ch, i) => {
    const afford = !ch.need || run.stars >= ch.need;
    bigButton(g, 390, 370 + i * 86, 500, ch.label, 'event-choice', i, afford ? '#5b2a86' : '#6f6796');
  });
}

function drawEnd(g, run, win) {
  text(g, win ? '🏆 FIVE-STAR COMET!' : '💔 THE KITCHEN GOES DARK', 640, 240, 54, win ? '#ffe45e' : '#ff8fa3');
  wrap(g, win
    ? 'The Critic Supreme burps happily and stamps five golden stars on your truck. The galaxy will queue for your sambal forever.'
    : 'Your last customer sends the dish back. Somewhere out there, a hungrier planet is waiting for the next run.',
    640, 340, 820, 25, '#fff', 1.35);
  text(g, `Customers served: ${run.wins} · Deck size: ${run.deck.length} · Stars: ${run.stars}`, 640, 450, 24, '#ffe9a8');
  bigButton(g, 490, 530, 300, '↻ COOK AGAIN', 'restart');
}

function drawDeck(g, run) {
  g.fillStyle = 'rgba(24,12,56,.92)'; g.fillRect(0, 0, W, H);
  text(g, `🃏 YOUR DECK (${run.deck.length} cards) — click anywhere to close`, 640, 56, 28, '#ffe45e');
  const counts = {};
  run.deck.forEach((id) => { counts[id] = (counts[id] || 0) + 1; });
  Object.entries(counts).slice(0, 18).forEach(([id, n], i) => {
    const x = 70 + (i % 6) * 198, y = 100 + Math.floor(i / 6) * 228;
    drawCard(g, cardById(id), x, y, 172, 212);
    if (n > 1) text(g, `x${n}`, x + 150, y + 196, 24, '#ffe45e');
  });
  hits.push({ x: 0, y: 0, w: W, h: H, action: 'close-deck' });
}

export function render(g, run, t, mouse, showDeck) {
  hits = [];
  g.save();
  if (run.shake > 0) {
    g.translate((Math.random() - 0.5) * 14 * run.shake, (Math.random() - 0.5) * 10 * run.shake);
  }
  bg(g, t);
  if (run.screen !== 'title') hud(g, run);
  if (run.screen === 'title') drawTitle(g, run, t);
  else if (run.screen === 'map') drawMap(g, run, t);
  else if (run.screen === 'combat') drawCombat(g, run, t, mouse);
  else if (run.screen === 'reward') drawReward(g, run, t);
  else if (run.screen === 'shop') drawShop(g, run);
  else if (run.screen === 'rest') drawRest(g, run);
  else if (run.screen === 'event') drawEvent(g, run);
  else if (run.screen === 'victory') drawEnd(g, run, true);
  else if (run.screen === 'gameover') drawEnd(g, run, false);
  // floaters
  run.floaters = run.floaters.filter((f) => f.t < 1);
  run.floaters.forEach((f) => {
    f.t += 0.016;
    text(g, f.text, f.x * W, f.y * H - f.t * 70, 34, f.color);
  });
  if (run.bannerT > 0) {
    run.bannerT -= 0.016;
    text(g, run.banner, 640, 150, 40, '#ffe45e');
  }
  if (showDeck) drawDeck(g, run);
  g.restore();
}
