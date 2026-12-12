// The card pool. Effects are data: combat.js interprets these fields, so a
// new card is one row here. `up` holds the upgraded overrides (rest sites).

export const CARDS = [
  // --- starter ---
  { id: 'strike', name: 'Ember Strike', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', icon: 'sword',
    dmg: 6, text: 'Deal <b>6</b> damage.', up: { dmg: 9, text: 'Deal <b>9</b> damage.' } },
  { id: 'defend', name: 'Ashen Guard', cost: 1, type: 'skill', rarity: 'starter', target: 'self', icon: 'shield',
    block: 5, text: 'Gain <b>5</b> Block.', up: { block: 8, text: 'Gain <b>8</b> Block.' } },
  // --- common attacks ---
  { id: 'heavy_blow', name: 'Heavy Blow', cost: 2, type: 'attack', rarity: 'common', target: 'enemy', icon: 'hammer',
    dmg: 14, text: 'Deal <b>14</b> damage.', up: { dmg: 19, text: 'Deal <b>19</b> damage.' } },
  { id: 'twin_fang', name: 'Twin Fang', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'fangs',
    dmg: 4, hits: 2, text: 'Deal <b>4</b> damage twice.', up: { dmg: 6, text: 'Deal <b>6</b> damage twice.' } },
  { id: 'ember_jab', name: 'Ember Jab', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'flame',
    dmg: 5, status: { burn: 2 }, text: 'Deal <b>5</b> damage. Apply <b>2 Burn</b>.',
    up: { dmg: 7, status: { burn: 3 }, text: 'Deal <b>7</b> damage. Apply <b>3 Burn</b>.' } },
  { id: 'venom_tip', name: 'Venom Tip', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'drop',
    dmg: 4, status: { poison: 3 }, text: 'Deal <b>4</b> damage. Apply <b>3 Poison</b>.',
    up: { dmg: 6, status: { poison: 4 }, text: 'Deal <b>6</b> damage. Apply <b>4 Poison</b>.' } },
  { id: 'sunder', name: 'Sunder', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'crack',
    dmg: 7, status: { vulnerable: 2 }, text: 'Deal <b>7</b> damage. Apply <b>2 Vulnerable</b>.',
    up: { dmg: 10, text: 'Deal <b>10</b> damage. Apply <b>2 Vulnerable</b>.' } },
  { id: 'pommel', name: 'Pommel Strike', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'sword',
    dmg: 8, draw: 1, text: 'Deal <b>8</b> damage. Draw <b>1</b> card.',
    up: { dmg: 10, draw: 2, text: 'Deal <b>10</b> damage. Draw <b>2</b> cards.' } },
  { id: 'sweeping_arc', name: 'Sweeping Arc', cost: 1, type: 'attack', rarity: 'common', target: 'all', icon: 'arc',
    dmg: 6, text: 'Deal <b>6</b> damage to ALL enemies.', up: { dmg: 9, text: 'Deal <b>9</b> damage to ALL enemies.' } },
  { id: 'blade_dance', name: 'Blade Dance', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'swords',
    dmg: 3, hits: 3, text: 'Deal <b>3</b> damage 3 times.', up: { dmg: 4, text: 'Deal <b>4</b> damage 3 times.' } },
  { id: 'cinder_shield', name: 'Cinder Shield', cost: 1, type: 'skill', rarity: 'common', target: 'enemy', icon: 'shieldflame',
    block: 7, status: { burn: 2 }, text: 'Gain <b>7</b> Block. Apply <b>2 Burn</b>.',
    up: { block: 10, status: { burn: 3 }, text: 'Gain <b>10</b> Block. Apply <b>3 Burn</b>.' } },
  // --- common skills ---
  { id: 'iron_wall', name: 'Iron Wall', cost: 2, type: 'skill', rarity: 'common', target: 'self', icon: 'wall',
    block: 12, text: 'Gain <b>12</b> Block.', up: { block: 17, text: 'Gain <b>17</b> Block.' } },
  { id: 'sidestep', name: 'Sidestep', cost: 1, type: 'skill', rarity: 'common', target: 'self', icon: 'wind',
    block: 6, draw: 1, text: 'Gain <b>6</b> Block. Draw <b>1</b> card.',
    up: { block: 9, text: 'Gain <b>9</b> Block. Draw <b>1</b> card.' } },
  { id: 'focus', name: 'Kindle Focus', cost: 0, type: 'skill', rarity: 'common', target: 'self', icon: 'spark',
    energy: 1, exhaust: true, text: 'Gain <b>1</b> Energy. Exhaust.',
    up: { energy: 2, text: 'Gain <b>2</b> Energy. Exhaust.' } },
  { id: 'battle_cry', name: 'Battle Cry', cost: 1, type: 'skill', rarity: 'common', target: 'self', icon: 'horn',
    selfStatus: { strength: 2 }, exhaust: true, text: 'Gain <b>2 Strength</b>. Exhaust.',
    up: { selfStatus: { strength: 3 }, text: 'Gain <b>3 Strength</b>. Exhaust.' } },
  { id: 'hex', name: 'Hex of Frailty', cost: 1, type: 'skill', rarity: 'common', target: 'enemy', icon: 'hex',
    status: { weak: 2, vulnerable: 1 }, text: 'Apply <b>2 Weak</b> and <b>1 Vulnerable</b>.',
    up: { status: { weak: 3, vulnerable: 2 }, text: 'Apply <b>3 Weak</b> and <b>2 Vulnerable</b>.' } },
  { id: 'second_wind', name: 'Second Wind', cost: 1, type: 'skill', rarity: 'common', target: 'self', icon: 'heart',
    heal: 6, exhaust: true, text: 'Heal <b>6</b> HP. Exhaust.',
    up: { heal: 10, text: 'Heal <b>10</b> HP. Exhaust.' } },
  { id: 'deep_breath', name: 'Deep Breath', cost: 1, type: 'skill', rarity: 'common', target: 'self', icon: 'wind',
    draw: 3, exhaust: true, text: 'Draw <b>3</b> cards. Exhaust.',
    up: { draw: 4, text: 'Draw <b>4</b> cards. Exhaust.' } },
  // --- uncommon ---
  { id: 'shield_bash', name: 'Shield Bash', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: 'shield',
    special: 'blockDamage', text: 'Deal damage equal to your <b>Block</b>.',
    up: { special: 'blockDamagePlus', text: 'Deal damage equal to your <b>Block + 5</b>.' } },
  { id: 'guard_break', name: 'Guard Break', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: 'crack',
    dmg: 9, special: 'stripBlock', text: 'Remove enemy Block. Deal <b>9</b> damage.',
    up: { dmg: 13, text: 'Remove enemy Block. Deal <b>13</b> damage.' } },
  { id: 'siphon', name: 'Siphon Soul', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: 'drop',
    dmg: 7, heal: 3, text: 'Deal <b>7</b> damage. Heal <b>3</b> HP.',
    up: { dmg: 10, heal: 5, text: 'Deal <b>10</b> damage. Heal <b>5</b> HP.' } },
  { id: 'whirlwind', name: 'Ember Whirlwind', cost: 2, type: 'attack', rarity: 'uncommon', target: 'all', icon: 'arc',
    dmg: 9, draw: 1, text: 'Deal <b>9</b> damage to ALL enemies. Draw <b>1</b>.',
    up: { dmg: 13, text: 'Deal <b>13</b> damage to ALL enemies. Draw <b>1</b>.' } },
  { id: 'plague_burst', name: 'Plague Burst', cost: 2, type: 'attack', rarity: 'uncommon', target: 'all', icon: 'skull',
    status: { poison: 4, weak: 1 }, text: 'Apply <b>4 Poison</b> and <b>1 Weak</b> to ALL enemies.',
    up: { status: { poison: 6, weak: 2 }, text: 'Apply <b>6 Poison</b> and <b>2 Weak</b> to ALL enemies.' } },
  { id: 'smoke_bomb', name: 'Smoke Bomb', cost: 1, type: 'skill', rarity: 'uncommon', target: 'all', icon: 'smoke',
    status: { weak: 2 }, exhaust: true, text: 'Apply <b>2 Weak</b> to ALL enemies. Exhaust.',
    up: { status: { weak: 3 }, text: 'Apply <b>3 Weak</b> to ALL enemies. Exhaust.' } },
  { id: 'fortify', name: 'Fortify', cost: 2, type: 'skill', rarity: 'uncommon', target: 'self', icon: 'wall',
    block: 9, draw: 1, text: 'Gain <b>9</b> Block. Draw <b>1</b> card.',
    up: { block: 13, draw: 2, text: 'Gain <b>13</b> Block. Draw <b>2</b> cards.' } },
  { id: 'bloodletting', name: 'Bloodletting', cost: 0, type: 'skill', rarity: 'uncommon', target: 'self', icon: 'drop',
    loseHp: 3, energy: 2, exhaust: true, text: 'Lose <b>3</b> HP. Gain <b>2</b> Energy. Exhaust.',
    up: { loseHp: 2, energy: 3, text: 'Lose <b>2</b> HP. Gain <b>3</b> Energy. Exhaust.' } },
  { id: 'rage', name: 'Kindled Rage', cost: 0, type: 'skill', rarity: 'uncommon', target: 'self', icon: 'flame',
    selfStatus: { strength: 1 }, text: 'Gain <b>1 Strength</b>.',
    up: { selfStatus: { strength: 2 }, text: 'Gain <b>2 Strength</b>.' } },
  // --- powers ---
  { id: 'ember_heart', name: 'Ember Heart', cost: 2, type: 'power', rarity: 'uncommon', target: 'self', icon: 'heart',
    power: 'emberHeart', text: 'At the start of your turn, gain <b>1 Strength</b>.',
    up: { cost: 1, text: 'At the start of your turn, gain <b>1 Strength</b>.' } },
  { id: 'thorns_aura', name: 'Thorn Mantle', cost: 1, type: 'power', rarity: 'common', target: 'self', icon: 'thorn',
    power: 'thorns', text: 'Gain <b>4 Thorns</b>: attackers take 4 damage.',
    up: { power: 'thornsPlus', text: 'Gain <b>7 Thorns</b>: attackers take 7 damage.' } },
  { id: 'venom_coat', name: 'Venom Coat', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', icon: 'drop',
    power: 'venomCoat', text: 'Your attacks apply <b>1 Poison</b>.',
    up: { power: 'venomCoatPlus', text: 'Your attacks apply <b>2 Poison</b>.' } },
  { id: 'iron_skin', name: 'Iron Skin', cost: 2, type: 'power', rarity: 'uncommon', target: 'self', icon: 'shield',
    power: 'ironSkin', text: 'At the start of your turn, gain <b>5 Block</b>.',
    up: { power: 'ironSkinPlus', text: 'At the start of your turn, gain <b>8 Block</b>.' } },
  { id: 'pyre_sigil', name: 'Pyre Sigil', cost: 2, type: 'power', rarity: 'uncommon', target: 'self', icon: 'flame',
    power: 'pyreSigil', text: 'At the start of your turn, apply <b>2 Burn</b> to ALL enemies.',
    up: { power: 'pyreSigilPlus', text: 'At the start of your turn, apply <b>3 Burn</b> to ALL enemies.' } },
  // --- rare ---
  { id: 'execution', name: 'Execution', cost: 2, type: 'attack', rarity: 'rare', target: 'enemy', icon: 'axe',
    dmg: 18, special: 'execute', text: 'Deal <b>18</b> damage. If the enemy is below half HP, deal <b>12</b> more.',
    up: { dmg: 24, text: 'Deal <b>24</b> damage. If the enemy is below half HP, deal <b>16</b> more.' } },
  { id: 'meteor', name: 'Meteor Call', cost: 3, type: 'attack', rarity: 'rare', target: 'all', icon: 'meteor',
    dmg: 16, status: { burn: 3 }, text: 'Deal <b>16</b> damage and apply <b>3 Burn</b> to ALL enemies.',
    up: { dmg: 22, status: { burn: 4 }, text: 'Deal <b>22</b> damage and apply <b>4 Burn</b> to ALL enemies.' } },
  { id: 'dragon_breath', name: "Dragon's Breath", cost: 2, type: 'attack', rarity: 'rare', target: 'all', icon: 'flame',
    dmg: 10, status: { burn: 4 }, text: 'Deal <b>10</b> damage and apply <b>4 Burn</b> to ALL enemies.',
    up: { dmg: 14, status: { burn: 5 }, text: 'Deal <b>14</b> damage and apply <b>5 Burn</b> to ALL enemies.' } },
  { id: 'adrenaline', name: 'Adrenaline', cost: 0, type: 'skill', rarity: 'rare', target: 'self', icon: 'spark',
    energy: 2, draw: 2, exhaust: true, text: 'Gain <b>2</b> Energy. Draw <b>2</b> cards. Exhaust.',
    up: { energy: 2, draw: 3, text: 'Gain <b>2</b> Energy. Draw <b>3</b> cards. Exhaust.' } },
  { id: 'aegis', name: 'Aegis of Dawn', cost: 1, type: 'skill', rarity: 'rare', target: 'self', icon: 'shield',
    block: 15, exhaust: true, text: 'Gain <b>15</b> Block. Exhaust.',
    up: { block: 20, exhaust: false, text: 'Gain <b>20</b> Block.' } },
  { id: 'undying', name: 'Undying Will', cost: 2, type: 'power', rarity: 'rare', target: 'self', icon: 'heart',
    power: 'undying', text: 'At the start of your turn, heal <b>3</b> HP.',
    up: { power: 'undyingPlus', text: 'At the start of your turn, heal <b>5</b> HP.' } },
  { id: 'colossus_slam', name: 'Colossus Slam', cost: 3, type: 'attack', rarity: 'rare', target: 'enemy', icon: 'hammer',
    dmg: 28, status: { vulnerable: 2 }, text: 'Deal <b>28</b> damage. Apply <b>2 Vulnerable</b>.',
    up: { dmg: 36, text: 'Deal <b>36</b> damage. Apply <b>2 Vulnerable</b>.' } },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const REWARD_POOL = CARDS.filter((c) => c.rarity !== 'starter');

// A deck entry is {uid, id, upgraded}; resolveDef merges upgrade overrides.
export function resolveDef(entry) {
  const base = CARD_BY_ID[entry.id];
  if (!entry.upgraded) return base;
  return { ...base, ...base.up, name: base.name + '+' };
}

export function rollRewardCards(rng, count, eliteBonus) {
  const picks = [];
  const used = new Set();
  while (picks.length < count) {
    const rarity = rng.weighted([
      ['common', 58], ['uncommon', 32 + (eliteBonus ? 8 : 0)], ['rare', 10 + (eliteBonus ? 14 : 0)],
    ]);
    const pool = REWARD_POOL.filter((c) => c.rarity === rarity && !used.has(c.id));
    if (!pool.length) continue;
    const card = rng.pick(pool);
    used.add(card.id);
    picks.push(card.id);
  }
  return picks;
}
