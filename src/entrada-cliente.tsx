import './estilos.css'
import { hydrateRoot, createRoot } from 'react-dom/client'
import { Marco } from './componentes/Marco'

// Cada página viva baja solo lo suyo. Las demás no llegan a cargar este archivo.
const vivas: Record<string, () => Promise<React.ComponentType>> = {
  '/': () => import('./paginas/Inicio').then((m) => m.Inicio),
  '/tu-mes/': () => import('./paginas/TuMes').then((m) => m.TuMes),
  '/primera-sesion/': () => import('./paginas/PrimeraSesion').then((m) => m.PrimeraSesion),
}
const ruta = location.pathname.replace(/index\.html$/, '').replace(/\/?$/, '/')
const raiz = document.getElementById('raiz')!
const pinta = (P: React.ComponentType) => {
  const web = <Marco ruta={ruta}><P /></Marco>
  if (raiz.childElementCount) hydrateRoot(raiz, web)
  else createRoot(raiz).render(web)
}
if (vivas[ruta]) vivas[ruta]().then(pinta)
else if (import.meta.env.DEV) import('./paginas/indice').then((m) => createRoot(raiz).render(<m.Web ruta={ruta} />))
