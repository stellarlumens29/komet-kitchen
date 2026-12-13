// KOMET KITCHEN entry: input, screen flow, screenshot staging (?shot=...).
import { makeRng, seedFromQuery } from './rng.js';
import {
  newRun, startCombat, playCard, endTurn, combatRewards, makeShop,
  randomRelic, cardById, EVENTS,
} from './engine.js';
import { render, hits, W, H } from './render.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('stage');
const g = canvas.getContext('2d');
let rng = makeRng(seedFromQuery());
let run = newRun(rng);
let mouse = { x: -99, y: -99 };
let showDeck = false;
let removing = false;

function banner(s) { run.banner = s; run.bannerT = 1.6; }

function enterNode(node) {
  run.at = { row: node.row, col: node.col };
  run.floor = node.row;
  node.done = true;
  sfx.click();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, rng, node.type);
    banner(node.type === 'boss' ? '⭐ THE CRITIC SUPREME ⭐' :
      node.type === 'elite' ? '👑 ELITE CUSTOMER!' : '🍽 A hungry customer approaches!');
  } else if (node.type === 'shop') { run.shop = makeShop(run, rng); run.screen = 'shop'; }
  else if (node.type === 'rest') run.screen = 'rest';
  else if (node.type === 'event') { run.event = rng.pick(EVENTS); run.screen = 'event'; }
}

function afterCombat() {
  const r = combatRewards(run, rng);
  if (r.relic) run.relics.push(r.relic);
  run.reward = r;
  run.screen = 'reward';
  sfx.win(); sfx.coin();
}

function tryPlay(i, targetIdx) {
  const c = run.combat;
  const card = cardById(c.hand[i]);
  if (!card) return;
  if (card.type === 'curse') { banner('Bland! Unplayable.'); return; }
  if (card.cost > c.energy) { banner('Not enough energy!'); return; }
  const needsTarget = card.dmg && !card.all;
  if (needsTarget && targetIdx === undefined && c.foes.filter((f) => f.hp > 0).length > 1) {
    c.selected = i; sfx.click(); return;
  }
  const alive = c.foes.findIndex((f) => f.hp > 0);
  const ev = playCard(run, rng, i, targetIdx ?? alive);
  if (!ev) return;
  sfx.play();
  if (ev.combo) { sfx.combo(); banner('🌈 TASTE COMBO!'); }
  if (card.dmg) sfx.hit();
  if (card.block) sfx.block();
  if (ev.killed) setTimeout(afterCombat, 650);
}

function doEndTurn() {
  if (run.screen !== 'combat' || run.combat.over) return;
  const events = endTurn(run, rng);
  events.forEach((e) => {
    if (e.k === 'hurt' && e.amt > 0) sfx.hurt();
    if (e.k === 'bland') banner('✦ A Bland card clogged your deck!');
  });
  sfx.draw();
  if (run.screen === 'gameover') sfx.lose();
}

function handle(action, data) {
  if (showDeck && action !== 'close-deck') return;
  switch (action) {
    case 'start': run.screen = 'map'; sfx.click(); break;
    case 'restart': rng = makeRng((Math.random() * 1e9) | 0); run = newRun(rng); run.screen = 'map'; break;
    case 'node': enterNode(data); break;
    case 'card': tryPlay(data); break;
    case 'foe': {
      const c = run.combat;
      if (c.selected >= 0) tryPlay(c.selected, data);
      break;
    }
    case 'end-turn': doEndTurn(); break;
    case 'reward-card':
      run.deck.push(data); sfx.coin();
      run.screen = run.reward.boss ? 'victory' : 'map';
      if (run.reward.boss) sfx.win();
      break;
    case 'reward-skip':
      run.screen = run.reward.boss ? 'victory' : 'map';
      if (run.reward.boss) sfx.win();
      break;
    case 'shop-card': {
      const item = run.shop.cards[data];
      if (!item.sold && run.stars >= item.price) {
        run.stars -= item.price; item.sold = true; run.deck.push(item.id); sfx.coin();
      } else banner('Not enough stars!');
      break;
    }
    case 'shop-relic': {
      const item = run.shop.relic;
      if (item && !item.sold && run.stars >= item.price) {
        run.stars -= item.price; item.sold = true; run.relics.push(item.id); sfx.coin();
      } else banner('Not enough stars!');
      break;
    }
    case 'shop-remove':
      if (!run.shop.removed && run.stars >= run.shop.removePrice) {
        removing = true; showDeck = true;
        banner('Click a card type to remove one copy');
      } else banner('Cannot remove now');
      break;
    case 'leave': run.screen = 'map'; break;
    case 'rest-heal': run.hp = Math.min(run.maxHp, run.hp + 24); run.screen = 'map'; sfx.coin(); break;
    case 'rest-max': run.maxHp += 6; run.hp += 6; run.screen = 'map'; sfx.coin(); break;
    case 'event-choice': {
      const ch = run.event.choices[data];
      if (ch.need && run.stars < ch.need) { banner('Not enough stars!'); break; }
      if (ch.need) run.stars -= ch.need;
      if (ch.fx === 'relic' || ch.fx === 'relicHurt') {
        const r = randomRelic(run, rng);
        if (ch.fx === 'relicHurt') run.hp = Math.max(1, run.hp - 6);
        banner(r ? `✦ Relic: ${r.name}` : 'No relics left');
      } else if (ch.fx.startsWith('heal')) {
        run.hp = Math.min(run.maxHp, run.hp + parseInt(ch.fx.slice(4), 10));
      } else if (ch.fx === 'rare') {
        const rares = ['meteor-meatball', 'supernova-sambal', 'rainbow-dessert', 'comet-curry', 'grand-feast', 'aurora-salad', 'starfruit-nova', 'golden-syrup'];
        const id = rng.pick(rares); run.deck.push(id);
        banner(`Added ${cardById(id).name}!`);
      } else if (ch.fx === 'remove') {
        const idx = run.deck.findIndex((id) => id === 'bland' || cardById(id).rarity === 'starter');
        if (idx >= 0) run.deck.splice(idx, 1);
        banner('A weak card left the deck');
      }
      sfx.coin();
      run.screen = 'map';
      break;
    }
    case 'relic-tip': banner(`✦ ${data.name}: ${data.text}`); break;
    case 'close-deck': showDeck = false; break;
  }
}

