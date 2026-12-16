import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { LevelDef } from '../../core/level';
import type { BlockType, DragonId, Program } from '../../core/types';
import { parseMap } from '../../core/level';
import { programFromDsl } from '../../core/dsl';
import { run, type LoopInfo, type RunResult } from '../../core/interpreter';
import { evaluateStars } from '../../core/stars';
import { applyLevelResult, nextLevel, type Rewards } from '../../core/progression';
import { countBlocks, emptyProgram, uses } from '../../core/program';
import { DRAGONS, DRAGON_BY_ID, ELEMENT_INFO } from '../../content/dragons';
import { THEMES, worldOf, WORLDS } from '../../content/worlds';
import { Board } from '../../game/board';
import { profile, setProfile } from '../../save/store';
import { dragonUrl, itemUrl, owlUrl } from '../../art/canvas';
import { EditorState, truncateProgram } from '../editor/editorState';
import { DragGhost, Palette, ProgramRow, type RunView } from '../editor/Editor';
import { Btn, Owl, Px } from '../components/common';
import { CompanionPicker } from '../components/CompanionPicker';
import { Coach, tourDue, type CoachStep } from '../components/Coach';
import { RescueFlow } from '../components/RescueFlow';
import { go } from '../router';
import { sfx } from '../../audio/sfx';
import { stopVoice } from '../../audio/voice';
import { t } from '../../i18n';
import { dragonName, levelName, levelSay, worldName } from '../../i18n/content';

const SPEEDS = [520, 320, 150];
const SPEED_ICON = ['🐢', '🚶', '🐇'];

