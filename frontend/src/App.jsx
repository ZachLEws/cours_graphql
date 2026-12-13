import { useState } from 'react';
import { apis } from './api/index.js';
import { reset } from './api/tracker.js';
import { Feed, Profile, ArticleView, CreateArticle, SearchBox } from './views.jsx';
import NetworkPanel from './NetworkPanel.jsx';

export default function App() {
  const [mode, setMode] = useState('rest');
  const [vue, setVue] = useState({ nom: 'feed' });
  const api = apis[mode];
  const aller = (nom, id) => setVue({ nom, id });
  const changerMode = (m) => { reset(); setMode(m); };

  return (
    <div className="app">
      <header>
        <button className="titre" onClick={() => aller('feed')}>Blog du lab</button>
        <nav>
          <button onClick={() => aller('feed')}>Articles</button>
          <button onClick={() => aller('creer')}>Écrire</button>
        </nav>
        <SearchBox api={api} aller={aller} key={mode} />
        <div className="mode" role="group" aria-label="Source des données">
          <button className={mode === 'rest' ? 'actif' : ''} onClick={() => changerMode('rest')}>REST</button>
          <button className={mode === 'graphql' ? 'actif' : ''} onClick={() => changerMode('graphql')}>GraphQL</button>
        </div>
      </header>
      <main key={`${mode}-${vue.nom}-${vue.id ?? ''}`}>
        {vue.nom === 'feed' && <Feed api={api} aller={aller} />}
        {vue.nom === 'profil' && <Profile api={api} id={vue.id} aller={aller} />}
        {vue.nom === 'article' && <ArticleView api={api} id={vue.id} aller={aller} />}
        {vue.nom === 'creer' && <CreateArticle api={api} aller={aller} />}
      </main>
      <NetworkPanel mode={mode} />
    </div>
  );
}
