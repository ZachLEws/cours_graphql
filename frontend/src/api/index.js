// ======================================================================
//  CONTRAT DE DONNÉES — les composants React ne connaissent que ceci.
//  Les deux implémentations (rest.js et graphql.js) doivent retourner
//  exactement les mêmes formes :
//
//  getUsers()            → [{ id, nom }]
//  getFeed()             → [{ id, titre, datePublication, lieu, meteo:{temperature,vent} | null,
//                            auteur:{id,nom}, commentaires:[{id}] }]
//  getProfile(id)        → { id, nom, bio, role, ville,
//                            pays:{nom,capitale,drapeau,population} | null,
//                            meteo:{temperature,vent} | null,
//                            articles:[{ id, titre, commentaires:[{id}] }],
//                            _erreurs?: string[] }      // erreurs partielles
//  getArticle(id)        → { id, titre, corps, datePublication, tags, lieu, meteo:{temperature,vent} | null,
//                            auteur:{id,nom},
//                            commentaires:[{ id, texte, date, auteur:{id,nom} }] }
//  createArticle(input)  → { id, titre, auteur:{id,nom} }   input = { titre, corps, auteurId, lieu }
//  search(terme)         → [{ __typename:'Utilisateur', id, nom } | { __typename:'Article', id, titre }]
// ======================================================================
import * as rest from './rest.js';
import * as graphql from './graphql.js';

export const apis = { rest, graphql };
