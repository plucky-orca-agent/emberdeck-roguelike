// Turn-based card combat rules. Pure state transitions: rendering and sound
// happen through the `fx` callbacks supplied by main.js.

import { resolveDef } from './cards.js';
import { rollEncounter, spawnEnemy, chooseIntent } from './enemies.js';

const noopFx = { floater() {}, log() {}, sound() {}, flash() {} };

export function createCombat(run, rng, kind, floor) {
  const ids = rollEncounter(rng, floor, kind);
  const scale = kind === 'boss' ? 0 : Math.max(0, (floor - 4)) * 0.035;
  const enemies = ids.map((id) => spawnEnemy(rng, id, scale));
  const combat = {
    kind, floor, rng, enemies, turn: 0, over: null,
    drawPile: rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 0, maxEnergy: 3 + (run.relics.includes('energy_crystal') ? 1 : 0),
    playerBlock: 0,
    playerStatus: { strength: 0, weak: 0, vulnerable: 0, poison: 0, burn: 0, thorns: 0 },
    powers: [], selected: -1, busy: false,
  };
  if (run.relics.includes('ember_amulet')) combat.playerStatus.strength += 1;
  if (run.relics.includes('thorn_charm')) combat.playerStatus.thorns += 3;
  if (run.relics.includes('shield_rune')) combat.playerBlock += 9;
  if (run.relics.includes('poison_vial')) enemies.forEach((e) => { e.status.poison += 3; });
  enemies.forEach(chooseIntent);
  return combat;
}

export function livingEnemies(combat) {
  return combat.enemies.filter((e) => e.hp > 0);
}

export function drawCards(combat, count, fx = noopFx) {
  for (let i = 0; i < count; i++) {
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) return;
      combat.drawPile = combat.rng.shuffle(combat.discardPile);
      combat.discardPile = [];
      fx.log('Discard pile reshuffled into the draw pile.');
    }
    if (combat.hand.length >= 10) return;
    combat.hand.push(combat.drawPile.pop());
  }
}

function applyStatus(target, status, fx, key) {
  for (const [name, amount] of Object.entries(status || {})) {
    target.status[name] = (target.status[name] || 0) + amount;
    fx.floater(key, `${name} +${amount}`, name === 'strength' ? 'heal' : 'hurt');
  }
}

export function damageEnemy(run, combat, enemy, raw, fx = noopFx, opts = {}) {
  if (enemy.hp <= 0) return 0;
  let dmg = Math.max(0, Math.floor(raw));
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  dmg -= blocked;
  enemy.hp -= dmg;
  fx.flash(enemy);
  fx.floater(enemy, blocked && !dmg ? `Blocked ${blocked}` : `-${dmg}`, blocked && !dmg ? 'block' : 'hurt');
  fx.sound('hit');
  if (enemy.hp <= 0) {
    run.stats.slain += 1;
    fx.log(`${enemy.name} is destroyed.`);
    fx.sound('death');
    if (run.relics.includes('vampire_fang')) healPlayer(run, 2, fx);
  } else if (enemy.boss) {
    maybeSummonAdds(run, combat, enemy, fx);
  }
  if (!opts.noThorns && enemy.status.thorns > 0 && dmg > 0) {
    damagePlayer(run, combat, enemy.status.thorns, fx, { thorns: true });
  }
  return dmg;
}

function maybeSummonAdds(run, combat, boss, fx) {
  const frac = boss.hp / boss.maxHp;
  const phase = frac <= 0.33 ? 2 : frac <= 0.66 ? 1 : 0;
  if (phase > boss.summonedPhase && livingEnemies(combat).length < 3) {
    boss.summonedPhase = phase;
    const imp = spawnEnemy(combat.rng, 'ash_imp', 0.4);
    chooseIntent(imp);
    combat.enemies.push(imp);
    fx.log(`${boss.name} calls an Ash Imp from the cinders!`);
  }
}

export function damagePlayer(run, combat, raw, fx = noopFx, opts = {}) {
  let dmg = Math.max(0, Math.floor(raw));
  if (!opts.ignoreBlock) {
    const blocked = Math.min(combat.playerBlock, dmg);
    combat.playerBlock -= blocked;
    dmg -= blocked;
    if (blocked) fx.floater('player', `Blocked ${blocked}`, 'block');
  }
  if (dmg > 0) {
    run.hp -= dmg;
    fx.floater('player', `-${dmg}`, 'hurt');
    fx.sound('hurt');
    fx.flash('player');
  }
  return dmg;
}

