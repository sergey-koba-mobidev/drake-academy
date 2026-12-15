import { t } from '../../i18n';
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { owlUrl } from '../../art/canvas';
import { say, speaking } from '../../audio/voice';
import { sfx } from '../../audio/sfx';

export function Px({ src, size, alt = '', class: cls = '' }: { src: string; size: number; alt?: string; class?: string }) {
  return <img class={`px ${cls}`} src={src} width={size} height={size} alt={alt} draggable={false} />;
}

export function Btn(props: {
  onClick: () => void;
  children: ComponentChildren;
  class?: string;
  disabled?: boolean;
  label?: string;
  testId?: string;
}) {
  return (
    <button
      class={`btn ${props.class ?? ''}`}
      disabled={props.disabled}
      aria-label={props.label}
      title={props.label}
      data-testid={props.testId}
      onClick={() => {
        sfx('click');
        props.onClick();
      }}
    >
      {props.children}
    </button>
  );
}

export function Stars({ n, of = 3, size = 'm' }: { n: number; of?: number; size?: 's' | 'm' | 'l' }) {
  return (
    <span class={`stars stars-${size}`} aria-label={`★ ${n}/${of}`}>
      {Array.from({ length: of }, (_, i) => (
        <span class={i < n ? 'star on' : 'star'}>★</span>
      ))}
    </span>
  );
}

export function Modal({ children, onClose, class: cls = '' }: { children: ComponentChildren; onClose?: () => void; class?: string }) {
  return (
    <div class="modal-back" onClick={(e) => e.target === e.currentTarget && onClose?.()}>
      <div class={`modal ${cls}`}>{children}</div>
    </div>
  );
}

/** The wise owl with a speech bubble that also speaks the text aloud. */
export function Owl({ text, onClose, autoSay = true }: { text: string; onClose?: () => void; autoSay?: boolean }) {
  const [blink, setBlink] = useState(false);
  useEffect(() => {
    if (autoSay) say(text);
  }, [text]);
  useEffect(() => {
    const i = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 150);
    }, 3000);
    return () => clearInterval(i);
  }, []);
  return (
    <div class={`owl ${speaking.value ? 'talking' : ''}`} onClick={onClose} role="status">
      <Px src={owlUrl(blink)} size={72} alt="Owl" />
      <div class="bubble">
        <p>{text}</p>
        <button
          class="btn mini"
          aria-label={t('sayAgain')}
          onClick={(e) => {
            e.stopPropagation();
            say(text, true);
          }}
        >
          🔊
        </button>
      </div>
    </div>
  );
}

/** Button that must be held down (parent gate). */
export function HoldButton({ onDone, children, ms = 3000 }: { onDone: () => void; children: ComponentChildren; ms?: number }) {
  const [p, setP] = useState(0);
  const timer = useRef<number | null>(null);
  const start = () => {
    const t0 = Date.now();
    timer.current = window.setInterval(() => {
      const v = Math.min(1, (Date.now() - t0) / ms);
      setP(v);
      if (v >= 1) {
        stop();
        onDone();
      }
    }, 50);
  };
  const stop = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    setP(0);
  };
  return (
    <button class="btn hold" onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onContextMenu={(e) => e.preventDefault()}>
      <span class="hold-fill" style={{ width: `${p * 100}%` }} />
      <span class="hold-label">{children}</span>
    </button>
  );
}

export function TopBar({ children }: { children: ComponentChildren }) {
  return <header class="topbar">{children}</header>;
}
