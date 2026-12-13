// KOMET KITCHEN engine: run state, star-route map, turn-based card combat.
// Pure logic — rendering and input live in render.js / main.js.
import { CARDS, STARTER_DECK, CUSTOMERS, ELITES, BOSS, RELICS, EVENTS, BLAND } from './data.js';

export const cardById = (id) => (id === 'bland' ? BLAND : CARDS.find((c) => c.id === id));

export function newRun(rng) {
  return {
    hp: 80, maxHp: 80, stars: 60,
    deck: STARTER_DECK.slice(),
    relics: [], floor: 0, wins: 0,
    map: makeMap(rng), at: null, // at = {row, col} of current node
    screen: 'title', combat: null, reward: null, shop: null, event: null,
    log: [], shake: 0, floaters: [], banner: '', bannerT: 0,
  };
}

// Branching star route: 9 rows, boss on top. Node types by row flavour.
export function makeMap(rng) {
  const rows = [];
  const plan = [
    ['battle'], ['battle', 'battle'], ['battle', 'event', 'battle'],
    ['elite', 'battle', 'shop'], ['rest', 'battle', 'event'],
    ['battle', 'elite', 'battle'], ['shop', 'rest', 'battle'],
    ['elite', 'battle'], ['boss'],
  ];
  plan.forEach((types, r) => {
    rows.push(types.map((type, c) => ({
      type, row: r, col: c,
      x: 0.5 + (c - (types.length - 1) / 2) * 0.26 + (r % 2 ? 0.03 : -0.03),
      y: 0.855 - r * 0.086, done: false, next: [],
    })));
  });
  for (let r = 0; r < rows.length - 1; r++) {
    rows[r].forEach((n, c) => {
      const up = rows[r + 1];
      const near = up.map((m, i) => i).sort((a, b) =>
        Math.abs(up[a].x - n.x) - Math.abs(up[b].x - n.x));
      n.next = near.slice(0, rng.chance(0.55) ? 2 : 1).sort();
    });
    // guarantee every upper node is reachable
    rows[r + 1].forEach((m, i) => {
      if (!rows[r].some((n) => n.next.includes(i))) {
        const src = rows[r].reduce((best, n) =>
          Math.abs(n.x - m.x) < Math.abs(best.x - m.x) ? n : best, rows[r][0]);
        src.next.push(i); src.next.sort();
      }
    });
  }
  return rows;
}

export function reachable(run) {
  if (!run.at) return run.map[0].map((n) => ({ row: 0, col: n.col }));
  const cur = run.map[run.at.row][run.at.col];
  return cur.next.map((c) => ({ row: run.at.row + 1, col: c }));
}

function spawn(def, rng, floorScale) {
  const hp = Math.round(def.hp * (1 + floorScale * 0.04));
  return { ...def, hp, maxHp: hp, block: 0, strength: 0,
    sizzle: 0, seasoned: 0, chilled: 0, moveIdx: rng.int(def.moves.length),
    intent: null, flash: 0, wob: rng.next() * 6.28 };
}

export function startCombat(run, rng, kind) {
  const row = run.at ? run.at.row : 0;
  let foes;
  if (kind === 'boss') foes = [spawn(BOSS, rng, 0)];
  else if (kind === 'elite') foes = [spawn(rng.pick(ELITES), rng, row)];
  else {
    const pool = row < 2 ? CUSTOMERS.slice(0, 4)
      : row < 5 ? CUSTOMERS.slice(0, 6) : CUSTOMERS;
    const n = row < 3 ? 1 : (rng.chance(0.5) ? 2 : 1);
    foes = Array.from({ length: n }, () => spawn(rng.pick(pool), rng, row));
  }
  const c = {
    kind, foes, turn: 0, energy: 3, maxEnergy: 3, block: 0,
    drawPile: rng.shuffle(run.deck), hand: [], discard: [], exhaustPile: [],
    powers: [], lastTag: null, combo: 0, over: false, herbUsed: false,
    selected: -1, target: 0,
  };
  if (run.relics.includes('wok-of-dawn')) c.block += 6;
  run.combat = c;
  foes.forEach((f) => rollIntent(f, rng));
  startTurn(run, rng, true);
  run.screen = 'combat';
  return c;
}

