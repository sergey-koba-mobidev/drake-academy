import type { LevelDef } from '../../core/level';
import { SEQ } from './palettes';

export const W1: LevelDef[] = [
  {
    id: 'w1-01', world: 'w1', name: 'Hello, Ember!', concept: 'sequence', dragon: 'ember', facing: 'E',
    map: ['#######', '#H.c.D#', '#######'],
    palette: ['F'], par: 4, solution: 'F F F F',
    say: 'A baby dragon is stuck in the ice! Tap the footprints block to walk forward. Add four, then press the green Play button.',
  },
  {
    id: 'w1-02', world: 'w1', name: 'Turn Right', concept: 'turns', dragon: 'ember', facing: 'E',
    map: ['######', '#H.c.#', '####.#', '####D#', '######'],
    palette: ['F', 'R'], par: 6, solution: 'F F F R F F',
    say: 'The turn block makes the hero turn right, on the same spot. Walk, turn, and walk down to Ember.',
  },
  {
    id: 'w1-03', world: 'w1', name: 'Turn Left', concept: 'turns', dragon: 'fern', facing: 'N',
    map: ['######', '#D.c.#', '####.#', '####H#', '######'],
    palette: SEQ, par: 6, solution: 'F F L F F F',
    say: 'Someone new is trapped in the thorns! Walk up, then turn left. Look at the little arrow to see where the hero faces.',
  },
  {
    id: 'w1-04', world: 'w1', name: 'Wiggle Path', concept: 'turns', dragon: 'ember', facing: 'E',
    map: ['######', '#H.###', '##.c.#', '####D#', '######'],
    palette: SEQ, par: 8, solution: 'F R F L F F R F',
    say: 'A wiggly path! Right, left, right. Remember: the hero turns the way he is looking.',
  },
  {
    id: 'w1-05', world: 'w1', name: 'U-Turn', concept: 'turns', dragon: 'fern', facing: 'E',
    map: ['######', '#H..c#', '####.#', '#D...#', '######'],
    palette: SEQ, par: 10, solution: 'F F F R F F R F F F',
    say: 'Go all the way around. Grab the crystal on the way!',
  },
  {
    id: 'w1-06', world: 'w1', name: 'Oops, a Bug!', concept: 'debug', dragon: 'ember', facing: 'E', debug: true,
    map: ['#######', '#H...c#', '#####.#', '#####D#', '#######'],
    palette: SEQ, par: 7, solution: 'F F F F R F F', start: 'F F F F L F F',
    say: 'Uh oh! I wrote this program, but it has a bug. Press Play to see what goes wrong, then fix one block.',
  },
  {
    id: 'w1-07', world: 'w1', name: 'Round the Rocks', concept: 'turns', dragon: 'fern', facing: 'N',
    map: ['######', '#.c..#', '#.##.#', '#H#D.#', '######'],
    palette: SEQ, par: 11, solution: 'F F R F F F R F F R F',
    say: 'Go up, around the trees, and back down to Fern.',
  },
  {
    id: 'w1-08', world: 'w1', name: 'Turn Around', concept: 'turns', dragon: 'ember', facing: 'N',
    map: ['#######', '#c.H.D#', '#######'],
    palette: SEQ, par: 9, solution: 'L F F R R F F F F',
    say: 'The crystal is behind you! Two turns make the hero turn all the way around.',
  },
  {
    id: 'w1-09', world: 'w1', name: 'Little Maze', concept: 'turns', dragon: 'fern', facing: 'E',
    map: ['######', '#H.#D#', '##.#.#', '##.c.#', '######'],
    palette: SEQ, par: 10, solution: 'F R F F L F F L F F',
    say: 'A little maze. Trace the path with your finger first, then build it!',
  },
  {
    id: 'w1-10', world: 'w1', name: 'Bug Hunt', concept: 'debug', dragon: 'fern', facing: 'E', debug: true,
    map: ['#######', '#H.c..#', '#####.#', '#D....#', '#######'],
    palette: SEQ, par: 12, solution: 'F F F F R F F R F F F F', start: 'F F F F R F F L F F F F',
    say: 'Another bug! Play it and watch where the hero bumps. Which block is wrong?',
  },
  {
    id: 'w1-11', world: 'w1', name: 'Stairs Down', concept: 'turns', dragon: 'ember', facing: 'E',
    map: ['#######', '#H.c###', '###.###', '###.c.D', '#######'],
    palette: SEQ, par: 9, solution: 'F F R F F L F F F',
    say: 'Down the stairs we go. Collect both crystals!',
  },
  {
    id: 'w1-12', world: 'w1', name: 'Meadow Boss', concept: 'sequence', dragon: 'fern', facing: 'E',
    map: ['#######', '#H..c.#', '#####.#', '#D###.#', '#.###c#', '#..c..#', '#######'],
    palette: SEQ, par: 17, solution: 'F F F F R F F F F R F F F F R F F',
    say: 'The big meadow! It is a long path. Do you notice a pattern? Forward, forward, forward, forward, turn.',
  },
];
