import type { LevelDef } from '../../core/level';
import { ACT } from './palettes';

const JUMP: LevelDef['palette'] = ['F', 'L', 'R', 'J'];
const HIT: LevelDef['palette'] = ['F', 'L', 'R', 'J', 'H'];

export const W2: LevelDef[] = [
  {
    id: 'w2-01', world: 'w2', name: 'Mind the Gap', concept: 'actions', dragon: 'pebble', facing: 'E',
    map: ['########', '#H.O.cD#', '########'],
    palette: JUMP, par: 4, solution: 'F J F F',
    say: 'A hole! The jump block hops over one tile. Jump right over the hole!',
  },
  {
    id: 'w2-02', world: 'w2', name: 'Spiky Steps', concept: 'actions', dragon: 'mudge', facing: 'E',
    map: ['#######', '#H.^c.#', '#####^#', '#####.#', '#####D#', '#######'],
    palette: JUMP, par: 6, solution: 'F J F R J F',
    say: 'Ouch, spikes! Jump over them too.',
  },
  {
    id: 'w2-03', world: 'w2', name: 'Crate Smash', concept: 'actions', dragon: 'pebble', facing: 'E',
    map: ['########', '#H.X.cD#', '########'],
    palette: HIT, par: 6, solution: 'F H F F F F',
    say: 'A wooden crate is in the way. The fist block hits whatever is in front of you. Smash it!',
  },
  {
    id: 'w2-04', world: 'w2', name: 'Ember Helps', concept: 'power', dragon: 'mudge', facing: 'E', companion: 'ember',
    map: ['######', '#H.I.#', '####c#', '####D#', '######'],
    palette: ACT, par: 7, solution: 'F P F F R F F',
    say: 'Ember came to help! The sparkle block uses your dragon friend\'s power. Ember melts the ice block in front of you.',
  },
  {
    id: 'w2-05', world: 'w2', name: 'All Together', concept: 'power', dragon: 'pebble', facing: 'E', companion: 'ember',
    map: ['########', '#HX.O.c#', '######I#', '######D#', '########'],
    palette: ACT, par: 9, solution: 'H F F J F R P F F',
    say: 'Crate, hole, and ice. Hit, jump, and power!',
  },
  {
    id: 'w2-06', world: 'w2', name: 'Spiky Bug', concept: 'debug', dragon: 'mudge', facing: 'E', debug: true,
    map: ['#######', '#H.^.c#', '#####X#', '#D....#', '#######'],
    palette: HIT, par: 12, solution: 'F J F R H F F R F F F F', start: 'F F F R H F F R F F F F',
    say: 'This program walks right into the spikes! Can you fix it?',
  },
  {
    id: 'w2-07', world: 'w2', name: 'Pebble Power', concept: 'power', dragon: 'pebble', facing: 'E', companion: 'pebble',
    map: ['#######', '#H.B.c#', '#####B#', '#####D#', '#######'],
    palette: ACT, par: 9, solution: 'F P F F F R P F F',
    say: 'Now Pebble is your helper! Pebble\'s power smashes big boulders.',
  },
  {
    id: 'w2-08', world: 'w2', name: 'Double Hole', concept: 'power', dragon: 'mudge', facing: 'E', companion: 'mudge',
    map: ['#########', '#H.OO.cD#', '#########'],
    palette: ACT, par: 6, solution: 'F P F J F F',
    say: 'Two holes! Too far to jump. Mudge can fill a hole with dirt. Fill one, then jump the other!',
  },
  {
    id: 'w2-09', world: 'w2', name: 'Rock and Box', concept: 'power', dragon: 'pebble', facing: 'E', companion: 'pebble',
    map: ['#######', '#HX.B.#', '#####c#', '#D.^..#', '#######'],
    palette: ACT, par: 13, solution: 'H F F P F F R F F R F J F',
    say: 'Hit the crate, but the boulder is too big. Who can smash boulders?',
  },
  {
    id: 'w2-10', world: 'w2', name: 'Fall Bug', concept: 'debug', dragon: 'mudge', facing: 'E', companion: 'ember', debug: true,
    map: ['#########', '#HI.O.cD#', '#########'],
    palette: ACT, par: 6, solution: 'P F F J F F', start: 'P F F F F F',
    say: 'Oh no, this hero falls into the hole. Fix the program!',
  },
  {
    id: 'w2-11', world: 'w2', name: 'Cliff Path', concept: 'actions', dragon: 'pebble', facing: 'E',
    map: ['######', '#H.c.#', '####X#', '#.O..#', '#D####', '######'],
    palette: HIT, par: 12, solution: 'F F F R H F F R F J L F',
    say: 'Along the cliff, through the crate, and over the hole!',
  },
  {
    id: 'w2-12', world: 'w2', name: 'Hills Boss', concept: 'actions', dragon: 'mudge', facing: 'E', companion: 'mudge',
    map: ['########', '#HX.^.c#', '######O#', '######.#', '#D.O..c#', '########'],
    palette: ACT, par: 13, solution: 'H F F J F R J F R F F J F',
    say: 'The top of Rocky Hills! Use everything you learned.',
  },
];
