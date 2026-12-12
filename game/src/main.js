// Emberdeck — game state machine and screen flow. Rules live in combat.js,
// data in cards/enemies/relics, drawing in render.js.

import { makeRng } from './rng.js';
import { CARDS, CARD_BY_ID, resolveDef, rollRewardCards } from './cards.js';
import { ENEMIES, spawnEnemy, chooseIntent } from './enemies.js';
import { RELIC_BY_ID, rollRelic } from './relics.js';
import { generateMap, reachableNodes, NODE_META } from './map.js';
import {
  createCombat, livingEnemies, canPlay, playCard, enemyAct,
  finishEnemyPhase, combatOutcome, startPlayerTurn, healPlayer,
} from './combat.js';
import { sfx } from './audio.js';
import {
  icon, cardHtml, relicHtml, topBarHtml, mapHtml, mapLegendHtml,
  fighterArt, statusBadges, intentLabel, escapeHtml,
} from './render.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
let uidCounter = 1;
const nextUid = () => uidCounter++;

let run = null;
let screen = 'title';
let combat = null;
let pendingReward = null;
let shop = null;
let currentEvent = null;
let overlay = null; // 'deck' | 'upgrade' | 'remove'
let logLines = [];
let floaters = [];
let flashKeys = new Set();
let toastText = '';

document.body.insertAdjacentHTML('beforeend',
  `<div class="embers">${Array.from({ length: 26 }, (_, i) =>
    `<i style="left:${(i * 37) % 100}%;width:${3 + (i % 4)}px;height:${3 + (i % 4)}px;
      animation-duration:${7 + (i % 6)}s;animation-delay:${(i % 9) * 0.9}s"></i>`).join('')}</div>`);

const fx = {
  log(text) { logLines = [...logLines.slice(-4), text]; },
  sound(name) { if (sfx[name]) sfx[name](); },
  floater(key, text, cls) {
    const id = nextUid();
    floaters.push({ id, key, text, cls });
    setTimeout(() => { floaters = floaters.filter((f) => f.id !== id); if (screen === 'combat') render(); }, 1050);
  },
  flash(key) {
    flashKeys.add(key);
    setTimeout(() => { flashKeys.delete(key); if (screen === 'combat') render(); }, 360);
  },
};

function toast(text) {
  toastText = text;
  render();
  setTimeout(() => { toastText = ''; render(); }, 2600);
}

function starterDeck() {
  const ids = ['strike', 'strike', 'strike', 'strike', 'strike',
    'defend', 'defend', 'defend', 'defend', 'sunder'];
  return ids.map((id) => ({ uid: nextUid(), id, upgraded: false }));
}

function newRun(seed) {
  const rng = makeRng(seed);
  run = {
    seed, rng, hp: 75, maxHp: 75, gold: 99,
    deck: starterDeck(), relics: [],
    map: generateMap(rng), currentNodeId: null, floor: 0,
    startedAt: Date.now(),
    stats: { slain: 0, goldEarned: 0, floorsCleared: 0 },
  };
  combat = null; pendingReward = null; shop = null; currentEvent = null;
  overlay = null; logLines = []; floaters = [];
}

function addCard(id, upgraded = false) {
  run.deck.push({ uid: nextUid(), id, upgraded });
}

function gainRelic(id) {
  if (!id) { run.gold += 60; return 'No relics remained, so you take 60 gold instead.'; }
  run.relics.push(id);
  if (id === 'iron_heart') { run.maxHp += 12; run.hp += 12; }
  sfx.power();
  return `Gained relic: ${RELIC_BY_ID[id].name}.`;
}

function gainGold(amount) {
  run.gold += amount;
  run.stats.goldEarned += amount;
}

// ---------- node entry ----------
function enterNode(node) {
  run.currentNodeId = node.id;
  run.floor = node.floor;
  node.visited = true;
  run.stats.floorsCleared = Math.max(run.stats.floorsCleared, node.floor - 1);
  sfx.click();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    combat = createCombat(run, makeRng(`${run.seed}-combat-${node.id}`), node.type, node.floor);
    logLines = [node.type === 'boss'
      ? 'Malachar rises from the throne of ash.'
      : `Floor ${node.floor}: ${combat.enemies.map((e) => e.name).join(' and ')} block the way.`];
    screen = 'combat';
    startPlayerTurn(run, combat, fx);
  } else if (node.type === 'shop') {
    shop = makeShop();
    screen = 'shop';
  } else if (node.type === 'rest') {
    screen = 'rest';
  } else {
    currentEvent = rollEvent();
    screen = 'event';
  }
  render();
}

