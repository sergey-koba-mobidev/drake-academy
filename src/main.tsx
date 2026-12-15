import { render } from 'preact';
import { App } from './ui/App';
import { loadSave } from './save/store';
import { unlockAudio } from './audio/sfx';
import { initPwa } from './pwa';
import './styles.css';

unlockAudio();
initPwa();
loadSave();
// prevent pinch / double-tap zoom and long-press menus inside the game
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('contextmenu', (e) => {
  if (!(e.target as HTMLElement).closest('input, textarea')) e.preventDefault();
});
render(<App />, document.getElementById('app')!);
