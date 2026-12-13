import express from 'express';
import { users, posts, comments } from './data.js';

const app = express();
app.use(express.json());

const LATENCE = Number(process.env.LATENCE_MS ?? 80);
app.use((req, res, next) => {
  console.log(`[REST] ${req.method} ${req.originalUrl}`);
  setTimeout(next, LATENCE); // latence artificielle
});

const liste = (v) => (v ? String(v).split(',').filter(Boolean) : null);
const introuvable = (res, quoi) => res.status(404).json({ erreur: `${quoi} introuvable` });

// ---------- Utilisateurs ----------
app.get('/api/users', (req, res) => {
  const ids = liste(req.query.ids);
  let r = users;
  if (ids) r = r.filter((u) => ids.includes(u.id));
  if (req.query.courriel) r = r.filter((u) => u.courriel === req.query.courriel);
  res.json(r);
});

app.get('/api/users/:id', (req, res) => {
  const u = users.find((x) => x.id === req.params.id);
  u ? res.json(u) : introuvable(res, 'Utilisateur');
});

app.get('/api/users/:id/posts', (req, res) => {
  res.json(posts.filter((p) => p.auteurId === req.params.id));
});

// ---------- Articles ----------
app.get('/api/posts', (req, res) => {
  const ids = liste(req.query.auteurIds);
  let r = [...posts].sort((a, b) => b.datePublication.localeCompare(a.datePublication));
  if (ids) r = r.filter((p) => ids.includes(p.auteurId));
  res.json(r);
});

app.get('/api/posts/:id', (req, res) => {
  const p = posts.find((x) => x.id === req.params.id);
  p ? res.json(p) : introuvable(res, 'Article');
});

app.get('/api/posts/:id/comments', (req, res) => {
  res.json(comments.filter((c) => c.articleId === req.params.id));
});

app.post('/api/posts', (req, res) => {
  const { titre, corps, auteurId, lieu } = req.body ?? {};
  if (!titre || !corps || !lieu || !users.some((u) => u.id === auteurId)) {
    return res.status(400).json({ erreur: 'titre, corps, lieu et auteurId (valide) sont obligatoires' });
  }
  const post = {
    id: `a-${posts.length + 1}`, auteurId, lieu, titre, corps, datePublication: new Date().toISOString(),
    tags: [], statut: 'publie', vues: 0, langue: 'fr', tempsLecture: 1, slug: titre.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  };
  posts.push(post);
  res.status(201).json(post);
});

// ---------- Commentaires (lecture groupée) ----------
app.get('/api/comments', (req, res) => {
  const ids = liste(req.query.articleIds);
  res.json(ids ? comments.filter((c) => ids.includes(c.articleId)) : comments);
});

// ---------- Recherche : retourne des types mélangés ----------
app.get('/api/search', (req, res) => {
  const q = String(req.query.q ?? '').toLowerCase();
  if (!q) return res.json([]);
  const u = users.filter((x) => `${x.nom} ${x.bio}`.toLowerCase().includes(q)).map((x) => ({ type: 'Utilisateur', ...x }));
  const a = posts.filter((x) => `${x.titre} ${x.corps}`.toLowerCase().includes(q)).map((x) => ({ type: 'Article', ...x }));
  res.json([...u, ...a]);
});

app.listen(4000, () => console.log('API REST prête sur http://localhost:4000/api'));