function makeShop() {
  const discount = run.relics.includes('lucky_coin') ? 0.8 : 1;
  const price = (base) => Math.round(base * discount * run.rng.next() * 0.2 + base * discount * 0.9);
  const cardIds = rollRewardCards(run.rng, 3, true);
  const relicIds = [];
  while (relicIds.length < 2) {
    const id = rollRelic(run.rng, [...run.relics, ...relicIds]);
    if (!id) break;
    relicIds.push(id);
  }
  return {
    cards: cardIds.map((id) => ({
      id, sold: false,
      price: price({ common: 48, uncommon: 78, rare: 135 }[CARD_BY_ID[id].rarity] || 60),
    })),
    relics: relicIds.map((id) => ({ id, sold: false, price: price(155) })),
    healPrice: price(52), removePrice: price(78), healed: false, removed: false,
  };
}

const EVENTS = [
  {
    title: 'Shrine of Cinders',
    text: 'A shrine of black glass smoulders in an alcove. Offerings of gold and bone '
      + 'are heaped before a flame that never quite goes out.',
    choices: [
      { label: 'Pray at the shrine', detail: 'Heal 18 HP.',
        apply: () => { healPlayer(run, 18, fx); return 'Warmth spreads through your limbs. You heal 18 HP.'; } },
      { label: 'Pry out the heart-gem', detail: 'Gain a relic, lose 8 HP.',
        apply: () => { run.hp -= 8; return `The flame bites back. ${gainRelic(rollRelic(run.rng, run.relics))}`; } },
      { label: 'Leave it be', detail: 'Nothing happens.', apply: () => 'You climb on, unburned.' },
    ],
  },
  {
    title: 'The Gambler of Ashes',
    text: 'A hooded figure shuffles a deck of bone cards. "One draw, climber. '
      + 'The spire loves a wager."',
    choices: [
      { label: 'Wager 40 gold', detail: '50%: win 110 gold. Otherwise lose the stake.',
        disabled: () => run.gold < 40,
        apply: () => {
          run.gold -= 40;
          if (run.rng.chance(0.5)) { gainGold(110); sfx.coin(); return 'A crown of embers! You win 110 gold.'; }
          return 'A hollow skull. The figure pockets your 40 gold.';
        } },
      { label: 'Buy a mystery card for 30 gold', detail: 'Add a random card to your deck.',
        disabled: () => run.gold < 30,
        apply: () => {
          run.gold -= 30;
          const [id] = rollRewardCards(run.rng, 1, true);
          addCard(id);
          return `You add ${CARD_BY_ID[id].name} to your deck.`;
        } },
      { label: 'Decline', detail: 'Keep your gold.', apply: () => '"Wise," the figure sighs. "Boring, but wise."' },
    ],
  },
  {
    title: 'A Cursed Tome',
    text: 'A tome chained to a lectern whispers your name. Its pages show sword-forms '
      + 'that no living master teaches.',
    choices: [
      { label: 'Study the forbidden forms', detail: 'Add a rare card. Lose 8 HP.',
        apply: () => {
          run.hp -= 8;
          const rares = CARDS.filter((c) => c.rarity === 'rare');
          const card = run.rng.pick(rares);
          addCard(card.id);
          return `The knowledge burns itself in: ${card.name} added to your deck.`;
        } },
      { label: 'Burn the tome', detail: 'Heal 10 HP in its warmth.',
        apply: () => { healPlayer(run, 10, fx); return 'It screams briefly, then warms your hands. Heal 10 HP.'; } },
    ],
  },
  {
    title: 'The Wounded Knight',
    text: 'A knight in scorched plate leans against the wall, one gauntlet pressed '
      + 'to a wound. "Coin for a surgeon, climber? Or take my blade — I am done."',
    choices: [
      { label: 'Give 30 gold for a surgeon', detail: 'He presses a relic into your hand.',
        disabled: () => run.gold < 30,
        apply: () => { run.gold -= 30; return gainRelic(rollRelic(run.rng, run.relics)); } },
      { label: 'Take the knight\'s blade', detail: 'Add an upgraded Heavy Blow to your deck.',
        apply: () => { addCard('heavy_blow', true); return 'Heavy Blow+ added to your deck.'; } },
      { label: 'Walk past', detail: 'Nothing happens.', apply: () => 'His eyes follow you up the stairs.' },
    ],
  },
];

