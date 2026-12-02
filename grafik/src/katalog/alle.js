// Der ganze Katalog auf einmal: import { KATALOG } from './katalog/alle.js'; engine.registriere(KATALOG);
import { KIRCHE } from './kirche.js';
import { INNEN } from './innen.js';
import { AUSSEN } from './aussen.js';
import { GELAENDE } from './gelaende.js';
import { FESTE } from './feste.js';
import { KLEINES } from './kleines.js';
export const KATALOG = [...KIRCHE, ...INNEN, ...AUSSEN, ...GELAENDE, ...FESTE, ...KLEINES];
export { F, BUNT } from './farben.js';
