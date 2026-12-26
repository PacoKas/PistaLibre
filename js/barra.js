// Selector de robot que va en el encabezado de las tres páginas
import { robots,leer,usar } from './perfil.js';
const T={es:{l:'Robot activo'},en:{l:'Active robot'}};
export function barra(lang,change){const s=document.querySelector('#robot'),t=T[lang],o=(v,n)=>Object.assign(document.createElement('option'),{value:v,textContent:n});
  s.replaceChildren(...robots().map(r=>o(r.id,r.nombre)));s.value=leer().id;s.setAttribute('aria-label',t.l);s.title=t.l;
  s.onchange=()=>{usar(+s.value);change()}}
