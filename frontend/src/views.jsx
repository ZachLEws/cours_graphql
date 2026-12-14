import { useEffect, useState } from 'react';
import { reset } from './api/tracker.js';

// Charge des données et remet le compteur réseau à zéro au début de chaque vue.
function useData(fn, deps) {
  const [etat, setEtat] = useState({ chargement: true });
  useEffect(() => {
    let annule = false;
    reset();
    setEtat({ chargement: true });
    fn().then((data) => !annule && setEtat({ data })).catch((erreur) => !annule && setEtat({ erreur }));
    return () => { annule = true; };
  }, deps);
  return etat;
}

const Etat = ({ etat, children }) =>
  etat.chargement ? <p className="info">Chargement…</p>
  : etat.erreur ? <p className="erreur">{etat.erreur.message}</p>
  : children(etat.data);

const Lien = ({ onClick, children }) => (
  <a href="#" onClick={(e) => { e.preventDefault(); onClick(); }}>{children}</a>
);
const Meteo = ({ lieu, meteo }) => (
  <p className="meta">
    Écrit à {lieu} — {meteo ? `${meteo.temperature} °C, vent ${meteo.vent} km/h` : 'météo indisponible'}
  </p>
);
const date = (iso) => new Date(iso).toLocaleDateString('fr-CA', { year: 'numeric', month: 'long', day: 'numeric' });

export function Feed({ api, aller }) {
  const etat = useData(() => api.getFeed(), [api]);
  return (
    <Etat etat={etat}>{(articles) => (
      <section>
        <h2>Derniers articles</h2>
        {articles.map((a) => (
          <article className="carte" key={a.id}>
            <h3><Lien onClick={() => aller('article', a.id)}>{a.titre}</Lien></h3>
            <p className="meta">
              Par <Lien onClick={() => aller('profil', a.auteur.id)}>{a.auteur.nom}</Lien>, {date(a.datePublication)} — {a.commentaires.length} commentaire(s)
            </p>
            <Meteo lieu={a.lieu} meteo={a.meteo} />
          </article>
        ))}
      </section>
    )}</Etat>
  );
}

export function Profile({ api, id, aller }) {
  const etat = useData(() => api.getProfile(id), [api, id]);
  return (
    <Etat etat={etat}>{(u) => (
      <section>
        <div className="profil-tete">
          <div className="initiales">{u.nom.split(' ').map((m) => m[0]).join('')}</div>
          <div>
            <h2>{u.nom} <span className="badge">{u.role}</span></h2>
            <p>{u.bio}</p>
            <p className="meta">{u.ville}</p>
          </div>
        </div>
        {u._erreurs?.length > 0 && <p className="avert">Données partielles : {u._erreurs.join(' ; ')}</p>}
        <div className="grille">
          <div className="carte">
            <h3>Météo à {u.ville}</h3>
            {u.meteo ? <p>{u.meteo.temperature} °C, vent {u.meteo.vent} km/h</p> : <p className="info">Indisponible</p>}
          </div>
          <div className="carte">
            <h3>Pays</h3>
            {u.pays ? (
              <p className="pays"><img src={u.pays.drapeau} alt="" width="40" /> {u.pays.nom} — capitale : {u.pays.capitale}, {u.pays.population?.toLocaleString('fr-CA')} habitants</p>
            ) : <p className="info">Indisponible</p>}
          </div>
        </div>
        <h3>Articles</h3>
        {u.articles.map((a) => (
          <article className="carte" key={a.id}>
            <Lien onClick={() => aller('article', a.id)}>{a.titre}</Lien>
            <span className="meta"> — {a.commentaires.length} commentaire(s)</span>
          </article>
        ))}
      </section>
    )}</Etat>
  );
}

export function ArticleView({ api, id, aller }) {
  const etat = useData(() => api.getArticle(id), [api, id]);
  return (
    <Etat etat={etat}>{(a) => (
      <section>
        <h2>{a.titre}</h2>
        <p className="meta">Par <Lien onClick={() => aller('profil', a.auteur.id)}>{a.auteur.nom}</Lien>, {date(a.datePublication)} — {a.tags.join(', ')}</p>
        <Meteo lieu={a.lieu} meteo={a.meteo} />
        <p className="corps">{a.corps}</p>
        <h3>Commentaires ({a.commentaires.length})</h3>
        {a.commentaires.map((c) => (
          <div className="carte" key={c.id}>
            <p>{c.texte}</p>
            <p className="meta"><Lien onClick={() => aller('profil', c.auteur.id)}>{c.auteur.nom}</Lien>, {date(c.date)}</p>
          </div>
        ))}
      </section>
    )}</Etat>
  );
}

export function CreateArticle({ api, aller }) {
  const users = useData(() => api.getUsers(), [api]);
  const [form, setForm] = useState({ titre: '', corps: '', auteurId: '', lieu: '' });
  const [resultat, setResultat] = useState(null);
  const maj = (champ) => (e) => setForm({ ...form, [champ]: e.target.value });

  const envoyer = async (e) => {
    e.preventDefault();
    reset();
    setResultat(null);
    try { setResultat({ article: await api.createArticle(form) }); setForm({ titre: '', corps: '', auteurId: form.auteurId, lieu: form.lieu }); }
    catch (erreur) { setResultat({ erreur }); }
  };

  return (
    <Etat etat={users}>{(liste) => (
      <section>
        <h2>Écrire un article</h2>
        <form onSubmit={envoyer} className="formulaire">
          <label>Auteur
            <select value={form.auteurId} onChange={maj('auteurId')} required>
              <option value="">Choisir…</option>
              {liste.map((u) => <option key={u.id} value={u.id}>{u.nom}</option>)}
            </select>
          </label>
          <label>Lieu d’écriture (ville) <input value={form.lieu} onChange={maj('lieu')} placeholder="Montréal" required /></label>
          <label>Titre <input value={form.titre} onChange={maj('titre')} required /></label>
          <label>Contenu <textarea rows="5" value={form.corps} onChange={maj('corps')} required /></label>
          <button type="submit">Publier</button>
        </form>
        {resultat?.article && <p className="ok">Publié : <Lien onClick={() => aller('article', resultat.article.id)}>{resultat.article.titre}</Lien> (par {resultat.article.auteur.nom})</p>}
        {resultat?.erreur && <p className="erreur">{resultat.erreur.message}</p>}
      </section>
    )}</Etat>
  );
}

export function SearchBox({ api, aller }) {
  const [terme, setTerme] = useState('');
  const [resultats, setResultats] = useState(null);
  const [erreur, setErreur] = useState(null);

  const chercher = async (e) => {
    e.preventDefault();
    setErreur(null);
    try { setResultats(await api.search(terme)); } catch (err) { setErreur(err.message); setResultats(null); }
  };
  const ouvrir = (r) => { setResultats(null); aller(r.__typename === 'Utilisateur' ? 'profil' : 'article', r.id); };

  return (
    <div className="recherche">
      <form onSubmit={chercher}>
        <input placeholder="Rechercher…" value={terme} onChange={(e) => setTerme(e.target.value)} />
      </form>
      {(resultats || erreur) && (
        <ul className="resultats">
          {erreur && <li className="erreur">{erreur}</li>}
          {resultats?.length === 0 && <li className="info">Aucun résultat</li>}
          {resultats?.map((r) => (
            <li key={`${r.__typename}-${r.id}`}>
              <Lien onClick={() => ouvrir(r)}>{r.__typename === 'Utilisateur' ? r.nom : r.titre}</Lien>
              <span className="meta"> ({r.__typename})</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
