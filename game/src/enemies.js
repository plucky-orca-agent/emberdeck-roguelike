// Enemy roster. Each enemy cycles through a move pattern; the next move is
// shown to the player as an intent before it happens. Move kinds:
// attack {dmg,hits} / defend {block} / buff {strength} /
// debuff {status} / summon {id}

export const ENEMIES = {
  ash_imp: {
    name: 'Ash Imp', hp: [24, 30], color: '#e2703a', shape: 'imp', tier: 1,
    moves: [
      { kind: 'attack', dmg: 6 },
      { kind: 'debuff', status: { burn: 2 }, label: 'Kindle' },
      { kind: 'attack', dmg: 8 },
    ],
  },
  cinder_hound: {
    name: 'Cinder Hound', hp: [30, 38], color: '#c94f30', shape: 'hound', tier: 1,
    moves: [
      { kind: 'attack', dmg: 4, hits: 2 },
      { kind: 'attack', dmg: 9 },
      { kind: 'attack', dmg: 3, hits: 3 },
    ],
  },
  hollow_sentry: {
    name: 'Hollow Sentry', hp: [38, 46], color: '#7d8aa5', shape: 'sentry', tier: 1,
    moves: [
      { kind: 'defend', block: 10 },
      { kind: 'attack', dmg: 10 },
      { kind: 'attack', dmg: 7 },
      { kind: 'defend', block: 8 },
    ],
  },
  grave_acolyte: {
    name: 'Grave Acolyte', hp: [34, 42], color: '#8a6fc9', shape: 'acolyte', tier: 2,
    moves: [
      { kind: 'buff', strength: 2, label: 'Dark Rite' },
      { kind: 'attack', dmg: 8 },
      { kind: 'debuff', status: { weak: 2 }, label: 'Wither' },
      { kind: 'attack', dmg: 11 },
    ],
  },
  spore_witch: {
    name: 'Spore Witch', hp: [40, 48], color: '#5fae6e', shape: 'witch', tier: 2,
    moves: [
      { kind: 'debuff', status: { poison: 3 }, label: 'Spore Cloud' },
      { kind: 'attack', dmg: 7 },
      { kind: 'debuff', status: { weak: 1, vulnerable: 1 }, label: 'Hex' },
      { kind: 'attack', dmg: 10 },
    ],
  },
  thorn_sprite: {
    name: 'Thorn Sprite', hp: [28, 34], color: '#3f9e63', shape: 'sprite', tier: 2, thorns: 3,
    moves: [
      { kind: 'attack', dmg: 5, hits: 2 },
      { kind: 'buff', strength: 1, label: 'Grow Thorns' },
      { kind: 'attack', dmg: 8 },
    ],
  },
  rust_brute: {
    name: 'Rust Brute', hp: [58, 70], color: '#a05a2c', shape: 'brute', tier: 2,
    moves: [
      { kind: 'attack', dmg: 13 },
      { kind: 'debuff', status: { vulnerable: 2 }, label: 'Shattering Roar' },
      { kind: 'attack', dmg: 16 },
      { kind: 'defend', block: 12 },
    ],
  },
  plague_doctor: {
    name: 'Plague Doctor', hp: [48, 56], color: '#4e7d86', shape: 'doctor', tier: 3,
    moves: [
      { kind: 'debuff', status: { poison: 4 }, label: 'Miasma' },
      { kind: 'attack', dmg: 9 },
      { kind: 'defend', block: 10 },
      { kind: 'attack', dmg: 6, hits: 2 },
    ],
  },
  obsidian_golem: {
    name: 'Obsidian Golem', hp: [74, 88], color: '#4a4458', shape: 'golem', tier: 3, elite: true,
    moves: [
      { kind: 'defend', block: 16 },
      { kind: 'attack', dmg: 15 },
      { kind: 'buff', strength: 2, label: 'Harden' },
      { kind: 'attack', dmg: 19 },
    ],
  },
  ember_knight: {
    name: 'Ember Knight', hp: [68, 80], color: '#d97b2f', shape: 'knight', tier: 3, elite: true,
    moves: [
      { kind: 'attack', dmg: 7, hits: 2 },
      { kind: 'buff', strength: 2, label: 'Stoke Blade' },
      { kind: 'attack', dmg: 14 },
      { kind: 'defend', block: 12 },
    ],
  },
  hollow_sovereign: {
    name: 'Malachar, the Hollow Sovereign', hp: [156, 156], color: '#b03a5b', shape: 'sovereign',
    tier: 4, boss: true,
    moves: [
      { kind: 'attack', dmg: 13 },
      { kind: 'debuff', status: { weak: 2, vulnerable: 1 }, label: 'Decree of Ash' },
      { kind: 'attack', dmg: 7, hits: 3 },
      { kind: 'buff', strength: 3, label: 'Crown of Embers' },
      { kind: 'attack', dmg: 21 },
      { kind: 'defend', block: 18 },
    ],
  },
};

export const ENEMY_COUNT = Object.keys(ENEMIES).length; // includes the boss

// Encounter tables by depth: early floors are gentle, elites are hand-picked.
export function rollEncounter(rng, floor, kind) {
  if (kind === 'boss') return ['hollow_sovereign'];
  if (kind === 'elite') {
    return rng.chance(0.5) ? ['obsidian_golem'] : ['ember_knight'];
  }
  const early = [['ash_imp'], ['cinder_hound'], ['ash_imp', 'ash_imp'], ['hollow_sentry']];
  const mid = [
    ['grave_acolyte'], ['spore_witch'], ['thorn_sprite', 'ash_imp'],
    ['rust_brute'], ['cinder_hound', 'cinder_hound'], ['hollow_sentry', 'grave_acolyte'],
  ];
  const late = [
    ['plague_doctor'], ['rust_brute', 'ash_imp'], ['spore_witch', 'thorn_sprite'],
    ['grave_acolyte', 'grave_acolyte'], ['plague_doctor', 'cinder_hound'], ['rust_brute', 'spore_witch'],
  ];
  const table = floor <= 3 ? early : floor <= 8 ? mid : late;
  return rng.pick(table);
}

export function spawnEnemy(rng, id, floorScale) {
  const def = ENEMIES[id];
  const hp = Math.round(rng.int(def.hp[0], def.hp[1]) * (1 + floorScale));
  return {
    id, name: def.name, color: def.color, shape: def.shape,
    hp, maxHp: hp, block: 0, boss: !!def.boss, elite: !!def.elite,
    status: { strength: 0, weak: 0, vulnerable: 0, poison: 0, burn: 0, thorns: def.thorns || 0 },
    moveIndex: rng.int(0, def.moves.length - 1),
    intent: null, summonedPhase: 0,
  };
}

export function chooseIntent(enemy) {
  const def = ENEMIES[enemy.id];
  enemy.intent = def.moves[enemy.moveIndex % def.moves.length];
  enemy.moveIndex += 1;
  return enemy.intent;
}
