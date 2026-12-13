import { tracked } from './tracker.js';

async function requete(query, variables = {}, operationName) {
  throw new Error('graphql.js : requete() n’est pas encore implémentée');
}

const àFaire = (nom) => { throw new Error(`graphql.js : ${nom}() n’est pas encore implémentée`); };


export async function getUsers() { return àFaire('getUsers'); }
export async function getFeed() { return àFaire('getFeed'); }
export async function getProfile(id) { return àFaire('getProfile'); }   
export async function getArticle(id) { return àFaire('getArticle'); }
export async function createArticle(input) { return àFaire('createArticle'); } 
export async function search(terme) { return àFaire('search'); }        