export function rollIntent(foe, rng) {
  foe.intent = foe.moves[foe.moveIdx % foe.moves.length];
  foe.moveIdx++;
}

export function intentText(foe) {
  const m = foe.intent;
  if (!m) return '';
  if (m.k === 'atk') return `⚔ ${Math.max(0, m.v + foe.strength - foe.chilled * 2)}`;
  if (m.k === 'buff') return `▲ +${m.v} STR`;
  if (m.k === 'block') return `🛡 ${m.v}`;
  if (m.k === 'debuff') return '✦ BLAND!';
  return m.k;
}

export function startTurn(run, rng, first = false) {
  const c = run.combat;
  c.turn++;
  c.energy = c.maxEnergy + (first && run.relics.includes('comet-spatula') ? 1 : 0);
  c.block = first ? c.block : 0;
  c.lastTag = null; c.combo = 0; c.herbUsed = false; c.selected = -1;
  if (c.powers.includes('glow')) c.block += 3;
  // sizzling customers take damage at the start of your turn
  c.foes.forEach((f) => {
    if (f.hp > 0 && f.sizzle > 0) { damage(run, f, f.sizzle, true); f.sizzle--; }
  });
  const drawN = 5 + (run.relics.includes('bottomless-pot') ? 1 : 0);
  drawCards(run, rng, drawN);
}

export function drawCards(run, rng, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = rng.shuffle(c.discard); c.discard = [];
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}

export function damage(run, foe, amount, pierce = false) {
  if (foe.hp <= 0) return 0;
  let amt = amount;
  if (!pierce && foe.seasoned > 0) amt = Math.floor(amt * 1.5);
  if (!pierce && foe.block > 0) {
    const absorbed = Math.min(foe.block, amt);
    foe.block -= absorbed; amt -= absorbed;
  }
  foe.hp -= amt; foe.flash = 1;
  run.floaters.push({ x: foe.x ?? 0.7, y: 0.34, text: `-${amt}`, color: '#ff5a3c', t: 0 });
  return amt;
}

// Play hand[i] at foe index. Returns event flags for sound/animation.
export function playCard(run, rng, i, targetIdx) {
  const c = run.combat;
  const id = c.hand[i];
  const card = cardById(id);
  if (!card || card.type === 'curse' || card.cost > c.energy) return null;
  c.energy -= card.cost;
  c.hand.splice(i, 1);
  const combo = c.lastTag && c.lastTag !== card.tag;
  if (combo) c.combo++;
  const ev = { card, combo, killed: false };
  const alive = c.foes.filter((f) => f.hp > 0);
  const target = c.foes[targetIdx] && c.foes[targetIdx].hp > 0
    ? c.foes[targetIdx] : alive[0];

  if (card.power) c.powers.push(card.power);
  let dmg = card.dmg || 0;
  if (dmg && card.tag === 'spicy') {
    if (c.powers.includes('oil')) dmg += 2;
    if (run.relics.includes('spice-pouch')) dmg += 1;
  }
  if (combo && card.comboDmg) dmg += card.comboDmg + (run.relics.includes('golden-tongue') ? 3 : 0);
  const hits = card.hits || 1;
  if (dmg) {
    const targets = card.all ? alive : [target];
    targets.forEach((f) => { for (let h = 0; h < hits; h++) damage(run, f, dmg); });
  }
  if (card.sizzle) (card.all ? alive : [target]).forEach((f) => { f.sizzle += card.sizzle; });
  if (card.seasoned && target) target.seasoned += card.seasoned;
  if (card.chilled) (card.block ? alive : [target]).forEach((f) => { if (f) f.chilled += card.chilled; });
  if (card.block) c.block += card.block;
  if (combo && card.comboBlock) c.block += card.comboBlock;
  if (card.tag === 'hearty' && run.relics.includes('star-apron')) c.block += 4;
  if (card.heal) run.hp = Math.min(run.maxHp, run.hp + card.heal);
  if (card.energy) c.energy += card.energy;
  if (card.draw) drawCards(run, rng, card.draw);
  if (combo && c.powers.includes('aurora')) drawCards(run, rng, 1);
  if (card.tag === 'fresh' && c.powers.includes('herb') && !c.herbUsed) {
    c.herbUsed = true; drawCards(run, rng, 1);
  }
  c.lastTag = card.tag;
  (card.exhaust ? c.exhaustPile : c.discard).push(id);
  c.selected = -1;
  ev.killed = c.foes.every((f) => f.hp <= 0);
  return ev;
}

