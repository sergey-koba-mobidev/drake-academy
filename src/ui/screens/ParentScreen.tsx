import { useState } from 'preact/hooks';
import { save, settings, updateSettings, selectProfile, removeProfile, setProfile, exportSave, importSave, addProfile } from '../../save/store';
import { HERO_COLORS, newProfile, type Profile } from '../../save/schema';
import { CAMPAIGN, WORLDS } from '../../content/worlds';
import { ACHIEVEMENTS } from '../../content/achievements';
import { levelsCompleted } from '../../content/medals';
import { DRAGONS } from '../../content/dragons';
import { totalCrystals, totalStars } from '../../core/progression';
import type { Concept } from '../../core/level';
import { Btn } from '../components/common';
import { go } from '../router';
import { t, LANGS, type Lang, type StringKey } from '../../i18n';
import { worldName } from '../../i18n/content';
import { startMusic, stopMusic } from '../../audio/music';
import { say, voiceStatus } from '../../audio/voice';
import { VoiceHelp } from '../components/VoiceHelp';

const CONCEPTS: { id: Concept[]; label: StringKey }[] = [
  { id: ['sequence', 'turns'], label: 'c_sequence' },
  { id: ['actions', 'power'], label: 'c_actions' },
  { id: ['debug'], label: 'c_debug' },
  { id: ['loops', 'nested'], label: 'c_loops' },
  { id: ['spells'], label: 'c_spells' },
  { id: ['ifs', 'until'], label: 'c_ifs' },
];

function minutes(ms: number) {
  const m = Math.round(ms / 60000);
  return m < 60 ? t('minutes', { n: m }) : t('hours', { h: Math.floor(m / 60), m: m % 60 });
}