export function healPlayer(run, amount, fx = noopFx) {
  const healed = Math.min(run.maxHp - run.hp, amount);
  if (healed > 0) {
    run.hp += healed;
    fx.floater('player', `+${healed}`, 'heal');
    fx.sound('heal');
  }
  return healed;
}

// Attack damage after Strength / Weak / Vulnerable / Whetstone.
function attackDamage(run, combat, base, target) {
  let dmg = base + combat.playerStatus.strength + (run.relics.includes('whetstone') ? 1 : 0);
  if (combat.playerStatus.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (target.status.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

export function canPlay(combat, entry) {
  return resolveDef(entry).cost <= combat.energy && !combat.over && !combat.busy;
}

export function playCard(run, combat, handIndex, target, fx = noopFx) {
  const entry = combat.hand[handIndex];
  if (!entry) return false;
  const def = resolveDef(entry);
  if (def.cost > combat.energy) { fx.sound('error'); return false; }
  const targets = def.target === 'all' ? livingEnemies(combat)
    : def.target === 'enemy' ? [target].filter((t) => t && t.hp > 0) : [];
  if (def.target === 'enemy' && !targets.length) return false;

  combat.energy -= def.cost;
  combat.hand.splice(handIndex, 1);
  combat.selected = -1;
  fx.sound(def.type === 'power' ? 'power' : 'play');
  fx.log(`You play ${def.name}.`);

  if (def.loseHp) damagePlayer(run, combat, def.loseHp, fx, { ignoreBlock: true });
  if (def.special === 'stripBlock') targets.forEach((t) => { t.block = 0; });

  if (def.dmg !== undefined || def.special?.startsWith('blockDamage') || def.special === 'execute') {
    for (const enemy of targets) {
      const hits = def.hits || 1;
      for (let h = 0; h < hits && enemy.hp > 0; h++) {
        let base = def.dmg || 0;
        if (def.special === 'blockDamage') base = combat.playerBlock;
        if (def.special === 'blockDamagePlus') base = combat.playerBlock + 5;
        if (def.special === 'execute' && enemy.hp < enemy.maxHp / 2) base += entry.upgraded ? 16 : 12;
        damageEnemy(run, combat, enemy, attackDamage(run, combat, base, enemy), fx);
      }
      if (combat.powers.includes('venomCoat')) applyStatus(enemy, { poison: 1 }, fx, enemy);
      if (combat.powers.includes('venomCoatPlus')) applyStatus(enemy, { poison: 2 }, fx, enemy);
    }
  }
  if (def.status) targets.forEach((t) => { if (t.hp > 0) applyStatus(t, def.status, fx, t); });
  if (def.block) {
    combat.playerBlock += def.block;
    fx.floater('player', `+${def.block} Block`, 'block');
    fx.sound('block');
  }
  if (def.selfStatus) applyStatus({ status: combat.playerStatus }, def.selfStatus, fx, 'player');
  if (def.energy) combat.energy += def.energy;
  if (def.heal) healPlayer(run, def.heal, fx);
  if (def.power) {
    if (def.power === 'thorns') combat.playerStatus.thorns += 4;
    else if (def.power === 'thornsPlus') combat.playerStatus.thorns += 7;
    else combat.powers.push(def.power);
  }
  if (def.draw) drawCards(combat, def.draw, fx);

  if (def.exhaust || def.type === 'power') combat.exhaustPile.push(entry);
  else combat.discardPile.push(entry);
  return true;
}

function tickDamageOverTime(run, combat, holder, key, fx) {
  const status = key === 'player' ? combat.playerStatus : holder.status;
  if (status.poison > 0) {
    fx.log(`${key === 'player' ? 'You take' : holder.name + ' takes'} ${status.poison} poison damage.`);
    if (key === 'player') damagePlayer(run, combat, status.poison, fx, { ignoreBlock: true });
    else damageEnemy(run, combat, holder, status.poison, fx, { noThorns: true });
    status.poison -= 1;
  }
  const alive = key === 'player' ? run.hp > 0 : holder.hp > 0;
  if (alive && status.burn > 0) {
    fx.log(`${key === 'player' ? 'You burn for' : holder.name + ' burns for'} ${status.burn}.`);
    if (key === 'player') damagePlayer(run, combat, status.burn, fx, { ignoreBlock: true });
    else damageEnemy(run, combat, holder, status.burn, fx, { noThorns: true });
    status.burn = Math.max(0, status.burn - 1);
  }
}

export function startPlayerTurn(run, combat, fx = noopFx) {
  combat.turn += 1;
  combat.playerBlock = combat.turn === 1 ? combat.playerBlock : 0;
  combat.energy = combat.maxEnergy;
  tickDamageOverTime(run, combat, null, 'player', fx);
  if (run.hp <= 0) return;
  for (const power of combat.powers) {
    if (power === 'emberHeart') combat.playerStatus.strength += 1;
    if (power === 'ironSkin') combat.playerBlock += 5;
    if (power === 'ironSkinPlus') combat.playerBlock += 8;
    if (power === 'undying') healPlayer(run, 3, fx);
    if (power === 'undyingPlus') healPlayer(run, 5, fx);
    if (power === 'pyreSigil') livingEnemies(combat).forEach((e) => applyStatus(e, { burn: 2 }, fx, e));
    if (power === 'pyreSigilPlus') livingEnemies(combat).forEach((e) => applyStatus(e, { burn: 3 }, fx, e));
  }
  const bonusDraw = combat.turn === 1 && run.relics.includes('swift_boots') ? 2 : 0;
  drawCards(combat, 5 + bonusDraw, fx);
  livingEnemies(combat).forEach(chooseIntent);
}

// One enemy acts on its telegraphed intent. main.js calls these in sequence
// with pauses so the player can follow the enemy phase.
export function enemyAct(run, combat, enemy, fx = noopFx) {
  if (enemy.hp <= 0 || run.hp <= 0) return;
  enemy.block = 0;
  tickDamageOverTime(run, combat, enemy, enemy, fx);
  if (enemy.hp <= 0) return;
  const move = enemy.intent;
  if (!move) return;
  if (move.kind === 'attack') {
    const hits = move.hits || 1;
    for (let h = 0; h < hits && run.hp > 0; h++) {
      let dmg = move.dmg + enemy.status.strength;
      if (enemy.status.weak > 0) dmg = Math.floor(dmg * 0.75);
      if (combat.playerStatus.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
      fx.log(`${enemy.name} attacks for ${dmg}.`);
      damagePlayer(run, combat, dmg, fx);
      if (combat.playerStatus.thorns > 0 && enemy.hp > 0) {
        damageEnemy(run, combat, enemy, combat.playerStatus.thorns, fx, { noThorns: true });
      }
    }
  } else if (move.kind === 'defend') {
    enemy.block += move.block;
    fx.floater(enemy, `+${move.block} Block`, 'block');
    fx.log(`${enemy.name} braces behind ${move.block} Block.`);
    fx.sound('block');
  } else if (move.kind === 'buff') {
    applyStatus(enemy, { strength: move.strength }, fx, enemy);
    fx.log(`${enemy.name} uses ${move.label || 'a buff'} (+${move.strength} Strength).`);
    fx.sound('power');
  } else if (move.kind === 'debuff') {
    applyStatus({ status: combat.playerStatus }, move.status, fx, 'player');
    fx.log(`${enemy.name} uses ${move.label || 'a hex'} on you.`);
    fx.sound('power');
  }
  if (enemy.status.weak > 0) enemy.status.weak -= 1;
  if (enemy.status.vulnerable > 0) enemy.status.vulnerable -= 1;
}

export function finishEnemyPhase(run, combat, fx = noopFx) {
  combat.discardPile.push(...combat.hand);
  combat.hand = [];
  if (combat.playerStatus.weak > 0) combat.playerStatus.weak -= 1;
  if (combat.playerStatus.vulnerable > 0) combat.playerStatus.vulnerable -= 1;
  if (run.hp > 0 && livingEnemies(combat).length) startPlayerTurn(run, combat, fx);
}

export function combatOutcome(run, combat) {
  if (run.hp <= 0) return 'lost';
  if (!livingEnemies(combat).length) return 'won';
  return null;
}
