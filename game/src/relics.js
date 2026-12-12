// Relics: passive treasures from elites, shops and events. Effects are
// checked by id at the moments named in each description.

export const RELICS = [
  { id: 'ember_amulet', name: 'Ember Amulet', icon: 'flame',
    text: 'Start each combat with 1 Strength.' },
  { id: 'iron_heart', name: 'Iron Heart', icon: 'heart',
    text: 'Gain 12 Max HP and heal 12.' },
  { id: 'swift_boots', name: 'Swift Boots', icon: 'wind',
    text: 'Draw 2 extra cards on the first turn of combat.' },
  { id: 'gold_tooth', name: 'Gold Tooth', icon: 'coin',
    text: 'Gain 25% more gold from battles.' },
  { id: 'thorn_charm', name: 'Thorn Charm', icon: 'thorn',
    text: 'Start each combat with 3 Thorns.' },
  { id: 'vampire_fang', name: 'Vampire Fang', icon: 'fangs',
    text: 'Heal 2 HP whenever an enemy dies.' },
  { id: 'energy_crystal', name: 'Energy Crystal', icon: 'spark',
    text: 'Gain 1 extra Energy every turn.' },
  { id: 'whetstone', name: 'Whetstone', icon: 'sword',
    text: 'Your attacks deal 1 extra damage.' },
  { id: 'field_bandage', name: 'Field Bandage', icon: 'heart',
    text: 'Heal 5 HP after each combat.' },
  { id: 'lucky_coin', name: 'Lucky Coin', icon: 'coin',
    text: 'Shop prices are 20% lower.' },
  { id: 'poison_vial', name: 'Poison Vial', icon: 'drop',
    text: 'Enemies start combat with 3 Poison.' },
  { id: 'shield_rune', name: 'Shield Rune', icon: 'shield',
    text: 'Start each combat with 9 Block.' },
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export function rollRelic(rng, ownedIds) {
  const pool = RELICS.filter((r) => !ownedIds.includes(r.id));
  return pool.length ? rng.pick(pool).id : null;
}