function ProfileProgress({ p }: { p: Profile }) {
  return (
    <div class="pp">
      <div class="pp-stats">
        <span>★ {totalStars(p)} / {CAMPAIGN.length * 3}</span>
        <span>💎 {totalCrystals(p)}</span>
        <span>🐉 {Object.keys(p.dragons).length} / {DRAGONS.length}</span>
        <span>🏆 {Object.keys(p.achievements).length} / {ACHIEVEMENTS.length}</span>
        <span>✅ {levelsCompleted(p)}</span>
        <span>🛡️ {p.owned.length} · 💰 {p.wallet}</span>
        <span>⏱ {minutes(p.stats.playMs)}</span>
        <span>▶ {t('runs', { runs: p.stats.runs, fails: p.stats.fails })}</span>
      </div>
      <table class="pp-worlds">
        <tbody>
          {WORLDS.map((w) => {
            const done = w.levels.filter((l) => p.levels[l.id]?.rescued).length;
            return (
              <tr>
                <td>
                  {w.icon} {worldName(w.id, w.name)}
                </td>
                <td>
                  <progress max={w.levels.length} value={done} />
                </td>
                <td>
                  {done}/{w.levels.length}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <h4>{t('concepts')}</h4>
      <ul class="concepts">
        {CONCEPTS.map((c) => {
          const levels = CAMPAIGN.filter((l) => c.id.includes(l.concept));
          const done = levels.filter((l) => p.levels[l.id]?.rescued).length;
          const pct = levels.length ? Math.round((done / levels.length) * 100) : 0;
          return (
            <li>
              <span>{t(c.label)}</span>
              <progress max={100} value={pct} /> <small>{pct}%</small>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function ParentScreen() {
  const s = settings.value;
  const [msg, setMsg] = useState('');
  const [newName, setNewName] = useState('');
  const [help, setHelp] = useState(false);
  const download = () => {
    const blob = new Blob([exportSave()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `drake-academy-save-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const upload = (file: File) => {
    file
      .text()
      .then((txt) => {
        importSave(txt);
        setMsg(t('imported'));
      })
      .catch(() => setMsg(t('importFailed')));
  };
  return (
    <div class="parent-screen">
      <header class="topbar">
        <Btn onClick={() => go({ name: 'title' })} label={t('back')} class="icon">
          ⬅
        </Btn>
        <div class="title">
          <b>👪 {t('parents')}</b>
          <small>{t('parentsSub')}</small>
        </div>
      </header>
      <div class="parent-body">
        <section>
          <h3>{t('players')}</h3>
          {save.value.profiles.length === 0 && <p>{t('noPlayers')}</p>}
          {save.value.profiles.map((p) => (
            <details open={save.value.profiles.length === 1}>
              <summary>
                <b>{p.name}</b> — ★ {totalStars(p)}
              </summary>
              <ProfileProgress p={p} />
              <div class="row-btns left">
                <input
                  value={p.name}
                  aria-label={t('name')}
                  onChange={(e) => setProfile({ ...p, name: (e.target as HTMLInputElement).value || p.name })}
                />
                <label class="check">
                  <input type="checkbox" checked={p.unlockAll} onChange={(e) => setProfile({ ...p, unlockAll: (e.target as HTMLInputElement).checked })} />
                  {t('unlockAll')}
                </label>
                <button class="btn" onClick={() => setProfile({ ...p, tours: [] })} data-testid="tutorial-again">
                  🎓 {t('tutorialAgain')}
                </button>
                <button
                  class="btn danger"
                  onClick={() => {
                    if (confirm(t('confirmReset', { name: p.name }))) setProfile({ ...newProfile(p.name, p.heroColor), id: p.id });
                  }}
                >
                  {t('resetProgress')}
                </button>
                <button
                  class="btn danger"
                  onClick={() => {
                    if (confirm(t('confirmDelete', { name: p.name }))) removeProfile(p.id);
                  }}
                >
                  {t('deletePlayer')}
                </button>
              </div>
            </details>
          ))}
          <form
            class="row-btns left"
            onSubmit={(e) => {
              e.preventDefault();
              if (!newName.trim()) return;
              const active = save.value.activeId;
              addProfile(newProfile(newName.trim(), HERO_COLORS[save.value.profiles.length % HERO_COLORS.length]));
              selectProfile(active);
              setNewName('');
            }}
          >
            <input placeholder={t('newPlayerName')} value={newName} onInput={(e) => setNewName((e.target as HTMLInputElement).value)} />
            <button class="btn" type="submit">
              {t('addPlayer')}
            </button>
          </form>
        </section>

        <section>
          <h3>{t('settings')}</h3>
          <label class="range">
            {t('language')}
            <select value={s.lang} onChange={(e) => updateSettings({ lang: (e.target as HTMLSelectElement).value as Lang })} data-testid="lang-select">
              {LANGS.map((l) => (
                <option value={l.id}>
                  {l.flag ? `${l.flag} ` : ''}{l.label}
                </option>
              ))}
            </select>
          </label>
          <label class="check">
            <input type="checkbox" checked={s.voice} onChange={(e) => updateSettings({ voice: (e.target as HTMLInputElement).checked })} />
            {t('spoken')}
          </label>
          <label class="range">
            {t('voiceSpeed')}
            <input type="range" min={0.6} max={1.3} step={0.05} value={s.voiceRate} onChange={(e) => updateSettings({ voiceRate: Number((e.target as HTMLInputElement).value) })} />
            <button class="btn mini" onClick={() => (voiceStatus.value === 'missing' ? setHelp(true) : say(t('voiceTest'), true))}>
              🔊
            </button>
          </label>
          {voiceStatus.value === 'missing' && (
            <p class="warn">
              ⚠️ {t('noVoice')}{' '}
              <button class="btn mini" onClick={() => setHelp(true)} data-testid="voice-help-btn">
                {t('voiceHelpBtn')}
              </button>
            </p>
          )}
          {help && <VoiceHelp onClose={() => setHelp(false)} />}
          <label class="check">
            <input
              type="checkbox"
              checked={s.music}
              onChange={(e) => {
                const on = (e.target as HTMLInputElement).checked;
                updateSettings({ music: on });
                if (on) startMusic();
                else stopMusic();
              }}
            />
            {t('music')}
          </label>
          <label class="check">
            <input type="checkbox" checked={s.sfx} onChange={(e) => updateSettings({ sfx: (e.target as HTMLInputElement).checked })} />
            {t('sfx')}
          </label>
          <label class="range">
            {t('breakReminder')}
            <select value={s.breakMinutes} onChange={(e) => updateSettings({ breakMinutes: Number((e.target as HTMLSelectElement).value) })}>
              <option value={0}>{t('off')}</option>
              <option value={10}>{t('everyMin', { n: 10 })}</option>
              <option value={15}>{t('everyMin', { n: 15 })}</option>
              <option value={20}>{t('everyMin', { n: 20 })}</option>
              <option value={30}>{t('everyMin', { n: 30 })}</option>
            </select>
          </label>
        </section>

        <section>
          <h3>{t('saveFile')}</h3>
          <p>{t('saveInfo')}</p>
          <div class="row-btns left">
            <button class="btn" onClick={download}>
              ⬇ {t('exportSave')}
            </button>
            <label class="btn">
              ⬆ {t('importSave')}
              <input type="file" accept="application/json" hidden onChange={(e) => (e.target as HTMLInputElement).files?.[0] && upload((e.target as HTMLInputElement).files![0])} />
            </label>
          </div>
          {msg && <p>{msg}</p>}
        </section>

        <section>
          <h3>{t('about')}</h3>
          <p>
            {t('aboutText')}
          </p>
          <p>{t('version', { v: __APP_VERSION__ })}</p>
        </section>
      </div>
    </div>
  );
}
