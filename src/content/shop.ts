import type { Slot } from '../save/schema';

export interface ShopItem {
  id: string;
  slot: Slot;
  name: string;
  price: number;
}

export const SLOTS: { id: Slot; icon: string; name: string }[] = [
  { id: 'head', icon: '⛑️', name: 'Helmets & hats' },
  { id: 'weapon', icon: '🗡️', name: 'Swords & wands' },
  { id: 'shield', icon: '🛡️', name: 'Shields' },
  { id: 'cape', icon: '🧣', name: 'Capes' },
];

export const SHOP: ShopItem[] = [
  { id: 'flower', slot: 'head', name: 'Flower', price: 8 },
  { id: 'cap', slot: 'head', name: 'Red cap', price: 15 },
  { id: 'horns', slot: 'head', name: 'Dragon horns', price: 30 },
  { id: 'helmet', slot: 'head', name: 'Iron helmet', price: 40 },
  { id: 'knight', slot: 'head', name: 'Knight helmet', price: 60 },
  { id: 'wizard', slot: 'head', name: 'Wizard hat', price: 70 },
  { id: 'crown', slot: 'head', name: 'Golden crown', price: 90 },
  { id: 'stick', slot: 'weapon', name: 'Magic stick', price: 5 },
  { id: 'woodsword', slot: 'weapon', name: 'Wooden sword', price: 15 },
  { id: 'ironsword', slot: 'weapon', name: 'Iron sword', price: 35 },
  { id: 'wand', slot: 'weapon', name: 'Star wand', price: 50 },
  { id: 'goldsword', slot: 'weapon', name: 'Golden sword', price: 70 },
  { id: 'woodshield', slot: 'shield', name: 'Wooden shield', price: 12 },
  { id: 'ironshield', slot: 'shield', name: 'Iron shield', price: 30 },
  { id: 'dragonshield', slot: 'shield', name: 'Dragon shield', price: 55 },
  { id: 'redcape', slot: 'cape', name: 'Red cape', price: 20 },
  { id: 'bluecape', slot: 'cape', name: 'Blue cape', price: 20 },
  { id: 'royalcape', slot: 'cape', name: 'Royal cape', price: 45 },
];

export const ITEM_BY_ID = Object.fromEntries(SHOP.map((i) => [i.id, i])) as Record<string, ShopItem>;
