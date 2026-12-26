// Lo que comparten todas las pistas y lo que trae la pista activa. Medidas en mm; origen: esquina inferior izquierda, y hacia arriba.
export { W,H,rect,rng } from './geom.js';
import { D } from './pista.js';
export const HEX = { red:'#c4212a', blue:'#1f4fa8', green:'#1d7a3e', yellow:'#f6d92f', white:'#f4f4f2', black:'#16181b' };
export const HSV = { red:[355,83,77], blue:[220,82,66], green:[141,76,48], yellow:[51,81,96], white:[0,0,96], black:[210,18,10] };
export const ROBOT0=D.ROBOT0,makeObjects=D.makeObjects; // ROBOT0: centro del eje en la salida y hacia dónde ve, en grados
