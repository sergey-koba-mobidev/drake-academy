import type { BlockType } from '../../core/types';

export const SEQ: BlockType[] = ['F', 'L', 'R'];
export const ACT: BlockType[] = ['F', 'L', 'R', 'J', 'H', 'P'];
export const LOOP: BlockType[] = [...ACT, 'repeat'];
export const SPELL: BlockType[] = [...LOOP, 'spell'];
export const LOGIC: BlockType[] = [...SPELL, 'if', 'until'];
