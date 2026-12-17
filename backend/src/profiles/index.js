import { daw } from './daw.js';
import { informatica } from './informatica.js';

export const perfiles = { daw, informatica };
export const idsPerfil = Object.keys(perfiles);

// Las empresas antiguas sin perfil conocido se tratan como DAW.
export const obtenerPerfil = (id) => perfiles[id] || daw;
