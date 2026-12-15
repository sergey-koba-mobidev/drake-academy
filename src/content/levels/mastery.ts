import type { LevelDef } from '../../core/level';

const P1: LevelDef['palette'] = ['F', 'L', 'R', 'P'];
const P2: LevelDef['palette'] = ['F', 'L', 'R', 'J', 'H', 'P'];
const P3: LevelDef['palette'] = ['F', 'L', 'R', 'J', 'H', 'P', 'repeat'];
const P4: LevelDef['palette'] = ['F', 'L', 'R', 'J', 'H', 'P', 'repeat', 'spell'];
const P5: LevelDef['palette'] = ['F', 'L', 'R', 'J', 'H', 'P', 'repeat', 'until', 'if'];

const trial = (d: string) => `This is the trial of ${d}. Use ${d}'s power to reach the end, and ${d} will grow up into an adult dragon!`;

export const MASTERY: LevelDef[] = [
  {
    id: 'm-ember', world: 'mastery', mastery: 'ember', dragon: 'ember', companion: 'ember', name: 'Trial of Fire', concept: 'power', facing: 'E',
    map: ['######', '#HI.c#', '####I#', '#DI..#', '######'],
    palette: P1, par: 13, solution: 'P F F F R P F F R F P F F', say: trial('Ember'),
  },
  {
    id: 'm-fern', world: 'mastery', mastery: 'fern', dragon: 'fern', companion: 'fern', name: 'Trial of Leaves', concept: 'power', facing: 'E',
    map: ['######', '#H~.c#', '####~#', '####D#', '######'],
    palette: P1, par: 8, solution: 'P F F F R P F F', say: trial('Fern'),
  },
  {
    id: 'm-pebble', world: 'mastery', mastery: 'pebble', dragon: 'pebble', companion: 'pebble', name: 'Trial of Stone', concept: 'power', facing: 'E',
    map: ['########', '#HB.X.c#', '######B#', '######D#', '########'],
    palette: P2, par: 11, solution: 'P F F H F F F R P F F', say: trial('Pebble'),
  },
  {
    id: 'm-mudge', world: 'mastery', mastery: 'mudge', dragon: 'mudge', companion: 'mudge', name: 'Trial of Earth', concept: 'power', facing: 'E',
    map: ['########', '#HO.OcD#', '########'],
    palette: P1, par: 7, solution: 'P F F P F F F', say: trial('Mudge'),
  },
  {
    id: 'm-prism', world: 'mastery', mastery: 'prism', dragon: 'prism', companion: 'prism', name: 'Trial of Light', concept: 'loops', facing: 'E',
    map: ['#######', '#HKKKc#', '#####K#', '#####K#', '#DKKKK#', '#######'],
    palette: P3, par: 10, solution: 'P 4(F) R F F F R 4(F)', say: trial('Prism'),
  },
  {
    id: 'm-frost', world: 'mastery', mastery: 'frost', dragon: 'frost', companion: 'frost', name: 'Trial of Ice', concept: 'loops', facing: 'E',
    map: ['##########', '#H~c~c~cD#', '##########'],
    palette: P3, par: 4, solution: '4(P F F)', say: trial('Frost'),
  },
  {
    id: 'm-rivet', world: 'mastery', mastery: 'rivet', dragon: 'rivet', companion: 'rivet', name: 'Trial of Steel', concept: 'nested', facing: 'E',
    map: ['#######', '#H^^^c#', '#####^#', '#####^#', '#####^#', '#D^c^^#', '#######'],
    palette: P3, par: 5, solution: 'P 3(4(F) R)', say: trial('Rivet'),
  },
  {
    id: 'm-onyx', world: 'mastery', mastery: 'onyx', dragon: 'onyx', companion: 'onyx', name: 'Trial of Lava', concept: 'loops', facing: 'E',
    map: ['#######', '#HLLLc#', '#####L#', '#DLcLL#', '#######'],
    palette: P3, par: 9, solution: 'P 4(F) R F F R 4(F)', say: trial('Onyx'),
  },
  {
    id: 'm-zap', world: 'mastery', mastery: 'zap', dragon: 'zap', companion: 'zap', name: 'Trial of Storms', concept: 'power', facing: 'W',
    map: ['##########', '#SHGcGcGD#', '##########'],
    palette: P4, par: 5, solution: 'P R R 6(F)', say: trial('Zap'),
  },
  {
    id: 'm-gust', world: 'mastery', mastery: 'gust', dragon: 'gust', companion: 'gust', name: 'Trial of Wind', concept: 'loops', facing: 'E',
    map: ['##########', '#HXOcXOcD#', '##########'],
    palette: P4, par: 5, solution: '2(P 3(F)) F', say: trial('Gust'),
  },
  {
    id: 'm-umbra', world: 'mastery', mastery: 'umbra', dragon: 'umbra', companion: 'umbra', name: 'Trial of Shadows', concept: 'ifs', facing: 'E', sensors: ['blocked'],
    map: ['#######', '#Hg..c#', '#####g#', '#D###.#', '#.###.#', '#.gc..#', '#######'],
    palette: P5, par: 5, solution: 'P U(?blocked(R) F)', say: trial('Umbra'),
  },
  {
    id: 'm-splash', world: 'mastery', mastery: 'splash', dragon: 'splash', companion: 'splash', name: 'Trial of Water', concept: 'power', facing: 'E',
    map: ['#######', '#HF.Lc#', '#####F#', '#####D#', '#######'],
    palette: P3, par: 8, solution: '2(P F F) R P F F', say: trial('Splash'),
  },
];