export function endTurn(run, rng) {
  const c = run.combat;
  c.discard.push(...c.hand); c.hand = [];
  const events = [];
  for (const foe of c.foes) {
    if (foe.hp <= 0) continue;
    const m = foe.intent;
    if (m.k === 'atk') {
      let amt = Math.max(0, m.v + foe.strength - foe.chilled * 2);
      const absorbed = Math.min(c.block, amt);
      c.block -= absorbed; amt -= absorbed;
      run.hp -= amt;
      events.push({ k: 'hurt', amt, foe });
      if (amt > 0) run.shake = 1;
    } else if (m.k === 'buff') { foe.strength += m.v; events.push({ k: 'buff', foe }); }
    else if (m.k === 'block') { foe.block += m.v; events.push({ k: 'block', foe }); }
    else if (m.k === 'debuff') { c.discard.push('bland'); events.push({ k: 'bland', foe }); }
    if (foe.seasoned > 0) foe.seasoned--;
    if (foe.chilled > 0) foe.chilled--;
    rollIntent(foe, rng);
  }
  if (run.hp <= 0) { run.hp = 0; c.over = true; run.screen = 'gameover'; return events; }
  startTurn(run, rng);
  return events;
}

export function combatRewards(run, rng) {
  const c = run.combat;
  const base = c.kind === 'boss' ? 120 : c.kind === 'elite' ? 70 : 38;
  let stars = base + rng.range(0, 18);
  if (run.relics.includes('tip-jar')) stars += 12;
  if (run.relics.includes('sugar-heart')) run.hp = Math.min(run.maxHp, run.hp + 4);
  run.stars += stars; run.wins++;
  run.hp = Math.min(run.maxHp, run.hp + 5); // crew snack break
  const pool = CARDS.filter((x) => x.rarity !== 'starter');
  const picks = [];
  while (picks.length < 3) {
    const roll = rng.next();
    const rarity = roll < 0.12 ? 'rare' : roll < 0.45 ? 'uncommon' : 'common';
    const card = rng.pick(pool.filter((x) => x.rarity === rarity));
    if (!picks.includes(card.id)) picks.push(card.id);
  }
  let relic = null;
  if (c.kind !== 'battle') {
    const avail = RELICS.filter((r) => !run.relics.includes(r.id));
    if (avail.length) relic = rng.pick(avail).id;
  }
  return { stars, picks, relic, boss: c.kind === 'boss' };
}

export function makeShop(run, rng) {
  const pool = CARDS.filter((x) => x.rarity !== 'starter');
  const cards = [];
  while (cards.length < 4) {
    const card = rng.pick(pool);
    if (!cards.some((x) => x.id === card.id)) {
      cards.push({ id: card.id, price: card.rarity === 'rare' ? 95 : card.rarity === 'uncommon' ? 65 : 45, sold: false });
    }
  }
  const avail = RELICS.filter((r) => !run.relics.includes(r.id));
  return { cards, relic: avail.length ? { id: rng.pick(avail).id, price: 110, sold: false } : null,
    removePrice: 50, removed: false };
}

export function randomRelic(run, rng) {
  const avail = RELICS.filter((r) => !run.relics.includes(r.id));
  if (!avail.length) return null;
  const r = rng.pick(avail);
  run.relics.push(r.id);
  return r;
}

export { EVENTS, RELICS };
