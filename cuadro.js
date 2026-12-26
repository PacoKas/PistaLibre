// Qué trae cada cuadro que manda sim.js, 50 por segundo. Lo arma snap() en sim.js
import { D } from './pista.js';
export const OBJ=29,N=OBJ+D.NP*7+D.G.length+1; // dónde empiezan las piezas (x, y, altura y cuaternión); al final van los puntos de cada misión y el total
export const I={t:0,x:1,y:2,z:3,q:4,arms:8,wheels:12,bx:14,by:15,ba:16,refL:17,L:18,refR:19,R:20,slipL:21,slipR:22,head:23,gyro:24,volt:25,gy:26,line:27,top:28};
export const DEG=180/Math.PI;
export const yawOf=(f,j=4)=>Math.atan2(2*(f[j+3]*f[j+1]-f[j]*f[j+2]),1-2*(f[j+1]**2+f[j+2]**2));
