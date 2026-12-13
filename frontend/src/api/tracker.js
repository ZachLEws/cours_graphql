// Mesure les requêtes réseau faites par l'application (nombre, taille, durée).
// À utiliser à la place de `fetch` : tracked(url, options, etiquette).
// La taille affichée est celle du corps de la réponse décompressé.
let requetes = [];
let compteur = 0;
const ecouteurs = new Set();
const notifier = () => ecouteurs.forEach((f) => f());

export const subscribe = (f) => { ecouteurs.add(f); return () => ecouteurs.delete(f); };
export const getSnapshot = () => requetes;
export const reset = () => { requetes = []; notifier(); };

export async function tracked(url, options = {}, etiquette) {
  const debut = performance.now();
  const res = await fetch(url, options);
  const octets = (await res.clone().arrayBuffer()).byteLength;
  requetes = [...requetes, {
    id: ++compteur,
    methode: options.method ?? 'GET',
    url: etiquette ?? url,
    externe: !url.startsWith('/'),
    status: res.status,
    octets,
    debut,
    fin: performance.now(),
  }];
  notifier();
  return res;
}