canvas.addEventListener('pointermove', (e) => {
  const r = canvas.getBoundingClientRect();
  mouse = { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
});
canvas.addEventListener('pointerdown', (e) => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
  if (removing && showDeck) {
    // deck view grid hit: remove one copy of clicked card type
    const counts = {};
    run.deck.forEach((id) => { counts[id] = (counts[id] || 0) + 1; });
    const ids = Object.keys(counts).slice(0, 18);
    for (let i = 0; i < ids.length; i++) {
      const cx = 70 + (i % 6) * 198, cy = 100 + Math.floor(i / 6) * 228;
      if (x >= cx && x <= cx + 172 && y >= cy && y <= cy + 212) {
        run.deck.splice(run.deck.indexOf(ids[i]), 1);
        run.stars -= run.shop.removePrice; run.shop.removed = true;
        removing = false; showDeck = false; sfx.coin();
        banner('Card removed from deck');
        return;
      }
    }
    removing = false; showDeck = false; return;
  }
  for (let i = hits.length - 1; i >= 0; i--) {
    const h = hits[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
      handle(h.action, h.data); return;
    }
  }
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'd' || e.key === 'D') { showDeck = !showDeck; return; }
  if (run.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) { handle('start'); return; }
  if (run.screen !== 'combat') return;
  if (e.key === ' ') { e.preventDefault(); doEndTurn(); return; }
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= 9) tryPlay(n - 1);
});

// Screenshot staging: ?shot=title|combat|map|reward stages a rich real state.
function stageShot() {
  const shot = new URLSearchParams(location.search).get('shot');
  if (!shot) return;
  if (shot === 'title') { run.screen = 'title'; return; }
  run.deck.push('volcano-sambal', 'comet-curry', 'caramel-net', 'basil-blast', 'rainbow-dessert');
  run.relics.push('wok-of-dawn', 'golden-tongue', 'bottomless-pot');
  run.stars = 148; run.hp = 58;
  if (shot === 'map') {
    run.at = { row: 3, col: 1 }; run.floor = 3;
    run.map[0][0].done = run.map[1][0].done = run.map[2][1].done = run.map[3][1].done = true;
    run.screen = 'map';
  } else if (shot === 'reward') {
    run.at = { row: 5, col: 1 }; run.floor = 5;
    run.reward = { stars: 86, picks: ['supernova-sambal', 'aurora-salad', 'meteor-meatball'], relic: 'comet-spatula', boss: false };
    run.screen = 'reward';
  } else { // combat vs two customers, mid-turn with a combo cooking
    run.at = { row: 5, col: 0 }; run.floor = 5;
    startCombat(run, rng, 'battle');
    const c = run.combat;
    if (c.foes.length < 2) startCombat(run, rng, 'elite');
    c.hand = ['comet-curry', 'caramel-net', 'basil-blast', 'volcano-sambal', 'sugar-rush', 'rainbow-dessert'];
    c.energy = 3; c.block = 9; c.combo = 2; c.lastTag = 'sweet';
    c.foes[0].sizzle = 3; c.foes[0].seasoned = 2;
    if (c.foes[1]) c.foes[1].chilled = 1;
    c.powers = ['oil'];
  }
}
stageShot();

let t0 = performance.now();
function frame(now) {
  const t = (now - t0) / 1000;
  if (run.shake > 0) run.shake = Math.max(0, run.shake - 0.06);
  run.combat?.foes.forEach((f) => { if (f.flash > 0) f.flash = Math.max(0, f.flash - 0.05); });
  render(g, run, t, mouse, showDeck);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
