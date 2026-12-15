import type { LevelDef } from '../../core/level';
import { LOOP } from './palettes';

export const W3: LevelDef[] = [
  {
    id: 'w3-01', world: 'w3', name: 'Long Tunnel', concept: 'loops', dragon: 'prism', facing: 'E',
    map: ['###########', '#H.c...c.D#', '###########'],
    palette: ['F', 'repeat'], par: 2, solution: '8(F)',
    say: 'What a long tunnel! Try the new Repeat block. Put a forward block inside it, then tap the number to make it bigger.',
  },
  {
    id: 'w3-02', world: 'w3', name: 'Only Two Blocks', concept: 'loops', dragon: 'frost', facing: 'E', maxBlocks: 2,
    map: ['##########', '#Hc.c.c.D#', '##########'],
    palette: ['F', 'L', 'R', 'repeat'], par: 2, solution: '7(F)',
    say: 'Only two blocks fit this time! The Repeat block does the walking for you.',
  },
  {
    id: 'w3-03', world: 'w3', name: 'Crystal Stairs', concept: 'loops', dragon: 'prism', facing: 'E', maxBlocks: 6,
    map: ['#######', '#H.####', '##c.###', '###c.##', '####cD#', '#######'],
    palette: ['F', 'L', 'R', 'repeat'], par: 6, solution: '3(F R F L) F',
    say: 'Stairs! Forward, right, forward, left. That happens again and again. Put it inside a Repeat!',
  },
  {
    id: 'w3-04', world: 'w3', name: 'Three Sides', concept: 'loops', dragon: 'frost', facing: 'E', maxBlocks: 5,
    map: ['######', '#H..c#', '####.#', '####.#', '#D..c#', '######'],
    palette: ['F', 'L', 'R', 'repeat'], par: 5, solution: '3(F F F R)',
    say: 'Walk, walk, walk, turn. Repeat it! The hero stops as soon as he reaches the dragon.',
  },
  {
    id: 'w3-05', world: 'w3', name: 'Loop Bug', concept: 'debug', dragon: 'prism', facing: 'E', maxBlocks: 4, debug: true,
    map: ['#############', '#H.O.cO.cO.D#', '#############'],
    palette: ['F', 'J', 'repeat'], par: 4, solution: '3(F J) F', start: '2(F J) F',
    say: 'The loop does not repeat enough times. Tap the number to fix it!',
  },
  {
    id: 'w3-06', world: 'w3', name: 'Ice Loop', concept: 'loops', dragon: 'frost', facing: 'E', companion: 'ember', maxBlocks: 4,
    map: ['##########', '#HIcIcIcD#', '##########'],
    palette: LOOP, par: 4, solution: '4(P F F)',
    say: 'Melt, walk, walk. Melt, walk, walk. Ember can melt in a loop too!',
  },
  {
    id: 'w3-07', world: 'w3', name: 'Climb Up', concept: 'loops', dragon: 'prism', facing: 'E', maxBlocks: 6,
    map: ['#######', '####.D#', '###c.##', '##c.###', '#H.####', '#######'],
    palette: ['F', 'L', 'R', 'repeat'], par: 6, solution: '3(F L F R) F',
    say: 'Climb the crystal stairs up to the top.',
  },
  {
    id: 'w3-08', world: 'w3', name: 'Crate Corridor', concept: 'loops', dragon: 'frost', facing: 'E', maxBlocks: 4,
    map: ['###########', '#H.XcXcXcD#', '###########'],
    palette: ['F', 'L', 'R', 'J', 'H', 'repeat'], par: 4, solution: '4(F H F)',
    say: 'Crates everywhere! Find the pattern and repeat it.',
  },
  {
    id: 'w3-09', world: 'w3', name: 'Lights On', concept: 'power', dragon: 'prism', facing: 'E', companion: 'prism', maxBlocks: 3,
    map: ['#########', '#HKcKcKD#', '#########'],
    palette: LOOP, par: 3, solution: 'P 6(F)',
    say: 'It is too dark to walk! Prism can light up all the dark tiles. Then repeat forward.',
  },
  {
    id: 'w3-10', world: 'w3', name: 'Caves Boss', concept: 'loops', dragon: 'frost', facing: 'E', maxBlocks: 7,
    map: ['#########', '#H.c#####', '###.#####', '###..c###', '#####.###', '#####.cD#', '#########'],
    palette: ['F', 'L', 'R', 'repeat'], par: 7, solution: '3(F F R F F L)',
    say: 'Deep in the crystal caves! Big steps down. Find the pattern!',
  },
];
