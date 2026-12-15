import type { LevelDef } from '../../core/level';

export const FINALE: LevelDef[] = [
  {
    id: 'finale-01', world: 'finale', name: 'Rainbow Peak', concept: 'ifs', dragon: 'aurora', facing: 'E',
    maxBlocks: 2, spellMax: 7, sensors: ['crate', 'hole', 'blocked'],
    map: ['#########', '#H.X.O.c#', '#######.#', '#D#####X#', '#.#####.#', '#..cOX..#', '#########'],
    palette: ['F', 'L', 'R', 'J', 'H', 'repeat', 'spell', 'if', 'until'],
    par: 9, solution: 'U(S)', solutionSpell: '?crate(H) ?hole(J) ?blocked(R) F',
    say: 'The legendary Aurora is trapped on Rainbow Peak! Make one super-smart spell, and cast it until you reach her.',
  },
];
