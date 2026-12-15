import type { DragonId, Element, Tier } from '../core/types';

export type TrapKind = 'ice' | 'cage' | 'thorns' | 'rubble' | 'bubble' | 'crystal' | 'cloud' | 'shell';

export interface Stats {
  strength: number;
  speed: number;
  magic: number;
  size: number;
}

export interface DragonDef {
  id: DragonId;
  name: string;
  element: Element;
  /** short text for the Power block */
  power: string;
  trap: TrapKind;
  snack: string;
  home: string;
  /** one fun fact per tier */
  facts: [string, string, string];
  /** what the dragon says when you tap Talk, per tier */
  lines: [string, string, string];
  /** child stats; teen/adult derive from these */
  stats: Stats;
  colors: {
    body: string;
    dark: string;
    belly: string;
    wing: string;
    horn: string;
    accent: string;
    accent2: string;
  };
  legendary?: boolean;
}

export const ELEMENT_INFO: Record<Element, { label: string; icon: string; color: string }> = {
  fire: { label: 'Fire', icon: '🔥', color: '#ef7d57' },
  water: { label: 'Water', icon: '💧', color: '#41a6f6' },
  earth: { label: 'Earth', icon: '🟤', color: '#a0703c' },
  nature: { label: 'Nature', icon: '🌿', color: '#38b764' },
  stone: { label: 'Stone', icon: '🪨', color: '#8b8f9c' },
  steel: { label: 'Steel', icon: '🛡️', color: '#94b0c2' },
  obsidian: { label: 'Obsidian', icon: '🌋', color: '#5d275d' },
  ice: { label: 'Ice', icon: '❄️', color: '#9fe8ff' },
  storm: { label: 'Storm', icon: '⚡', color: '#ffcd75' },
  wind: { label: 'Wind', icon: '🌪️', color: '#b8f0d8' },
  crystal: { label: 'Crystal', icon: '💎', color: '#c77dff' },
  shadow: { label: 'Shadow', icon: '🌑', color: '#4b3a75' },
  rainbow: { label: 'Rainbow', icon: '🌈', color: '#ff77a8' },
};

