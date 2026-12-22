import { useEffect, useRef, useState } from 'react';

const ikon = { ok: '✓', warn: '!', danger: '▲', over: '●', info: 'i' };
export const Badge = ({ tone, children }) => <span className={`badge ${tone}`}><b aria-hidden="true">{ikon[tone]}</b>{children}</span>;

export function useToast() {
  const [text, setText] = useState('');
  useEffect(() => { if (text) { const t = setTimeout(setText, 3500, ''); return () => clearTimeout(t); } }, [text]);
  return [<div role="status">{text && <div className="toast">{text}</div>}</div>, setText];
}
export function Dialog({ title, children, action, onConfirm, onClose }) {
  const ref = useRef();
  useEffect(() => { ref.current.showModal(); }, []);
  return (
    <dialog ref={ref} onClose={onClose}>
      <h2>{title}</h2>{children}
      <div className="row">
        <button className="btn" onClick={onClose}>Batal</button>
        {action && <button className="btn primary" onClick={() => { onConfirm(); onClose(); }}>{action}</button>}
      </div>
    </dialog>
  );
}