function rollEvent() {
  const def = run.rng.pick(EVENTS);
  return { ...def, result: null };
}

// ---------- combat flow ----------
function afterCombatAction() {
  const outcome = combatOutcome(run, combat);
  render();
  if (!outcome || combat.ending) return;
  combat.ending = true;
  combat.busy = true;
  setTimeout(() => {
    if (outcome === 'lost') {
      sfx.defeat();
      screen = 'defeat';
    } else if (combat.kind === 'boss') {
      run.stats.floorsCleared = run.floor;
      sfx.victory();
      screen = 'victory';
    } else {
      if (run.relics.includes('field_bandage')) healPlayer(run, 5, fx);
      const base = combat.kind === 'elite' ? run.rng.int(36, 56) : run.rng.int(18, 32);
      const gold = Math.round(base * (run.relics.includes('gold_tooth') ? 1.25 : 1));
      gainGold(gold);
      pendingReward = {
        gold, elite: combat.kind === 'elite',
        cards: rollRewardCards(run.rng, 3, combat.kind === 'elite'),
        relic: combat.kind === 'elite' ? rollRelic(run.rng, run.relics) : null,
      };
      if (pendingReward.relic) gainRelic(pendingReward.relic);
      sfx.coin();
      screen = 'reward';
    }
    combat = null;
    render();
  }, 850);
}

