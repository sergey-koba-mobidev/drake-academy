import type { LevelDef } from '../../core/level';
import { SPELL } from './palettes';

const NO_LOOP: LevelDef['palette'] = ['F', 'L', 'R', 'J', 'H', 'P', 'spell'];

export const W5: LevelDef[] = [
  {
    id: 'w5-01', world: 'w5', name: 'Magic Spell', concept: 'spells', dragon: 'zap', facing: 'E', maxBlocks: 4, spellMax: 4,
    map: ['#######', '#Hc####', '##.c###', '###.c##', '####.D#', '#######'],
    palette: NO_LOOP, par: 8, solution: 'S S S F', solutionSpell: 'F R F L',
    say: 'Welcome to the Storm Tower! Build a trick in the purple spell row. Then the scroll block casts your whole spell!',
  },
  {
    id: 'w5-02', world: 'w5', name: 'Hop Spell', concept: 'spells', dragon: 'gust', facing: 'E', maxBlocks: 5, spellMax: 3,
    map: ['###########', '#####.cO.D#', '#####c#####', '#####O#####', '#####.#####', '#H.Oc.#####', '###########'],
    palette: NO_LOOP, par: 8, solution: 'S L S R S', solutionSpell: 'F J F',
    say: 'Forward, jump, forward. That trick happens three times, with turns in between. Make it a spell!',
  },
  {
    id: 'w5-03', world: 'w5', name: 'Crystal Pockets', concept: 'spells', dragon: 'zap', facing: 'E', maxBlocks: 4, spellMax: 6,
    map: ['#######', '##ccc##', '#H...D#', '#######'],
    palette: SPELL, par: 10, solution: '3(F S) F', solutionSpell: 'L F L L F L',
    say: 'A crystal in every little pocket. Make a spell that pops in, grabs it, and comes back.',
  },
  {
    id: 'w5-04', world: 'w5', name: 'Gust Blows', concept: 'power', dragon: 'gust', facing: 'E', companion: 'gust', maxBlocks: 5, spellMax: 4,
    map: ['#########', '#HXOc####', '####X####', '####O####', '####cXOD#', '#########'],
    palette: ['F', 'L', 'R', 'P', 'spell'], par: 9, solution: 'S R S L S', solutionSpell: 'P F F F',
    say: 'Gust can blow a crate forward. If it lands in a hole, it fills the hole!',
  },
  {
    id: 'w5-05', world: 'w5', name: 'Spell Bug', concept: 'debug', dragon: 'zap', facing: 'E', maxBlocks: 4, spellMax: 4, debug: true,
    map: ['#######', '####cD#', '###.c##', '##.c###', '#Hc####', '#######'],
    palette: NO_LOOP, par: 8, solution: 'S S S F', solutionSpell: 'F L F R', start: 'S S S F', startSpell: 'F R F L',
    say: 'The spell has a bug. When you fix the spell, every cast gets fixed!',
  },
  {
    id: 'w5-06', world: 'w5', name: 'Zap the Gates', concept: 'spells', dragon: 'gust', facing: 'N', pickCompanion: true, solutionCompanion: 'zap', maxBlocks: 4, spellMax: 3,
    map: ['#######', '#S#####', '#H.Gc.#', '#####.#', '#####G#', '#####.#', '#D.Gc.#', '#######'],
    palette: SPELL, par: 7, solution: 'P R 3(S)', solutionSpell: '4(F) R',
    say: 'Gates are locked! Zap can power the switch. Then cast your spell three times.',
  },
  {
    id: 'w5-07', world: 'w5', name: 'Crate Climb', concept: 'spells', dragon: 'zap', facing: 'E', maxBlocks: 7, spellMax: 3,
    map: ['#######', '#####D#', '#####X#', '###cX.#', '###X###', '#HXc###', '#######'],
    palette: NO_LOOP, par: 10, solution: 'S L S R S L S', solutionSpell: 'H F F',
    say: 'Hit, forward, forward. Then turn. Then do the trick again!',
  },
  {
    id: 'w5-08', world: 'w5', name: 'Windy Square', concept: 'spells', dragon: 'gust', facing: 'E', companion: 'gust', maxBlocks: 2, spellMax: 4,
    map: ['#######', '#HXO.c#', '#####X#', '#####O#', '#####.#', '#DcOX.#', '#######'],
    palette: SPELL, par: 6, solution: '3(S)', solutionSpell: 'P 4(F) R',
    say: 'A spell can have a loop inside. And a loop can cast a spell!',
  },
  {
    id: 'w5-09', world: 'w5', name: 'Turn Bug', concept: 'debug', dragon: 'zap', facing: 'E', maxBlocks: 5, spellMax: 3, debug: true,
    map: ['###########', '#H.Oc.#####', '#####.#####', '#####O#####', '#####c#####', '#####.cO.D#', '###########'],
    palette: NO_LOOP, par: 8, solution: 'S R S L S', solutionSpell: 'F J F', start: 'S L S R S', startSpell: 'F J F',
    say: 'The spell is right, but the main program turns the wrong way. Find the bug!',
  },
  {
    id: 'w5-10', world: 'w5', name: 'Tower Boss', concept: 'spells', dragon: 'gust', facing: 'N', pickCompanion: true, solutionCompanion: 'zap', maxBlocks: 4, spellMax: 4,
    map: ['#######', '#S#####', '#H.Oc.#', '#####G#', '#####O#', '#####.#', '#DcO..#', '#######'],
    palette: SPELL, par: 8, solution: 'P R 3(S)', solutionSpell: 'F J F R',
    say: 'The top of the Storm Tower! Open the gate, then hop around with a spell.',
  },
];
