import type { LevelDef } from '../../core/level';

export const W6: LevelDef[] = [
  {
    id: 'w6-01', world: 'w6', name: 'Until the End', concept: 'until', dragon: 'umbra', facing: 'E', maxBlocks: 2,
    map: ['############', '#H.c..c...D#', '############'],
    palette: ['F', 'L', 'R', 'until'], par: 2, solution: 'U(F)',
    say: 'The dragon block loop repeats until you reach the dragon. No counting needed!',
  },
  {
    id: 'w6-02', world: 'w6', name: 'Look Before You Leap', concept: 'ifs', dragon: 'splash', facing: 'E', maxBlocks: 4, sensors: ['hole'],
    map: ['#############', '#H.O.c.O..cD#', '#############'],
    palette: ['F', 'J', 'until', 'if'], par: 4, solution: 'U(?hole(J) F)',
    say: 'The eye block checks. If there is a hole in front, do what is inside. Jump only when you see a hole!',
  },
  {
    id: 'w6-03', world: 'w6', name: 'Wall Walker', concept: 'ifs', dragon: 'umbra', facing: 'E', maxBlocks: 4, sensors: ['blocked'],
    map: ['#######', '#H...c#', '#####.#', '#D###.#', '#.###.#', '#..c..#', '#######'],
    palette: ['F', 'L', 'R', 'until', 'if'], par: 4, solution: 'U(?blocked(R) F)',
    say: 'If a wall is in front, turn right. Then walk. Repeat until you find the dragon!',
  },
  {
    id: 'w6-04', world: 'w6', name: 'Color Road', concept: 'ifs', dragon: 'splash', facing: 'E', maxBlocks: 6, sensors: ['red', 'blue'],
    map: ['########', '#H.cr###', '####.###', '####bcr#', '######.#', '######D#', '########'],
    palette: ['F', 'L', 'R', 'until', 'if'], par: 6, solution: 'U(?red(R) ?blue(L) F)',
    say: 'On a red tile, turn right. On a blue tile, turn left. Tap the eye to change what it looks for.',
  },
  {
    id: 'w6-05', world: 'w6', name: 'Ghost Walls', concept: 'power', dragon: 'umbra', facing: 'E', companion: 'umbra', maxBlocks: 3,
    map: ['#########', '#HgcgcgD#', '#########'],
    palette: ['F', 'L', 'R', 'P', 'until'], par: 3, solution: 'P U(F)',
    say: 'Spooky walls! Umbra can make you walk right through ghost walls.',
  },
  {
    id: 'w6-06', world: 'w6', name: 'Left or Right?', concept: 'debug', dragon: 'splash', facing: 'N', maxBlocks: 4, sensors: ['blocked'], debug: true,
    map: ['#######', '#c...c#', '#.###.#', '#.###.#', '#.###.#', '#H#D.c#', '#######'],
    palette: ['F', 'L', 'R', 'until', 'if'], par: 4, solution: 'U(?blocked(R) F)', start: 'U(?blocked(L) F)',
    say: 'This clever program turns the wrong way at walls. Fix it!',
  },
  {
    id: 'w6-07', world: 'w6', name: 'Crate Check', concept: 'ifs', dragon: 'umbra', facing: 'E', maxBlocks: 4, sensors: ['crate'],
    map: ['############', '#H.X..XX.cD#', '############'],
    palette: ['F', 'H', 'until', 'if'], par: 4, solution: 'U(?crate(H) F)',
    say: 'If a crate is in front, hit it. Then walk.',
  },
  {
    id: 'w6-08', world: 'w6', name: 'Melt If Ice', concept: 'ifs', dragon: 'splash', facing: 'E', pickCompanion: true, solutionCompanion: 'ember', maxBlocks: 4, sensors: ['ice'],
    map: ['############', '#H.I.II.c.D#', '############'],
    palette: ['F', 'P', 'until', 'if'], par: 4, solution: 'U(?ice(P) F)',
    say: 'Ice here and there. Use your power only if you see ice!',
  },
  {
    id: 'w6-09', world: 'w6', name: 'Two Questions', concept: 'ifs', dragon: 'umbra', facing: 'E', maxBlocks: 6, sensors: ['crate', 'hole'],
    map: ['###############', '#H.X.O..X.O.cD#', '###############'],
    palette: ['F', 'J', 'H', 'until', 'if'], par: 6, solution: 'U(?crate(H) ?hole(J) F)',
    say: 'Ask two questions: is it a crate? Is it a hole?',
  },
  {
    id: 'w6-10', world: 'w6', name: 'Swamp Boss', concept: 'ifs', dragon: 'splash', facing: 'E', maxBlocks: 6, sensors: ['crate', 'blocked'],
    map: ['#######', '#H.X.c#', '#####.#', '#D###X#', '#.###.#', '#.cX..#', '#######'],
    palette: ['F', 'L', 'R', 'H', 'until', 'if'], par: 6, solution: 'U(?crate(H) ?blocked(R) F)',
    say: 'The heart of the swamp. Hit crates, turn at walls, and never give up!',
  },
];