function tryPlayCard(handIndex, target = null) {
  if (!combat || combat.busy) return;
  const entry = combat.hand[handIndex];
  if (!entry) return;
  const def = resolveDef(entry);
  if (!canPlay(combat, entry)) { sfx.error(); toast(`Not enough Energy for ${def.name}.`); return; }
  const living = livingEnemies(combat);
  if (def.target === 'enemy' && !target) {
    if (living.length === 1) target = living[0];
    else {
      combat.selected = combat.selected === handIndex ? -1 : handIndex;
      sfx.click();
      render();
      return;
    }
  }
  if (playCard(run, combat, handIndex, target, fx)) afterCombatAction();
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function endTurn() {
  if (!combat || combat.busy || combat.over) return;
  combat.busy = true;
  combat.selected = -1;
  combat.discardPile.push(...combat.hand);
  combat.hand = [];
  fx.log('You end your turn.');
  render();
  await sleep(420);
  for (const enemy of [...combat.enemies]) {
    if (enemy.hp <= 0 || run.hp <= 0) continue;
    enemyAct(run, combat, enemy, fx);
    render();
    if (combatOutcome(run, combat)) break;
    await sleep(560);
  }
  if (!combatOutcome(run, combat)) {
    finishEnemyPhase(run, combat, fx);
    fx.log(`Turn ${combat.turn}: your move.`);
  }
  combat.busy = false;
  afterCombatAction();
}

// ---------- screens ----------
function floatersFor(key) {
  return floaters.filter((f) => f.key === key)
    .map((f) => `<div class="floater ${f.cls}">${escapeHtml(f.text)}</div>`).join('');
}

function combatHtml() {
  const living = livingEnemies(combat);
  const selectedDef = combat.selected >= 0 && combat.hand[combat.selected]
    ? resolveDef(combat.hand[combat.selected]) : null;
  const enemies = combat.enemies.map((enemy, i) => {
    const intent = enemy.hp > 0 ? intentLabel(enemy) : null;
    const targetable = selectedDef && selectedDef.target === 'enemy' && enemy.hp > 0;
    return `<div class="fighter ${enemy.boss ? 'boss' : ''} ${enemy.hp <= 0 ? 'dead' : ''}
        ${targetable ? 'targetable' : ''} ${flashKeys.has(enemy) ? 'hit' : ''}"
        ${targetable ? `data-action="enemy" data-index="${i}"` : ''}>
      ${intent ? `<div class="intent ${intent.cls}">${escapeHtml(intent.text)}</div>` : ''}
      <div class="art">${fighterArt(enemy.shape, enemy.color)}</div>
      <div class="name">${escapeHtml(enemy.name)}</div>
      <div class="ehp"><div style="width:${Math.max(0, enemy.hp / enemy.maxHp * 100)}%"></div>
        <span>${Math.max(0, enemy.hp)} / ${enemy.maxHp}</span></div>
      <div class="badges">${statusBadges(enemy.status, enemy.block)}</div>
      ${floatersFor(enemy)}
    </div>`;
  }).join('');
  const mid = (combat.hand.length - 1) / 2;
  const hand = combat.hand.map((entry, i) => cardHtml(entry, {
    rotation: (i - mid) * 4.5,
    selected: combat.selected === i,
    unplayable: !canPlay(combat, entry),
    key: i + 1,
    attrs: `data-action="card" data-index="${i}"`,
  })).join('');
  const orbs = Array.from({ length: combat.maxEnergy }, (_, i) =>
    `<span class="orb ${i < combat.energy ? '' : 'spent'}"></span>`).join('');
  return `<div class="screen">
    <div class="log">${logLines.map((l) => `<div>${escapeHtml(l)}</div>`).join('')}</div>
    <div class="arena">
      <div class="fighter ${flashKeys.has('player') ? 'hit' : ''}">
        <div class="art">${fighterArt('player', '#37506e')}</div>
        <div class="name">You, the Ember Climber</div>
        <div class="ehp"><div style="width:${Math.max(0, run.hp / run.maxHp * 100)}%"></div>
          <span>${Math.max(0, run.hp)} / ${run.maxHp}</span></div>
        <div class="badges">${statusBadges(combat.playerStatus, combat.playerBlock)}</div>
        ${floatersFor('player')}
      </div>
      ${enemies}
    </div>
    <div class="handbar">
      <div class="energy"><div class="orbs">${orbs}</div>
        <div class="enum">${combat.energy} / ${combat.maxEnergy}</div>
        <div style="color:var(--dim);font-size:13px">ENERGY</div></div>
      <div class="pile draw"><div class="stack">${combat.drawPile.length}</div>Draw pile</div>
      <div class="hand">${hand || '<div style="color:var(--dim);padding-bottom:80px">No cards in hand</div>'}</div>
      <div class="pile discard"><div class="stack">${combat.discardPile.length}</div>Discard</div>
      <button class="endturn" data-action="endturn" ${combat.busy ? 'disabled style="opacity:.5"' : ''}>
        ${combat.busy ? 'Enemy turn…' : 'End Turn'}</button>
      <div class="hint">Space: end turn · Turn ${combat.turn}</div>
    </div>
  </div>`;
}

function titleHtml() {
  return `<div class="screen" style="overflow-y:auto;padding-top:26px">
    <svg class="spire" width="150" height="120" viewBox="0 0 150 120">
      <path d="M75 4 L96 116 L54 116 Z" fill="#2c1e3a" stroke="#ffb347" stroke-width="2"/>
      <path d="M62 66 H88 M58 92 H92" stroke="#ffb347" stroke-width="2"/>
      <circle cx="75" cy="30" r="7" fill="#ff8c42"/>
      <path d="M20 116 H130" stroke="#ffb347" stroke-width="2"/>
    </svg>
    <h1 class="title">Emberdeck</h1>
    <div class="subtitle">ASHES OF THE HOLLOW SPIRE</div>
    <button class="bigbtn" data-action="start">Begin the Climb</button>
    <div style="text-align:center;color:var(--dim);margin-top:12px">Seed: ${escapeHtml(run.seed)}
      · add <span style="color:var(--ember2)">?seed=anything</span> to the URL to replay a run</div>
    <div class="howto">
      <b>How to play.</b> Climb 14 floors of the Hollow Spire and defeat Malachar, the Hollow
      Sovereign. Pick your route on the map — battles, elites, rest sites, shops and strange events.
      In combat you draw 5 cards each turn and spend <b>Energy</b> to play them. Enemies telegraph
      their next move above their heads: block the big hits, exploit <b>Vulnerable</b>, stack
      <b>Poison</b> and <b>Burn</b>, and build your deck from the cards and relics you win.
      Click a card to play it (click an enemy to aim), or use keys <b>1–9</b>; <b>Space</b> ends
      your turn. Death is permanent — but the next climb starts fresh.
    </div>
  </div>`;
}

function mapScreenHtml() {
  const reachable = reachableNodes(run.map, run.currentNodeId);
  const reachableIds = reachable.map((n) => n.id);
  return `<div class="screen"><div class="mapwrap">
    <div class="mapside">
      <h2>The Hollow Spire</h2>
      <p style="color:var(--dim);line-height:1.5;margin-bottom:14px">
        ${run.currentNodeId
          ? 'Choose your next step upward. The Sovereign waits at the summit.'
          : 'Choose where your climb begins. Every road leads to the Sovereign.'}</p>
      <div class="legend">${mapLegendHtml()}</div>
      <p style="color:var(--dim);margin-top:16px;line-height:1.5;font-size:15px">
        Elites guard relics. Rest sites heal or upgrade a card.
        Shops sell cards, relics and card removal.</p>
    </div>
    ${mapHtml(run.map, run.currentNodeId, reachableIds)}
  </div></div>`;
}

function rewardHtml() {
  const r = pendingReward;
  return `<div class="screen" style="overflow-y:auto"><div class="centerpanel">
    <h2>${r.elite ? 'Elite Vanquished' : 'Victory'}</h2>
    <div class="sub">You claim <b style="color:var(--gold)">${r.gold} gold</b>.
      ${r.relic ? `The elite's relic is yours: <b style="color:var(--gold)">${RELIC_BY_ID[r.relic].name}</b> — ${RELIC_BY_ID[r.relic].text}` : ''}
      <br>Choose a card to add to your deck, or skip.</div>
    <div class="choices">${r.cards.map((id, i) =>
      cardHtml({ id, upgraded: false }, { big: true, attrs: `data-action="reward-card" data-index="${i}"` })).join('')}
    </div>
    <button class="bigbtn" data-action="skip-reward" style="font-size:18px;padding:11px 36px">Skip — take only the gold</button>
  </div></div>`;
}

function shopHtml() {
  const item = (inner, price, sold, action, index, disabled) => `
    <div class="shopitem">${inner}
      <div class="price">${sold ? 'SOLD' : `${price} gold`}</div>
      ${sold ? '' : `<button class="chipbtn" data-action="${action}" data-index="${index}"
        ${disabled ? 'disabled style="opacity:.45"' : ''}>Buy</button>`}
    </div>`;
  return `<div class="screen" style="overflow-y:auto"><div class="centerpanel" style="max-width:1120px">
    <h2>The Ash Merchant</h2>
    <div class="sub">"Cards, relics, mending — everything a climber needs, for a price."
      You carry <b style="color:var(--gold)">${run.gold} gold</b>.</div>
    <div class="choices">
      ${shop.cards.map((c, i) => item(
        cardHtml({ id: c.id, upgraded: false }, { big: true }), c.price, c.sold,
        'shop-card', i, run.gold < c.price)).join('')}
    </div>
    <div class="choices" style="margin-top:22px">
      ${shop.relics.map((r, i) => item(relicHtml(r.id, { card: true }), r.price, r.sold,
        'shop-relic', i, run.gold < r.price)).join('')}
    </div>
    <button class="optionbtn" data-action="shop-heal" ${shop.healed || run.gold < shop.healPrice ? 'disabled' : ''}>
      Rest by the merchant's fire — heal 25 HP <small>${shop.healed ? 'Already used' : `${shop.healPrice} gold`}</small></button>
    <button class="optionbtn" data-action="shop-remove" ${shop.removed || run.gold < shop.removePrice ? 'disabled' : ''}>
      Burn a card from your deck <small>${shop.removed ? 'Already used' : `${shop.removePrice} gold — thinner decks draw their best cards more often`}</small></button>
    <button class="bigbtn" data-action="leave" style="font-size:19px;padding:12px 40px">Leave the shop</button>
  </div></div>`;
}

function restHtml() {
  const heal = Math.round(run.maxHp * 0.3);
  return `<div class="screen"><div class="centerpanel">
    <h2>Rest Site</h2>
    <div class="sub">A sheltered ledge, a small fire, and a moment to breathe
      before the next floor. Choose one:</div>
    <button class="optionbtn" data-action="rest-heal">Rest by the fire
      <small>Heal ${heal} HP (30% of max). You are at ${run.hp} / ${run.maxHp}.</small></button>
    <button class="optionbtn" data-action="rest-upgrade">Sharpen your craft
      <small>Upgrade one card in your deck permanently.</small></button>
  </div></div>`;
}

function eventHtml() {
  const ev = currentEvent;
  return `<div class="screen"><div class="centerpanel">
    <h2>${escapeHtml(ev.title)}</h2>
    <div class="sub" style="max-width:640px;margin-left:auto;margin-right:auto">${escapeHtml(ev.text)}</div>
    ${ev.result
      ? `<div class="sub" style="color:var(--ink);font-size:19px">${escapeHtml(ev.result)}</div>
         <button class="bigbtn" data-action="leave" style="font-size:19px;padding:12px 40px">Climb on</button>`
      : ev.choices.map((choice, i) => `
        <button class="optionbtn" data-action="event-choice" data-index="${i}"
          ${choice.disabled && choice.disabled() ? 'disabled' : ''}>
          ${escapeHtml(choice.label)}<small>${escapeHtml(choice.detail)}</small></button>`).join('')}
  </div></div>`;
}

function summaryHtml(won) {
  const seconds = Math.round((Date.now() - run.startedAt) / 1000);
  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  return `<div class="screen"><div class="centerpanel" style="margin-top:56px">
    <h2>${won ? 'The Spire Falls Silent' : 'The Ashes Claim You'}</h2>
    <div class="sub">${won
      ? 'Malachar crumbles into cinders, and dawn breaks over the Hollow Spire. You win!'
      : `Your climb ends on floor ${run.floor}. The spire keeps its secrets — this time.`}</div>
    <div class="summary">
      <div><b>${run.stats.floorsCleared}</b><span>FLOORS CLEARED</span></div>
      <div><b>${run.stats.slain}</b><span>ENEMIES SLAIN</span></div>
      <div><b>${run.stats.goldEarned}</b><span>GOLD EARNED</span></div>
      <div><b>${run.deck.length}</b><span>DECK SIZE</span></div>
      <div><b>${run.relics.length}</b><span>RELICS</span></div>
      <div><b>${time}</b><span>RUN TIME</span></div>
    </div>
    <button class="bigbtn" data-action="restart">Climb Again</button>
    <div style="color:var(--dim);margin-top:14px">Seed: ${escapeHtml(run.seed)}</div>
  </div></div>`;
}

function overlayHtml() {
  if (!overlay) return '';
  const titles = { deck: `Your Deck (${run.deck.length} cards)`,
    upgrade: 'Choose a card to upgrade', remove: 'Choose a card to remove' };
  const sorted = [...run.deck].sort((a, b) =>
    resolveDef(a).name.localeCompare(resolveDef(b).name));
  const cards = sorted.map((entry) => {
    const selectable = overlay === 'remove' || (overlay === 'upgrade' && !entry.upgraded);
    return cardHtml(entry, {
      mini: true,
      unplayable: overlay === 'upgrade' && entry.upgraded,
      attrs: selectable ? `data-action="pick-card" data-uid="${entry.uid}"` : '',
    });
  }).join('');
  return `<div class="overlay"><div class="box">
    <h2 style="font-variant:small-caps;letter-spacing:2px;color:#ffe3b3">${titles[overlay]}</h2>
    <div class="deckgrid" style="margin:16px 0">${cards}</div>
    <button class="chipbtn" data-action="close-overlay" style="font-size:17px;padding:9px 30px">
      ${overlay === 'deck' ? 'Close' : 'Cancel'}</button>
  </div></div>`;
}

function render() {
  if (!run) return;
  const screens = {
    title: titleHtml, map: mapScreenHtml, combat: combatHtml, reward: rewardHtml,
    shop: shopHtml, rest: restHtml, event: eventHtml,
    victory: () => summaryHtml(true), defeat: () => summaryHtml(false),
  };
  app.innerHTML = (screen === 'title' ? '' : topBarHtml(run, { muted: sfx.muted }))
    + screens[screen]() + overlayHtml()
    + (toastText ? `<div class="toast">${escapeHtml(toastText)}</div>` : '');
}

// ---------- input ----------
app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  sfx.unlock();
  if (!el) return;
  const action = el.dataset.action;
  const index = Number(el.dataset.index);
  if (action === 'start') { screen = 'map'; sfx.click(); render(); }
  else if (action === 'restart') {
    const seed = String(Math.floor(Math.random() * 1e9));
    history.replaceState(null, '', `?seed=${seed}`);
    newRun(seed); screen = 'map'; render();
  }
  else if (action === 'node') {
    const node = run.map.byId[el.dataset.id];
    if (reachableNodes(run.map, run.currentNodeId).includes(node)) enterNode(node);
  }
  else if (action === 'card') tryPlayCard(index);
  else if (action === 'enemy') {
    if (combat && combat.selected >= 0) tryPlayCard(combat.selected, combat.enemies[index]);
  }
  else if (action === 'endturn') endTurn();
  else if (action === 'reward-card') {
    const id = pendingReward.cards[index];
    addCard(id);
    pendingReward = null; screen = 'map';
    toast(`${CARD_BY_ID[id].name} added to your deck.`);
  }
  else if (action === 'skip-reward') { pendingReward = null; screen = 'map'; render(); }
  else if (action === 'shop-card') {
    const item = shop.cards[index];
    if (!item.sold && run.gold >= item.price) {
      run.gold -= item.price; item.sold = true; addCard(item.id); sfx.coin();
      toast(`${CARD_BY_ID[item.id].name} added to your deck.`);
    }
  }
  else if (action === 'shop-relic') {
    const item = shop.relics[index];
    if (!item.sold && run.gold >= item.price) {
      run.gold -= item.price; item.sold = true;
      toast(gainRelic(item.id));
    }
  }
  else if (action === 'shop-heal') {
    if (!shop.healed && run.gold >= shop.healPrice) {
      run.gold -= shop.healPrice; shop.healed = true;
      healPlayer(run, 25, fx); render();
    }
  }
  else if (action === 'shop-remove') {
    if (!shop.removed && run.gold >= shop.removePrice) { overlay = 'remove'; render(); }
  }
  else if (action === 'rest-heal') {
    healPlayer(run, Math.round(run.maxHp * 0.3), fx);
    screen = 'map'; render();
  }
  else if (action === 'rest-upgrade') { overlay = 'upgrade'; render(); }
  else if (action === 'event-choice') {
    const choice = currentEvent.choices[index];
    if (choice.disabled && choice.disabled()) return;
    currentEvent.result = choice.apply();
    if (run.hp <= 0) { screen = 'defeat'; sfx.defeat(); }
    render();
  }
  else if (action === 'leave') { screen = 'map'; shop = null; currentEvent = null; render(); }
  else if (action === 'deck') { overlay = 'deck'; render(); }
  else if (action === 'close-overlay') { overlay = null; render(); }
  else if (action === 'mute') { sfx.toggleMute(); render(); }
  else if (action === 'pick-card') {
    const uid = Number(el.dataset.uid);
    const entry = run.deck.find((c) => c.uid === uid);
    if (!entry) return;
    if (overlay === 'upgrade') {
      entry.upgraded = true; overlay = null; screen = 'map';
      toast(`${resolveDef(entry).name} — upgraded!`);
    } else if (overlay === 'remove') {
      run.deck = run.deck.filter((c) => c.uid !== uid);
      run.gold -= shop.removePrice; shop.removed = true; overlay = null;
      toast(`${CARD_BY_ID[entry.id].name} burned from your deck.`);
    }
  }
});

document.addEventListener('keydown', (event) => {
  sfx.unlock();
  const key = event.key.toLowerCase();
  if (key === 'm') { sfx.toggleMute(); render(); return; }
  if (key === 'escape') {
    if (overlay) { overlay = null; render(); }
    else if (combat && combat.selected >= 0) { combat.selected = -1; render(); }
    return;
  }
  if (key === 'd' && screen !== 'title') { overlay = overlay === 'deck' ? null : 'deck'; render(); return; }
  if (screen === 'title' && (key === ' ' || key === 'enter')) {
    event.preventDefault(); screen = 'map'; render(); return;
  }
  if (screen !== 'combat' || !combat || overlay) return;
  if (key === ' ' || key === 'enter') { event.preventDefault(); endTurn(); }
  else if (/^[1-9]$/.test(key)) tryPlayCard(Number(key) - 1);
});

// ---------- deterministic screenshot states ----------
function setupShotState(shot, seed) {
  newRun(seed);
  if (shot === 'title') { screen = 'title'; return; }
  // Mid-run state: five floors climbed, a grown deck, three relics.
  for (let step = 0; step < 5; step++) {
    const node = reachableNodes(run.map, run.currentNodeId)[step % 2 === 0 ? 0 : 1]
      || reachableNodes(run.map, run.currentNodeId)[0];
    run.currentNodeId = node.id;
    run.floor = node.floor;
    node.visited = true;
  }
  run.hp = 58; run.maxHp = 75; run.gold = 164;
  run.relics = ['ember_amulet', 'swift_boots', 'gold_tooth'];
  ['ember_jab', 'twin_fang', 'iron_wall', 'battle_cry', 'sweeping_arc', 'venom_tip']
    .forEach((id) => addCard(id, id === 'ember_jab'));
  run.stats = { slain: 9, goldEarned: 212, floorsCleared: 5 };

  if (shot === 'map') { screen = 'map'; return; }
  if (shot === 'reward') {
    pendingReward = {
      gold: 47, elite: true,
      cards: ['meteor', 'venom_coat', 'adrenaline'], relic: 'energy_crystal',
    };
    run.relics.push('energy_crystal');
    screen = 'reward';
    return;
  }
  // combat: cover shot — two enemies, telegraphed intents, a full hand.
  combat = createCombat(run, makeRng(`${seed}-shot`), 'elite', 6);
  const knight = spawnEnemy(run.rng, 'ember_knight', 0);
  knight.hp = 54; knight.status.burn = 3; knight.status.vulnerable = 2;
  knight.intent = { kind: 'attack', dmg: 7, hits: 2 };
  const imp = spawnEnemy(run.rng, 'ash_imp', 0);
  imp.hp = 19; imp.status.poison = 4;
  imp.intent = { kind: 'attack', dmg: 8 };
  combat.enemies = [knight, imp];
  combat.turn = 3;
  combat.energy = 3; combat.maxEnergy = 3;
  combat.playerBlock = 6;
  combat.playerStatus.strength = 2;
  combat.playerStatus.thorns = 3;
  const handIds = ['heavy_blow', 'ember_jab', 'sidestep', 'battle_cry', 'sweeping_arc'];
  combat.hand = handIds.map((id) => ({ uid: nextUid(), id, upgraded: id === 'ember_jab' }));
  combat.drawPile = run.deck.slice(0, 8).map((c) => ({ ...c }));
  combat.discardPile = run.deck.slice(8, 12).map((c) => ({ ...c }));
  logLines = [
    'Ember Knight attacks for 7. Blocked 6.',
    'You play Ember Jab+ — the Knight catches fire.',
    'Turn 3: your move.',
  ];
  screen = 'combat';
}

const seed = params.get('seed') || String(Math.floor(Math.random() * 1e9));
const shot = params.get('shot');
if (shot) setupShotState(shot, seed);
else { newRun(seed); screen = 'title'; }
render();

// Exposed for headless smoke tests.
window.__emberdeck = {
  get run() { return run; }, get screen() { return screen; },
  get combat() { return combat; }, enterNode, tryPlayCard, endTurn,
  counts: { cards: CARDS.length, enemies: Object.keys(ENEMIES).length },
};