export function LevelScreen({ level, onExit }: { level: LevelDef; onExit?: () => void }) {
  const p = profile.value!;
  const theme = THEMES[level.world];
  const start = useMemo(() => parseMap(level.map, level.facing), [level]);
  const ed = useMemo(
    () => new EditorState(level.maxBlocks, level.spellMax, level.sensors ?? [], level.palette.includes('spell')),
    [level],
  );
  const solution = useMemo<Program | null>(
    () => (level.solution ? programFromDsl(level.solution, level.solutionSpell ?? '') : null),
    [level],
  );

  const boardEl = useRef<HTMLDivElement>(null);
  const board = useRef<Board | null>(null);
  const token = useRef(0);
  const stepper = useRef<{ res: RunResult; program: Program; i: number } | null>(null);
  const busy = useRef(false);

  const [status, setStatus] = useState<'idle' | 'running' | 'stepping' | 'ended'>('idle');
  const [runView, setRunView] = useState<RunView>({ active: null, calls: [], fail: null, loops: [] });
  // the very first level teaches the basics step by step
  const [coach, setCoach] = useState(() => level.id === 'w1-01' && tourDue('level'));
  const [owl, setOwl] = useState<string | null>(coach ? null : levelSay(level));
  const [fails, setFails] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [companion, setCompanion] = useState<DragonId | null>(level.companion ?? null);
  const [picker, setPicker] = useState(false);
  const [rescue, setRescue] = useState<Rewards | null>(null);
  const [guided, setGuided] = useState<number | null>(null);
  const [clearArmed, setClearArmed] = useState(false);
  const [crystals, setCrystals] = useState(0);

  const statusRef = useRef(status);
  statusRef.current = status;
  const locked = status === 'running' || rescue !== null;
  const powerColor = companion ? ELEMENT_INFO[DRAGON_BY_ID[companion].element].color : undefined;
  const element = companion ? DRAGON_BY_ID[companion].element : null;

  // mount: program + board
  useEffect(() => {
    ed.load(level.start ? programFromDsl(level.start, level.startSpell ?? '') : emptyProgram());
    ed.onChange = () => {
      if (statusRef.current === 'running') return;
      stepper.current = null;
      board.current?.reset(start);
      setCrystals(0);
      setStatus('idle');
      setRunView((v) => ({ ...v, fail: null, active: null, loops: [] }));
    };
    let alive = true;
    Board.create(boardEl.current!, { state: start, theme, heroColor: p.heroColor, equip: p.equip, dragon: level.dragon }).then((b) => {
      if (alive) board.current = b;
      else b.destroy();
    });
    return () => {
      alive = false;
      token.current++;
      board.current?.destroy();
      board.current = null;
      stopVoice();
    };
  }, [level]);

  const dur = () => SPEEDS[speed];

  const needsHelper = (prog: Program) => uses(prog, 'P') > 0 && !companion && (level.pickCompanion ?? false);

  function show(step: RunResult['trace'][number]) {
    setRunView({ active: step.blockId, calls: step.callIds, fail: null, loops: step.loops as LoopInfo[] });
    setCrystals(step.state.crystals);
  }

  async function play() {
    if (status === 'running') {
      token.current++;
      setStatus('idle');
      setRunView({ active: null, calls: [], fail: null, loops: [] });
      board.current?.reset(start);
      setCrystals(0);
      return;
    }
    const program = ed.program.value;
    if (!program.main.length) {
      sfx('oops');
      setOwl(t('stillTrapped'));
      return;
    }
    if (needsHelper(program)) {
      setPicker(true);
      return;
    }
    const res = run(program, start, element);
    const my = ++token.current;
    stepper.current = null;
    board.current?.reset(start);
    setCrystals(0);
    setOwl(null);
    setStatus('running');
    for (const step of res.trace) {
      if (token.current !== my || !board.current) return;
      show(step);
      await board.current.play(step, dur());
    }
    if (token.current !== my) return;
    finish(res, program);
  }

  async function stepOnce() {
    if (busy.current || status === 'running') return;
    busy.current = true;
    try {
      if (!stepper.current) {
        const program = ed.program.value;
        if (!program.main.length) return;
        if (needsHelper(program)) {
          setPicker(true);
          return;
        }
        stepper.current = { res: run(program, start, element), program, i: 0 };
        board.current?.reset(start);
        setCrystals(0);
        setOwl(null);
        setStatus('stepping');
      }
      const s = stepper.current;
      const step = s.res.trace[s.i];
      if (step && board.current) {
        show(step);
        await board.current.play(step, SPEEDS[1]);
        s.i++;
      }
      if (s.i >= s.res.trace.length) {
        stepper.current = null;
        finish(s.res, s.program);
      }
    } finally {
      busy.current = false;
    }
  }

  function finish(res: RunResult, program: Program) {
    setStatus('ended');
    const cur = profile.value!;
    if (res.outcome === 'rescue') {
      const stars = evaluateStars(level, res, program);
      const { profile: next, rewards } = applyLevelResult(cur, level, stars, program, res);
      next.stats.runs++;
      setProfile(next);
      setRunView({ active: null, calls: [], fail: null, loops: [] });
      setTimeout(() => setRescue(rewards), 500);
      return;
    }
    const next = structuredClone(cur);
    next.stats.runs++;
    next.stats.fails++;
    setProfile(next);
    setFails((f) => f + 1);
    setRunView({ active: null, calls: [], fail: res.failBlockId ?? null, loops: [] });
    sfx('oops');
    // pick the most helpful message
    const fizzle = [...res.trace].reverse().flatMap((s) => s.events).find((e) => e.type === 'fizzle');
    if (fizzle && fizzle.type === 'fizzle' && !fizzle.element && uses(program, 'P') && !companion) setOwl(t('noHelper'));
    else if (fizzle && fizzle.type === 'fizzle' && fizzle.hint) {
      const helper = DRAGONS.find((d) => d.element === fizzle.hint);
      setOwl(helper ? t('fizzleHint', { name: dragonName(helper) }) : t(`fail_${res.end ?? 'bump'}` as 'fail_bump'));
    } else if (res.outcome === 'incomplete') setOwl(t('stillTrapped'));
    else setOwl(t(`fail_${res.end ?? 'bump'}` as 'fail_bump'));
  }

  // ---- help system ----
  const hint: BlockType | null = useMemo(() => {
    if (fails < 2 || !solution || guided !== null) return null;
    const mine = ed.program.value.main;
    const sol = solution.main;
    for (let i = 0; i < sol.length; i++) if (mine[i]?.type !== sol[i].type) return sol[i].type;
    return null;
  }, [fails, ed.program.value, solution, guided]);

  async function showMe() {
    if (!solution || !board.current || status === 'running') return;
    const comp = level.companion ?? level.solutionCompanion;
    const res = run(solution, start, comp ? DRAGON_BY_ID[comp].element : null);
    setStatus('running');
    board.current.reset(start);
    await board.current.ghost(res.trace, start);
    setStatus('idle');
  }

  function buildTogether() {
    if (!solution) return;
    if (level.solutionCompanion && p.dragons[level.solutionCompanion]) setCompanion(level.solutionCompanion);
    setGuided(1);
    ed.setProgram(truncateProgram(solution, 1));
    sfx('place');
  }

  function guidedNext() {
    if (!solution || guided === null) return;
    const total = countBlocks(solution.main) + countBlocks(solution.spell);
    const k = guided + 1;
    ed.setProgram(truncateProgram(solution, k));
    sfx('place');
    if (k >= total) {
      setGuided(null);
      setOwl(t('allDoneBuild'));
    } else setGuided(k);
  }

  const world = worldOf(level);
  const next = level.world === 'custom' || level.world === 'mastery' ? undefined : nextLevel(level);
  const exit = onExit ?? (() => go({ name: 'map', world: Math.max(0, WORLDS.findIndex((w) => w.id === level.world)) }));
  const dragon = DRAGON_BY_ID[level.dragon];

  return (
    <div class="level" style={{ '--bg': theme.bg }}>
      <header class="topbar">
        <Btn onClick={exit} label={t('back')} class="icon">
          ⬅
        </Btn>
        <div class="title">
          <small>{(world && worldName(world.id, world.name)) ?? (level.world === 'mastery' ? t('mastery') : t('maker'))}</small>
          <b>{levelName(level)}</b>
        </div>
        <div class="crystal-count" aria-label="crystals">
          <Px src={itemUrl('crystal')} size={28} />
          {crystals}/{start.totalCrystals}
        </div>
        {level.palette.includes('P') && (
          <button
            class={`btn helper ${!companion && level.pickCompanion ? 'pulse' : ''}`}
            disabled={!level.pickCompanion || locked}
            onClick={() => setPicker(true)}
            aria-label={t('helper')}
            data-testid="helper"
          >
            {companion ? <Px src={dragonUrl(companion, p.dragons[companion]?.tier ?? 'child')} size={40} /> : '❓'}
            <span>{companion ? ELEMENT_INFO[DRAGON_BY_ID[companion].element].icon : t('helper')}</span>
          </button>
        )}
        <Btn onClick={() => setOwl(levelSay(level))} label={t('owl')} class="icon">
          <Px src={owlUrl()} size={36} />
        </Btn>
      </header>

      <div class="level-main">
        <div class="board-wrap">
          <div class="board" ref={boardEl} data-testid="board" />
          <div class="trapped-label">
            <Px src={dragonUrl(level.dragon, 'child', { silhouette: !p.dragons[level.dragon] })} size={32} />
            {p.dragons[level.dragon] ? dragonName(dragon) : '???'}
          </div>
        </div>

        <div class="editor-pane">
          <Palette
            ed={ed}
            palette={level.palette}
            locked={locked || guided !== null}
            hint={hint}
            powerColor={powerColor}
            onRefuse={() => {
              sfx('oops');
              setOwl(t('tooMany'));
            }}
          />
          <div class="rows">
            <ProgramRow ed={ed} row="main" run={runView} locked={locked || guided !== null} theme={theme} powerColor={powerColor} />
            {ed.hasSpell && <ProgramRow ed={ed} row="spell" run={runView} locked={locked || guided !== null} theme={theme} powerColor={powerColor} />}
          </div>
          <div class="controls">
            <Btn onClick={play} class={`big ${status === 'running' ? 'stop' : 'primary'}`} label={status === 'running' ? t('stop') : t('play')} testId="play" disabled={rescue !== null}>
              {status === 'running' ? '⏹' : '▶'}
            </Btn>
            <Btn onClick={stepOnce} label={t('step')} disabled={locked} testId="step">
              ⏯
            </Btn>
            <Btn onClick={() => setSpeed((speed + 1) % 3)} label={t('speed')}>
              {SPEED_ICON[speed]}
            </Btn>
            <Btn onClick={() => ed.undo()} label={t('undo')} disabled={locked || !ed.canUndo}>
              ↩
            </Btn>
            <Btn onClick={() => ed.backspace()} label="Delete" disabled={locked} testId="backspace">
              ⌫
            </Btn>
            <Btn
              onClick={() => {
                if (clearArmed) {
                  ed.clear();
                  sfx('remove');
                  setClearArmed(false);
                } else {
                  setClearArmed(true);
                  setTimeout(() => setClearArmed(false), 2000);
                }
              }}
              label={t('clear')}
              disabled={locked}
              class={clearArmed ? 'armed' : ''}
            >
              🗑️
            </Btn>
          </div>
          {(fails >= 4 || guided !== null) && solution && (
            <div class="help-row">
              {fails >= 4 && guided === null && (
                <Btn onClick={showMe} label={t('showMe')} class="help" disabled={locked}>
                  👻 {t('showMe')}
                </Btn>
              )}
              {fails >= 6 && guided === null && (
                <Btn onClick={buildTogether} label={t('buildTogether')} class="help" disabled={locked}>
                  🤝 {t('buildTogether')}
                </Btn>
              )}
              {guided !== null && (
                <Btn onClick={guidedNext} label="Next block" class="help pulse big">
                  ✨ +1
                </Btn>
              )}
            </div>
          )}
        </div>
      </div>

      {owl && !rescue && <Owl text={owl} onClose={() => setOwl(null)} />}
      {picker && (
        <CompanionPicker
          current={companion}
          onPick={(d) => {
            setCompanion(d);
            setPicker(false);
          }}
          onClose={() => setPicker(false)}
        />
      )}
      {rescue && (
        <RescueFlow
          level={level}
          rewards={rescue}
          onMap={exit}
          onReplay={() => {
            setRescue(null);
            setStatus('idle');
            board.current?.reset(start);
            setCrystals(0);
          }}
          onNext={next ? () => go({ name: 'level', id: next.id }) : undefined}
        />
      )}
      {coach && solution && (
        <Coach
          tour="level"
          steps={levelTour(ed, solution, () => statusRef.current === 'running')}
          onDone={() => setCoach(false)}
        />
      )}
      <DragGhost powerColor={powerColor} />
    </div>
  );
}

function levelTour(ed: EditorState, solution: Program, running: () => boolean): CoachStep[] {
  const need = countBlocks(solution.main);
  const count = () => countBlocks(ed.program.value.main);
  return [
    { target: '[data-testid=board]', text: 'tutBoard', until: 'next' },
    { target: '[data-testid=pal-F]', text: 'tutTap', until: () => count() >= 1 },
    { target: '[data-testid=row-main]', dragFrom: '[data-testid=pal-F]', text: 'tutDrag', until: () => count() >= need },
    { target: '[data-testid=play]', text: 'tutGo', until: running },
  ];
}
