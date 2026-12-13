// Implémentation REST (fournie, complète). Observez le nombre d'appels nécessaires !
import { tracked } from './tracker.js';

async function json(url, options) {
  const res = await tracked(url, options);
  if (!res.ok) throw new Error(`HTTP ${res.status} sur ${url}`);
  return res.json();
}

// ---------- API externes, appelées directement depuis le navigateur ----------
async function chargerMeteo(ville) {
  const geo = await json(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(ville)}&count=1&language=fr`);
  const lieu = geo.results?.[0];
  if (!lieu) throw new Error(`Ville introuvable : ${ville}`);
  const m = await json(`https://api.open-meteo.com/v1/forecast?latitude=${lieu.latitude}&longitude=${lieu.longitude}&current=temperature_2m,wind_speed_10m`);
  return { temperature: m.current.temperature_2m, vent: m.current.wind_speed_10m };
}

async function chargerPays(code) {
  const r = await json(`https://restcountries.com/v3.1/alpha/${code}?fields=name,capital,flags,population,translations`);
  const p = Array.isArray(r) ? r[0] : r;
  return { nom: p.translations?.fra?.common ?? p.name.common, capitale: p.capital?.[0] ?? null, drapeau: p.flags.png, population: p.population };
}

// ---------- Fonctions du contrat ----------
export async function getUsers() {
  const users = await json('/api/users'); // retourne tous les champs de chaque utilisateur...
  return users.map((u) => ({ id: u.id, nom: u.nom })); // ...dont on ne garde que 2
}

export async function getFeed() {
  const articles = await json('/api/posts');
  const idsAuteurs = [...new Set(articles.map((a) => a.auteurId))];
  const lieux = [...new Set(articles.map((a) => a.lieu))];
  const [auteurs, commentaires, meteos] = await Promise.all([
    Promise.all(idsAuteurs.map((id) => json(`/api/users/${id}`))),
    Promise.all(articles.map((a) => json(`/api/posts/${a.id}/comments`))),
    Promise.all(lieux.map((l) => chargerMeteo(l).catch(() => null))), // 2 appels externes par lieu différent
  ]);
  return articles.map((a, i) => {
    const u = auteurs.find((x) => x.id === a.auteurId);
    return { id: a.id, titre: a.titre, datePublication: a.datePublication, lieu: a.lieu, meteo: meteos[lieux.indexOf(a.lieu)], auteur: { id: u.id, nom: u.nom }, commentaires: commentaires[i].map((c) => ({ id: c.id })) };
  });
}

export async function getProfile(id) {
  const user = await json(`/api/users/${id}`);
  const erreurs = [];
  const [articles, meteo, pays] = await Promise.all([
    json(`/api/users/${id}/posts`).then((posts) =>
      Promise.all(posts.map(async (p) => ({ id: p.id, titre: p.titre, commentaires: (await json(`/api/posts/${p.id}/comments`)).map((c) => ({ id: c.id })) })))
    ),
    chargerMeteo(user.ville).catch((e) => { erreurs.push(`Météo : ${e.message}`); return null; }),
    chargerPays(user.paysCode).catch((e) => { erreurs.push(`Pays : ${e.message}`); return null; }),
  ]);
  return { id: user.id, nom: user.nom, bio: user.bio, role: user.role, ville: user.ville, pays, meteo, articles, _erreurs: erreurs };
}

export async function getArticle(id) {
  const article = await json(`/api/posts/${id}`);
  const comms = await json(`/api/posts/${id}/comments`);
  const idsAuteurs = [...new Set([article.auteurId, ...comms.map((c) => c.auteurId)])];
  const [auteurs, meteo] = await Promise.all([
    Promise.all(idsAuteurs.map((i) => json(`/api/users/${i}`))),
    chargerMeteo(article.lieu).catch(() => null),
  ]);
  const nomDe = (i) => { const u = auteurs.find((x) => x.id === i); return { id: u.id, nom: u.nom }; };
  return {
    id: article.id, titre: article.titre, corps: article.corps, datePublication: article.datePublication, tags: article.tags, lieu: article.lieu, meteo,
    auteur: nomDe(article.auteurId),
    commentaires: comms.map((c) => ({ id: c.id, texte: c.texte, date: c.date, auteur: nomDe(c.auteurId) })),
  };
}

export async function createArticle(input) {
  const a = await json('/api/posts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) });
  const u = await json(`/api/users/${a.auteurId}`);
  return { id: a.id, titre: a.titre, auteur: { id: u.id, nom: u.nom } };
}

export async function search(terme) {
  const r = await json(`/api/search?q=${encodeURIComponent(terme)}`);
  return r.map((x) => (x.type === 'Utilisateur' ? { __typename: 'Utilisateur', id: x.id, nom: x.nom } : { __typename: 'Article', id: x.id, titre: x.titre }));
}
