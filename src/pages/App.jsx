import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { obtenerEntregaActual, mensajeDeError } from '../lib/api.js';
import CronogramaView from '../views/cronograma/CronogramaView.jsx';
import RetoView from '../views/reto/RetoView.jsx';
import Marca from '../components/Marca.jsx';
import '../styles/app.css';

// La app tiene dos pestañas y abre en el Reto. Ya no hay inicio de sesión,
// registro ni perfil.
const NAV_ITEMS = [
  { key: 'reto', label: 'Reto', icon: '/media/Lanzamiento.svg' },
  { key: 'cronograma', label: 'Cronograma', icon: '/media/Casa.svg' },
];
const PESTANA_INICIAL = 0;

// La pestaña vive en la URL (?seccion=cronograma). Así, al abrir los términos
// o la política y tocar "Volver", la persona regresa a la pestaña donde estaba.
// Se conservan los demás parámetros (ej. ?fecha= del modo prueba).
function useSeccion() {
  const [params, setParams] = useSearchParams();
  const indice = NAV_ITEMS.findIndex(item => item.key === params.get('seccion'));
  const activa = indice >= 0 ? indice : PESTANA_INICIAL;
  const cambiar = useCallback((i) => {
    setParams(actuales => {
      const siguientes = new URLSearchParams(actuales);
      if (i === PESTANA_INICIAL) siguientes.delete('seccion');
      else siguientes.set('seccion', NAV_ITEMS[i].key);
      return siguientes;
    }, { replace: true });
  }, [setParams]);
  return [activa, cambiar];
}

export default function App() {
  const [navActivo, setNavActivo] = useSeccion();
  // undefined = cargando, null = sin entrega, objeto = última versión
  const [entrega, setEntrega] = useState(undefined);
  const [errorEntrega, setErrorEntrega] = useState('');
  const scrollRef = useRef(null);

  const cargarEntrega = useCallback(async () => {
    setErrorEntrega('');
    setEntrega(undefined);
    try {
      setEntrega(await obtenerEntregaActual());
    } catch (err) {
      console.error(err);
      setErrorEntrega(mensajeDeError(err));
    }
  }, []);

  useEffect(() => { cargarEntrega(); }, [cargarEntrega]);

  // En la app va el fondo de degradado (ver body.en-app en base.css); las
  // páginas legales conservan el fondo de cuadros.
  useEffect(() => {
    document.body.classList.add('en-app');
    return () => document.body.classList.remove('en-app');
  }, []);

  function cambiarPestana(i) {
    setNavActivo(i);
    scrollRef.current?.scrollTo({ top: 0 });
  }

  const pestana = NAV_ITEMS[navActivo].key;

  return (
    <div className="app-shell">
      {/* Barra lateral: solo en computador. En celular se usa el menú inferior. */}
      <aside className="app-lateral">
        <Marca tamano="pequena" />
        <nav className="app-lateral-nav" aria-label="Secciones">
          {NAV_ITEMS.map((item, i) => (
            <button
              key={item.key}
              type="button"
              className={`app-lateral-item ${i === navActivo ? 'app-lateral-item--activo' : ''}`}
              aria-current={i === navActivo ? 'page' : undefined}
              onClick={() => cambiarPestana(i)}
            >
              <img src={item.icon} alt="" width={20} height={20} />
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      <div className="app-scroll" ref={scrollRef}>
        <div className="app-marca"><Marca tamano="pequena" /></div>
        {/* Logo arriba a la derecha (solo computador). Va por encima del
            contenido, así que no desplaza nada. */}
        <div className="app-logo-esquina" aria-hidden="true"><Marca tamano="pequena" /></div>

        {pestana === 'reto' && (
          <RetoView
            entrega={entrega}
            error={errorEntrega}
            onReintentar={cargarEntrega}
            onEntregaEnviada={setEntrega}
          />
        )}
        {pestana === 'cronograma' && <CronogramaView />}
      </div>

      <div className="nav-wrapper">
        <nav className="bottom-nav" style={{ '--nav-hole-x': `${navActivo * 100}%` }} aria-label="Secciones">
          <div className="nav-items-row">
            {NAV_ITEMS.map((item, i) => (
              <button
                key={item.key}
                type="button"
                className={`nav-item ${i === navActivo ? 'active' : ''}`}
                aria-label={item.label}
                aria-current={i === navActivo ? 'page' : undefined}
                onClick={() => cambiarPestana(i)}
              >
                <img src={item.icon} alt="" width={22} height={22} />
                <span className="nav-item-texto">{item.label}</span>
              </button>
            ))}
          </div>
        </nav>
        <div className="nav-indicator" style={{ transform: `translateX(${navActivo * 100}%)` }}>
          <div className="nav-indicator-circle">
            <img src={NAV_ITEMS[navActivo].icon} alt="" width={26} height={26} />
          </div>
        </div>
      </div>
    </div>
  );
}
