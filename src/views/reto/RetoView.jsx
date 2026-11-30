import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FECHAS, URL_LANDING, URL_TERMINOS, URL_POLITICA_DATOS } from '../../config.js';
import { INTRO_RETO } from '../../data/guia.js';
import { fechaHoraEvento, fechaCierre } from '../../utils/fechas.js';
import { ahora as horaActual, entregasAbiertas, desdeColombia } from '../../utils/reloj.js';
import FormularioEntrega from './FormularioEntrega.jsx';
import EntregaResumen from './EntregaResumen.jsx';
import '../../styles/reto.css';

// Pestaña Reto. El tema es libre: cada persona elige un problema de su operación.
// Mientras las entregas están abiertas: encabezado, banner hacia la landing con
// las reglas y la entrega (formulario por pasos o la última versión enviada).
// Después del cierre: un mensaje según si la persona entregó o no.
export default function RetoView({ entrega, error, onReintentar, onEntregaEnviada }) {
  const [editando, setEditando] = useState(false);
  const [ahora, setAhora] = useState(() => horaActual());

  useEffect(() => {
    const id = setInterval(() => setAhora(horaActual()), 60 * 1000);
    return () => clearInterval(id);
  }, []);

  const abiertas = entregasAbiertas(ahora);
  const cierre = fechaCierre(desdeColombia(FECHAS.cierre));

  // Los finalistas en vivo y la gala solo se muestran si todavía no han pasado
  const proximos = [
    { id: 'finalistas', titulo: 'Finalistas en vivo', fecha: desdeColombia(FECHAS.finalistas) },
    { id: 'gala', titulo: 'Gala de premiación', fecha: desdeColombia(FECHAS.gala) },
  ].filter(e => e.fecha > ahora);

  return (
    <div className="reto">
      {abiertas ? (
        <>
          <header className="reto-encabezado">
            <h1 className="reto-titulo">{INTRO_RETO.titulo}</h1>
            <p className="reto-cierre">Cierre de entregas: <strong>{cierre}</strong>, hora Colombia</p>
          </header>

          <section className="reto-banner">
            <div className="reto-banner-contenido">
              <h2 className="reto-banner-titulo">
                <span className="reto-banner-titulo-arriba">Conoce las reglas del</span>
                <span className="reto-banner-titulo-grande">Concurso</span>
              </h2>
              <p className="reto-banner-texto">
                Antes de entregar, revisa cómo participar, qué debes entregar, cómo se califica y las reglas de uso.
              </p>
              <img className="reto-banner-codi" src="/media/Codi_Banner.webp" alt="" />
              <a className="reto-banner-boton" href={URL_LANDING} target="_blank" rel="noopener noreferrer">
                Ver <strong>reglas y detalles</strong>
              </a>
            </div>
          </section>
        </>
      ) : (
        <header className="reto-encabezado">
          <h1 className="reto-titulo">Las entregas cerraron</h1>
          {entrega !== undefined && (
            <p className="reto-intro">
              {entrega
                ? <>Tu entrega quedó recibida. <strong>Gracias por participar.</strong> Si quedas finalista, te avisaremos esta tarde por los canales oficiales de Dropi.</>
                : <>No alcanzaste a enviar tu solución esta vez. Gracias por ser parte de la Hackatón.</>}
            </p>
          )}
        </header>
      )}

      {error && (
        <div className="estado-vacio">
          <p>{error}</p>
          <button type="button" className="boton boton--secundario" onClick={onReintentar}>Reintentar</button>
        </div>
      )}
      {!error && entrega === undefined && <div className="cargando-bloque"><span className="spinner spinner--claro" /></div>}

      {!abiertas && entrega !== undefined && proximos.length > 0 && (
        <section className="reto-final">
          <h2 className="reto-banner-titulo">Lo que viene</h2>
          <ul className="reto-final-lista">
            {proximos.map(e => (
              <li key={e.id}>
                <strong>{e.titulo}:</strong> {fechaHoraEvento(e.fecha)} (hora Colombia)
              </li>
            ))}
          </ul>
        </section>
      )}

      {!error && entrega && !editando && (
        <EntregaResumen entrega={entrega} puedeEditar={abiertas} onEditar={() => setEditando(true)} />
      )}
      {!error && entrega !== undefined && abiertas && (!entrega || editando) && (
        <FormularioEntrega
          entregaAnterior={entrega}
          onCancelar={entrega ? () => setEditando(false) : null}
          onEnviada={(nueva) => { setEditando(false); onEntregaEnviada(nueva); }}
        />
      )}

      <nav className="reto-legal" aria-label="Documentos legales">
        <Link className="reto-legal-enlace" to={URL_TERMINOS}>
          <img className="reto-legal-icono" src="/media/Terminos.svg" alt="" />
          <span>Términos y condiciones</span>
          <img className="reto-legal-flecha" src="/media/Arrow.svg" alt="" />
        </Link>
        <Link className="reto-legal-enlace" to={URL_POLITICA_DATOS}>
          <img className="reto-legal-icono" src="/media/Politica.svg" alt="" />
          <span>Política de tratamiento de datos</span>
          <img className="reto-legal-flecha" src="/media/Arrow.svg" alt="" />
        </Link>
      </nav>
    </div>
  );
}
