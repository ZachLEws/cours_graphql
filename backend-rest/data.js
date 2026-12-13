// Données en mémoire (réinitialisées à chaque redémarrage du serveur).
const complet = (u, i) => ({
  telephone: `514-555-01${String(i).padStart(2, '0')}`,
  adresse: { rue: `${100 + i} rue Principale`, codePostal: 'H0H 0H0' },
  siteWeb: `https://${u.id}.exemple.ca`,
  entreprise: 'Collège Exemple',
  langue: 'fr',
  fuseauHoraire: 'America/Toronto',
  dateInscription: new Date(Date.UTC(2023, i, 1)).toISOString(),
  derniereConnexion: '2026-12-01T09:12:00.000Z',
  nbConnexions: 100 + i * 37,
  preferences: { theme: i % 2 ? 'sombre' : 'clair', notifications: true },
  reseaux: { github: u.id, linkedin: u.id },
  ...u,
});

export const users = [
  { id: 'u-1', nom: 'Marie Gagnon', courriel: 'marie.gagnon@exemple.ca', bio: 'Enseignante en développement web. Passionnée par les API.', role: 'ENSEIGNANT', ville: 'Montréal', paysCode: 'CA' },
  { id: 'u-2', nom: 'Karim Haddad', courriel: 'karim.haddad@exemple.ca', bio: 'Étudiant en informatique, curieux de tout.', role: 'ETUDIANT', ville: 'Paris', paysCode: 'FR' },
  { id: 'u-3', nom: 'Aminata Diop', courriel: 'aminata.diop@exemple.ca', bio: 'Je documente mes apprentissages en React.', role: 'ETUDIANT', ville: 'Dakar', paysCode: 'SN' },
  { id: 'u-4', nom: 'Zachary Lewis', courriel: 'zachary.lewis@exemple.ca', bio: 'Administrateur de la plateforme.', role: 'ADMIN', ville: 'Tokyo', paysCode: 'JP' },
  // Ville volontairement introuvable : sert à tester la gestion des erreurs partielles.
  { id: 'u-5', nom: 'Léa Tremblay', courriel: 'lea.tremblay@exemple.ca', bio: 'Nouvelle sur la plateforme.', role: 'ETUDIANT', ville: 'Xyzzyville', paysCode: 'CA' },
].map((u, i) => complet(u, i + 1));

const art = (id, auteurId, titre, corps, jour, tags, vues, lieu) => ({
  id, auteurId, lieu, titre, corps, datePublication: `2026-11-${jour}T14:00:00.000Z`, tags,
  statut: 'publie', vues, langue: 'fr', tempsLecture: 3 + (vues % 5), slug: titre.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
});

export const posts = [
  art('a-1', 'u-1', 'Découvrir GraphQL', 'GraphQL est un langage de requête pour les API. Il permet au client de décrire exactement ce dont il a besoin.', '02', ['graphql', 'api'], 120, 'Montréal'),
  art('a-2', 'u-1', 'Les bases du SDL', 'Le Schema Definition Language décrit le contrat de l’API : types, champs, nullabilité.', '04', ['graphql', 'sdl'], 85, 'Québec'),
  art('a-3', 'u-2', 'REST ou GraphQL ?', 'Un tour d’horizon des forces et faiblesses de chaque approche selon le contexte.', '06', ['rest', 'graphql'], 210, 'Paris'),
  art('a-4', 'u-3', 'Mon premier composant React', 'Aujourd’hui j’ai écrit mon premier composant avec des hooks. Voici ce que j’ai appris.', '08', ['react'], 64, 'Dakar'),
  art('a-5', 'u-3', 'Docker pour les débutants', 'Un conteneur, c’est une boîte avec tout ce qu’il faut pour exécuter un programme.', '10', ['docker'], 150, 'Montréal'),
  art('a-6', 'u-4', 'Sécuriser une API', 'Limiter la profondeur, analyser le coût, désactiver l’introspection en production.', '12', ['securite', 'api'], 98, 'Tokyo'),
  art('a-7', 'u-2', 'Le problème N+1 expliqué', 'Une requête pour la liste, puis une requête de plus pour chaque élément… ça s’accumule vite.', '14', ['graphql', 'performance'], 177, 'Paris'),
  art('a-8', 'u-5', 'Bienvenue sur ma page', 'Premier article ! Je suis encore en train d’explorer la plateforme.', '16', ['intro'], 12, 'Xyzzyville'),
];

const com = (id, articleId, auteurId, texte, jour) => ({ id, articleId, auteurId, texte, date: `2026-11-${jour}T18:30:00.000Z` });

export const comments = [
  com('c-1', 'a-1', 'u-2', 'Très clair, merci !', '03'),
  com('c-2', 'a-1', 'u-3', 'Hâte de voir la suite du cours.', '03'),
  com('c-3', 'a-1', 'u-4', 'Bon résumé des origines chez Meta.', '04'),
  com('c-4', 'a-2', 'u-3', 'Le tableau sur la nullabilité aide beaucoup.', '05'),
  com('c-5', 'a-3', 'u-1', 'Ce n’est pas un choix exclusif, bien vu.', '07'),
  com('c-6', 'a-3', 'u-4', 'Le cache HTTP est souvent sous-estimé.', '07'),
  com('c-7', 'a-3', 'u-5', 'Merci pour la comparaison !', '08'),
  com('c-8', 'a-4', 'u-1', 'Bravo pour ce premier composant.', '09'),
  com('c-9', 'a-5', 'u-2', 'docker compose up, et ça marche.', '11'),
  com('c-10', 'a-5', 'u-1', 'Pratique pour les labs !', '11'),
  com('c-11', 'a-6', 'u-3', 'Je ne connaissais pas la limite de profondeur.', '13'),
  com('c-12', 'a-7', 'u-1', 'DataLoader règle ça proprement.', '15'),
  com('c-13', 'a-7', 'u-3', 'Je l’ai vu dans les logs, impressionnant.', '15'),
  com('c-14', 'a-7', 'u-4', 'Attention de créer les loaders à chaque requête.', '16'),
];
