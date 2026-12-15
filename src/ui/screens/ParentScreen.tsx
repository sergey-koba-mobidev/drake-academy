import { useState } from 'preact/hooks';
import { save, settings, updateSettings, selectProfile, removeProfile, setProfile, exportSave, importSave, addProfile } from '../../save/store';
import { HERO_COLORS, newProfile, type Profile } from '../../save/schema';
import { CAMPAIGN, WORLDS } from '../../content/worlds';
import { MEDALS } from '../../content/medals';
import { DRAGONS } from '../../content/dragons';
import { totalCrystals, totalStars } from '../../core/progression';
import type { Concept } from '../../core/level';
import { Btn } from '../components/common';
import { go } from '../router';
import { t } from '../../i18n';
import { startMusic, stopMusic } from '../../audio/music';
import { say } from '../../audio/voice';

const CONCEPTS: { id: Concept[]; label: string }[] = [
  { id: ['sequence', 'turns'], label: 'Sequences & turning' },
  { id: ['actions', 'power'], label: 'Actions & dragon powers' },
  { id: ['debug'], label: 'Debugging (fixing bugs)' },
  { id: ['loops', 'nested'], label: 'Loops & nested loops' },
  { id: ['spells'], label: 'Procedures (spells)' },
  { id: ['ifs', 'until'], label: 'Conditions & repeat-until' },
];

function minutes(ms: number) {
  const m = Math.round(ms / 60000);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`;
}

function ProfileProgress({ p }: { p: Profile }) {
  return (
    <div class="pp">
      <div class="pp-stats">
        <span>★ {totalStars(p)} / {CAMPAIGN.length * 3}</span>
        <span>💎 {totalCrystals(p)}</span>
        <span>🐉 {Object.keys(p.dragons).length} / {DRAGONS.length}</span>
        <span>🏅 {Object.keys(p.medals).length} / {MEDALS.length}</span>
        <span>⏱ {minutes(p.stats.playMs)}</span>
        <span>▶ {p.stats.runs} runs · {p.stats.fails} retries</span>
      </div>
      <table class="pp-worlds">
        <tbody>
          {WORLDS.map((w) => {
            const done = w.levels.filter((l) => p.levels[l.id]?.rescued).length;
            return (
              <tr>
                <td>
                  {w.icon} {w.name}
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
      <h4>Concepts</h4>
      <ul class="concepts">
        {CONCEPTS.map((c) => {
          const levels = CAMPAIGN.filter((l) => c.id.includes(l.concept));
          const done = levels.filter((l) => p.levels[l.id]?.rescued).length;
          const pct = levels.length ? Math.round((done / levels.length) * 100) : 0;
          return (
            <li>
              <span>{c.label}</span>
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
        setMsg('Save imported ✔');
      })
      .catch(() => setMsg('That file could not be read.'));
  };
  return (
    <div class="parent-screen">
      <header class="topbar">
        <Btn onClick={() => go({ name: 'title' })} label={t('back')} class="icon">
          ⬅
        </Btn>
        <div class="title">
          <b>👪 {t('parents')}</b>
          <small>Progress, settings and saves</small>
        </div>
      </header>
      <div class="parent-body">
        <section>
          <h3>Players</h3>
          {save.value.profiles.length === 0 && <p>No players yet.</p>}
          {save.value.profiles.map((p) => (
            <details open={save.value.profiles.length === 1}>
              <summary>
                <b>{p.name}</b> — ★ {totalStars(p)}
              </summary>
              <ProfileProgress p={p} />
              <div class="row-btns left">
                <input
                  value={p.name}
                  aria-label="Name"
                  onChange={(e) => setProfile({ ...p, name: (e.target as HTMLInputElement).value || p.name })}
                />
                <label class="check">
                  <input type="checkbox" checked={p.unlockAll} onChange={(e) => setProfile({ ...p, unlockAll: (e.target as HTMLInputElement).checked })} />
                  Unlock all levels
                </label>
                <button
                  class="btn danger"
                  onClick={() => {
                    if (confirm(`Reset all progress for ${p.name}?`)) setProfile({ ...newProfile(p.name, p.heroColor), id: p.id });
                  }}
                >
                  Reset progress
                </button>
                <button
                  class="btn danger"
                  onClick={() => {
                    if (confirm(`Delete ${p.name}?`)) removeProfile(p.id);
                  }}
                >
                  Delete player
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
            <input placeholder="New player name" value={newName} onInput={(e) => setNewName((e.target as HTMLInputElement).value)} />
            <button class="btn" type="submit">
              Add player
            </button>
          </form>
        </section>

        <section>
          <h3>Settings</h3>
          <label class="check">
            <input type="checkbox" checked={s.voice} onChange={(e) => updateSettings({ voice: (e.target as HTMLInputElement).checked })} />
            Spoken instructions
          </label>
          <label class="range">
            Voice speed
            <input type="range" min={0.6} max={1.3} step={0.05} value={s.voiceRate} onChange={(e) => updateSettings({ voiceRate: Number((e.target as HTMLInputElement).value) })} />
            <button class="btn mini" onClick={() => say('Hello! I am the wise owl.', true)}>
              🔊
            </button>
          </label>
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
            Music
          </label>
          <label class="check">
            <input type="checkbox" checked={s.sfx} onChange={(e) => updateSettings({ sfx: (e.target as HTMLInputElement).checked })} />
            Sound effects
          </label>
          <label class="range">
            Break reminder
            <select value={s.breakMinutes} onChange={(e) => updateSettings({ breakMinutes: Number((e.target as HTMLSelectElement).value) })}>
              <option value={0}>Off</option>
              <option value={10}>every 10 min</option>
              <option value={15}>every 15 min</option>
              <option value={20}>every 20 min</option>
              <option value={30}>every 30 min</option>
            </select>
          </label>
        </section>

        <section>
          <h3>Save file</h3>
          <p>Progress is stored on this device. Download a backup now and then, or move progress to another device.</p>
          <div class="row-btns left">
            <button class="btn" onClick={download}>
              ⬇ Export save
            </button>
            <label class="btn">
              ⬆ Import save
              <input type="file" accept="application/json" hidden onChange={(e) => (e.target as HTMLInputElement).files?.[0] && upload((e.target as HTMLInputElement).files![0])} />
            </label>
          </div>
          {msg && <p>{msg}</p>}
        </section>

        <section>
          <h3>About</h3>
          <p>
            Drake Academy teaches early coding ideas: sequences, relative turns, debugging, loops, procedures and conditions. Every block is a picture and every instruction is spoken, so no reading is needed. There are no timers, lives or game overs: a mistake keeps the program and highlights the block that went wrong.
          </p>
          <p>Version {__APP_VERSION__}</p>
        </section>
      </div>
    </div>
  );
}
