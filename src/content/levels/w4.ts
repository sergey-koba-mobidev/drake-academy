import type { LevelDef } from '../../core/level';
import { LOOP } from './palettes';

export const W4: LevelDef[] = [
  {
    id: 'w4-01', world: 'w4', name: 'Loop in a Loop', concept: 'nested', dragon: 'rivet', facing: 'E', maxBlocks: 4,
    map: ['#######', '#H...c#', '#####.#', '#####.#', '#####.#', '#D.c..#', '#######'],
    palette: LOOP, par: 4, solution: '3(4(F) R)',
    say: 'Each side is four steps and a turn. You can put a Repeat inside another Repeat!',
  },
  {
    id: 'w4-02', world: 'w4', name: 'Spike Square', concept: 'nested', dragon: 'onyx', facing: 'E', companion: 'rivet', maxBlocks: 5,
    map: ['#######', '#H.^.c#', '#####.#', '#####^#', '#####.#', '#D.^c.#', '#######'],
    palette: LOOP, par: 5, solution: 'P 3(4(F) R)',
    say: 'Rivet is helping! Rivet\'s steel shield lets you walk over spikes. Use it once at the start.',
  },
  {
    id: 'w4-03', world: 'w4', name: 'Choose a Friend', concept: 'power', dragon: 'rivet', facing: 'E', pickCompanion: true, solutionCompanion: 'onyx', maxBlocks: 5,
    map: ['######', '#H.Lc#', '####L#', '####.#', '#DL.c#', '######'],
    palette: LOOP, par: 5, solution: 'P 3(3(F) R)',
    say: 'Hot lava! Which dragon friend can walk on lava? Tap the helper button to choose.',
  },
  {
    id: 'w4-04', world: 'w4', name: 'Crate Square', concept: 'nested', dragon: 'onyx', facing: 'E', maxBlocks: 6,
    map: ['#######', '#H.X.c#', '#####.#', '#####X#', '#####.#', '#DcX..#', '#######'],
    palette: LOOP, par: 6, solution: '3(F H 3(F) R)',
    say: 'Every side has a crate. Forward, hit, then three steps.',
  },
  {
    id: 'w4-05', world: 'w4', name: 'Wrong Way', concept: 'debug', dragon: 'rivet', facing: 'E', maxBlocks: 4, debug: true,
    map: ['#######', '#H.c..#', '#####.#', '#####c#', '#####.#', '#D....#', '#######'],
    palette: LOOP, par: 4, solution: '3(4(F) R)', start: '3(4(F) L)',
    say: 'This loop turns the wrong way! Find the bug.',
  },
  {
    id: 'w4-06', world: 'w4', name: 'Frozen Forge', concept: 'nested', dragon: 'onyx', facing: 'E', pickCompanion: true, solutionCompanion: 'ember', maxBlocks: 5,
    map: ['#######', '#HI..c#', '#####I#', '#####.#', '#####.#', '#D.cI.#', '#######'],
    palette: LOOP, par: 5, solution: '3(P 4(F) R)',
    say: 'Ice at every corner. Who can melt ice? Choose your helper!',
  },
  {
    id: 'w4-07', world: 'w4', name: 'Two Ways', concept: 'loops', dragon: 'rivet', facing: 'E', pickCompanion: true, maxBlocks: 5,
    map: ['#######', '#H.^.c#', '#####.#', '#####^#', '#####.#', '#Dc^..#', '#######'],
    palette: LOOP, par: 5, solution: '3(F J F R)',
    say: 'You can jump the spikes, or use a shield. Both ways work!',
  },
  {
    id: 'w4-08', world: 'w4', name: 'Moat', concept: 'nested', dragon: 'onyx', facing: 'E', pickCompanion: true, solutionCompanion: 'frost', maxBlocks: 5,
    map: ['#######', '#H~..c#', '#####~#', '#####.#', '#####.#', '#D.c~.#', '#######'],
    palette: LOOP, par: 5, solution: '3(P 4(F) R)',
    say: 'Water at every corner. Who can make a path over water?',
  },
  {
    id: 'w4-09', world: 'w4', name: 'Short Steps', concept: 'debug', dragon: 'rivet', facing: 'E', maxBlocks: 4, debug: true,
    map: ['#######', '#H..c.#', '#####.#', '#####.#', '#####c#', '#D....#', '#######'],
    palette: LOOP, par: 4, solution: '3(4(F) R)', start: '3(3(F) R)',
    say: 'The inside loop is too short. Fix the number!',
  },
  {
    id: 'w4-10', world: 'w4', name: 'Forge Boss', concept: 'nested', dragon: 'onyx', facing: 'E', pickCompanion: true, solutionCompanion: 'onyx', maxBlocks: 7,
    map: ['#######', '#H.XLc#', '#####.#', '#####X#', '#####L#', '#DLXc.#', '#######'],
    palette: LOOP, par: 7, solution: 'P 3(F H 3(F) R)',
    say: 'The hottest room in the forge. Crates and lava! Pick the right helper.',
  },
];
