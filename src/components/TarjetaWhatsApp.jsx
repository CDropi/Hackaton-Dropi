import { WHATSAPP } from '../config.js';
import '../styles/componentes.css';

// Acceso al grupo de WhatsApp de participantes (en el Cronograma)
export default function TarjetaWhatsApp() {
  const enlace = typeof WHATSAPP.enlace === 'string' && WHATSAPP.enlace.startsWith('https://') ? WHATSAPP.enlace : '';

  return (
    <section className="tarjeta-whatsapp">
      <div className="tarjeta-whatsapp-cabecera">
        <span className="tarjeta-whatsapp-logo"><img src="/media/WhatsApp.svg" alt="" /></span>
        <div>
          <h2 className="tarjeta-whatsapp-titulo">Grupo de WhatsApp</h2>
          <p className="tarjeta-whatsapp-texto">El grupo de participantes de la Hackatón: dudas, avisos del bootcamp y novedades del concurso.</p>
        </div>
      </div>
      {enlace
        ? (
          <a className="boton boton--whatsapp" href={enlace} target="_blank" rel="noopener noreferrer">
            <img src="/media/WhatsApp.svg" alt="" />Unirme al grupo de WhatsApp
          </a>
        )
        : <p className="tarjeta-whatsapp-nota">El enlace al grupo estará disponible pronto.</p>}
    </section>
  );
}
