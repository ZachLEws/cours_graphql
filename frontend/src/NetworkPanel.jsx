import { useSyncExternalStore } from 'react';
import { subscribe, getSnapshot, reset } from './api/tracker.js';

export default function NetworkPanel({ mode }) {
  const reqs = useSyncExternalStore(subscribe, getSnapshot);
  const octets = reqs.reduce((s, r) => s + r.octets, 0);
  const duree = reqs.length ? Math.round(Math.max(...reqs.map((r) => r.fin)) - Math.min(...reqs.map((r) => r.debut))) : 0;

  return (
    <aside className="reseau">
      <div className="reseau-tete">
        <strong>Mesures réseau ({mode === 'rest' ? 'REST' : 'GraphQL'})</strong>
        <span>{reqs.length} requête(s)</span>
        <span>{(octets / 1024).toFixed(1)} Ko reçus</span>
        <span>{duree} ms au total</span>
        <button onClick={reset}>Remettre à zéro</button>
      </div>
      <ul>
        {reqs.map((r) => (
          <li key={r.id} className={r.externe ? 'externe' : ''}>
            <span className="methode">{r.methode}</span>
            <span className="url">{r.url}</span>
            <span>{r.status}</span>
            <span>{(r.octets / 1024).toFixed(1)} Ko</span>
            <span>{Math.round(r.fin - r.debut)} ms</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}