export const DRAGONS: DragonDef[] = [
  {
    id: 'ember',
    name: 'Ember',
    element: 'fire',
    power: 'Melts ice blocks',
    trap: 'ice',
    snack: 'Toasted marshmallows',
    home: 'Ember Meadow',
    facts: [
      'Ember sneezes tiny sparks when happy.',
      'Teen Ember can heat a whole bath in one breath.',
      'Adult Ember lights the lanterns of the Academy every night.',
    ],
    lines: ['Rawr! Thank you for saving me!', 'Want to see my biggest flame?', 'Together we can melt any ice!'],
    stats: { strength: 3, speed: 3, magic: 2, size: 2 },
    colors: { body: '#e8552b', dark: '#a8321e', belly: '#ffcd75', wing: '#ffa154', horn: '#fff1d6', accent: '#ffe14d', accent2: '#ff8c1a' },
  },
  {
    id: 'fern',
    name: 'Fern',
    element: 'nature',
    power: 'Grows vine bridges over water',
    trap: 'thorns',
    snack: 'Fresh clover',
    home: 'Ember Meadow',
    facts: [
      'Flowers bloom wherever Fern takes a nap.',
      'Teen Fern can talk to bees.',
      'Adult Fern planted the oldest tree in the forest.',
    ],
    lines: ['Hello, friend! Smell the flowers?', 'I can grow a bridge for you!', 'The forest says thank you.'],
    stats: { strength: 2, speed: 2, magic: 4, size: 2 },
    colors: { body: '#38b764', dark: '#257953', belly: '#c6f08c', wing: '#a7f070', horn: '#f4f4d0', accent: '#ff77a8', accent2: '#ffcd75' },
  },
  {
    id: 'pebble',
    name: 'Pebble',
    element: 'stone',
    power: 'Smashes big boulders',
    trap: 'rubble',
    snack: 'Crunchy gravel cookies',
    home: 'Rocky Hills',
    facts: [
      'Pebble likes to roll down hills like a ball.',
      'Teen Pebble can carry a whole wagon of rocks.',
      'Adult Pebble is as tall as a lighthouse.',
    ],
    lines: ['Bonk! I am free!', 'Watch me smash that boulder!', 'Nothing can stop us now.'],
    stats: { strength: 4, speed: 1, magic: 1, size: 3 },
    colors: { body: '#8b8f9c', dark: '#565a68', belly: '#c2c3c7', wing: '#a9adb8', horn: '#f4f4f4', accent: '#73eff7', accent2: '#5a6988' },
  },
  {
    id: 'mudge',
    name: 'Mudge',
    element: 'earth',
    power: 'Fills holes with soil',
    trap: 'cage',
    snack: 'Carrots with dirt on',
    home: 'Rocky Hills',
    facts: [
      'Mudge loves splashing in mud puddles.',
      'Teen Mudge digs tunnels faster than a mole.',
      'Adult Mudge can raise a small hill with one stomp.',
    ],
    lines: ['Hooray, mud time!', 'Holes? I will fill them up!', 'The ground is my friend.'],
    stats: { strength: 3, speed: 2, magic: 2, size: 3 },
    colors: { body: '#a0703c', dark: '#6b4423', belly: '#e0b878', wing: '#c48b4f', horn: '#f4e4c1', accent: '#5fa04e', accent2: '#3b2414' },
  },
  {
    id: 'prism',
    name: 'Prism',
    element: 'crystal',
    power: 'Lights up dark paths',
    trap: 'crystal',
    snack: 'Sparkly rock candy',
    home: 'Crystal Caves',
    facts: [
      'Prism glows in the dark like a night light.',
      'Teen Prism makes rainbows on cave walls.',
      'Adult Prism can light up a whole mountain.',
    ],
    lines: ['Ooh, sparkly! Thank you!', 'Let me light the way!', 'Shine bright, little coder!'],
    stats: { strength: 1, speed: 3, magic: 5, size: 1 },
    colors: { body: '#c77dff', dark: '#7b3fb5', belly: '#f0d8ff', wing: '#73eff7', horn: '#ffffff', accent: '#73eff7', accent2: '#ffffff' },
  },
  {
    id: 'frost',
    name: 'Frost',
    element: 'ice',
    power: 'Freezes water into a path',
    trap: 'bubble',
    snack: 'Snow cones',
    home: 'Crystal Caves',
    facts: [
      'Frost makes snowflakes when it giggles.',
      'Teen Frost can ice-skate on its own tail.',
      'Adult Frost brings the first snow of winter.',
    ],
    lines: ['Brrr-illiant! Thanks!', 'Want to go ice skating?', 'Cool coding, my friend!'],
    stats: { strength: 2, speed: 4, magic: 3, size: 2 },
    colors: { body: '#9fe8ff', dark: '#4fa4d8', belly: '#ffffff', wing: '#d8f6ff', horn: '#ffffff', accent: '#41a6f6', accent2: '#ffffff' },
  },
  {
    id: 'rivet',
    name: 'Rivet',
    element: 'steel',
    power: 'Shield: walk over spikes',
    trap: 'cage',
    snack: 'Iron nuts and bolts',
    home: 'Iron Forge',
    facts: [
      'Rivet goes "clank clank" when it walks.',
      'Teen Rivet is shiny enough to be a mirror.',
      'Adult Rivet guards the Academy gate.',
    ],
    lines: ['Clank! Free at last!', 'My shield will keep you safe!', 'Strong as steel, kind as gold.'],
    stats: { strength: 4, speed: 2, magic: 1, size: 3 },
    colors: { body: '#94b0c2', dark: '#566c86', belly: '#d8e4ec', wing: '#b8c8d4', horn: '#ffe14d', accent: '#ffcd75', accent2: '#333c57' },
  },
  {
    id: 'onyx',
    name: 'Onyx',
    element: 'obsidian',
    power: 'Lets you walk on lava',
    trap: 'shell',
    snack: 'Spicy lava peppers',
    home: 'Iron Forge',
    facts: [
      'Onyx takes warm baths in volcanoes.',
      'Teen Onyx has scales harder than diamonds.',
      'Adult Onyx sleeps inside a sleeping volcano.',
    ],
    lines: ['Phew, it was cold in there!', 'Lava? No problem!', 'Hot feet, brave heart!'],
    stats: { strength: 4, speed: 2, magic: 3, size: 3 },
    colors: { body: '#3b2a4a', dark: '#1a1c2c', belly: '#5d275d', wing: '#b13e53', horn: '#ef7d57', accent: '#ff5a1f', accent2: '#ffcd75' },
  },
  {
    id: 'zap',
    name: 'Zap',
    element: 'storm',
    power: 'Powers switches to open gates',
    trap: 'cloud',
    snack: 'Fizzy lemon drops',
    home: 'Storm Tower',
    facts: [
      'Zap\'s fur stands up before a storm.',
      'Teen Zap can fly faster than thunder.',
      'Adult Zap paints lightning across the sky.',
    ],
    lines: ['Zzzap! Thank you!', 'Need some power? Bzzt!', 'Fast as lightning, smart as you!'],
    stats: { strength: 2, speed: 5, magic: 3, size: 2 },
    colors: { body: '#ffcd75', dark: '#d89b30', belly: '#fff6c8', wing: '#ffe14d', horn: '#ffffff', accent: '#41a6f6', accent2: '#ffffff' },
  },
  {
    id: 'gust',
    name: 'Gust',
    element: 'wind',
    power: 'Blows crates forward',
    trap: 'bubble',
    snack: 'Fluffy cotton candy',
    home: 'Storm Tower',
    facts: [
      'Gust can float like a feather.',
      'Teen Gust makes kites fly on calm days.',
      'Adult Gust can push clouds across the sky.',
    ],
    lines: ['Whoosh! Free as the wind!', 'Let me blow that crate away!', 'Up, up and away!'],
    stats: { strength: 2, speed: 4, magic: 3, size: 1 },
    colors: { body: '#b8f0d8', dark: '#5fb39a', belly: '#f4fff8', wing: '#e0fff0', horn: '#ffffff', accent: '#ffffff', accent2: '#73eff7' },
  },
  {
    id: 'umbra',
    name: 'Umbra',
    element: 'shadow',
    power: 'Walks through ghost walls',
    trap: 'crystal',
    snack: 'Midnight blueberries',
    home: 'Shadow Swamp',
    facts: [
      'Umbra is a little shy but very kind.',
      'Teen Umbra can hide in any shadow.',
      'Adult Umbra watches over dreams at night.',
    ],
    lines: ['Oh! You found me!', 'Shh... follow me through the wall.', 'Even shadows need friends.'],
    stats: { strength: 2, speed: 3, magic: 4, size: 2 },
    colors: { body: '#4b3a75', dark: '#2a1f45', belly: '#8a6fc0', wing: '#6a4fa0', horn: '#c7b8ff', accent: '#ffe14d', accent2: '#c7b8ff' },
  },
  {
    id: 'splash',
    name: 'Splash',
    element: 'water',
    power: 'Puts out fire and cools lava',
    trap: 'shell',
    snack: 'Seaweed crackers',
    home: 'Shadow Swamp',
    facts: [
      'Splash can hold its breath for an hour.',
      'Teen Splash makes the biggest waves.',
      'Adult Splash fills lakes with fresh water.',
    ],
    lines: ['Splish splash, thank you!', 'Fire? I\'ll put it out!', 'Let\'s make a wave together!'],
    stats: { strength: 3, speed: 3, magic: 3, size: 2 },
    colors: { body: '#41a6f6', dark: '#2a5fb3', belly: '#b8e4ff', wing: '#73eff7', horn: '#ffffff', accent: '#ffffff', accent2: '#29366f' },
  },
  {
    id: 'aurora',
    name: 'Aurora',
    element: 'rainbow',
    power: 'Can use every power!',
    trap: 'crystal',
    snack: 'Starlight jelly',
    home: 'Rainbow Peak',
    facts: [
      'Aurora is the legendary guardian of all dragons.',
      'Teen Aurora leaves rainbows in the sky.',
      'Adult Aurora makes the northern lights dance.',
    ],
    lines: ['You did it, hero! You saved everyone!', 'Every color is a kind of magic.', 'You are a true dragon coder!'],
    stats: { strength: 4, speed: 4, magic: 5, size: 3 },
    colors: { body: '#ff77a8', dark: '#b13e8a', belly: '#fff1a8', wing: '#73eff7', horn: '#ffffff', accent: '#ffe14d', accent2: '#a7f070' },
    legendary: true,
  },
];

export const DRAGON_BY_ID = Object.fromEntries(DRAGONS.map((d) => [d.id, d])) as Record<DragonId, DragonDef>;

export function statsFor(d: DragonDef, tier: Tier): Stats {
  const bonus = tier === 'child' ? 0 : tier === 'teen' ? 1 : 2;
  const c = (v: number) => Math.min(5, v + bonus);
  return { strength: c(d.stats.strength), speed: c(d.stats.speed), magic: c(d.stats.magic), size: Math.min(5, d.stats.size + bonus) };
}

export const HEARTS_FOR_TEEN = 3;
export const HEARTS_FOR_ADULT = 6;
