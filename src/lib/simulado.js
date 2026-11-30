// ============================================================
// simulado.js — Backend de mentiras para diseñar y probar sin TI.
// Imita los servicios de entregas y guarda todo en el localStorage de este
// navegador. Se usa solo cuando API.urlBase está vacía (config.js).
// Como la app ya no tiene inicio de sesión, todas las entregas del modo
// simulado quedan a nombre de un mismo participante de prueba.
// Las fechas usan el reloj de la app (modo prueba incluido).
// Para empezar de cero: borrar las claves "hk-sim-*" del localStorage.
// ============================================================
import { ErrorApi } from './errores.js';
import { ahora, entregasAbiertas } from '../utils/reloj.js';

const CLAVES = {
  entregas: 'hk-sim-entregas',     // { [id]: [entrega v1, v2, ...] }
  pendientes: 'hk-sim-pendientes', // { [id]: { version, video, adjuntos } }
  contador: 'hk-sim-contador',     // { [id]: última versión entregada o preparada }
};

// Participante a cuyo nombre quedan las entregas del modo simulado
const PARTICIPANTE_PRUEBA = { id_participante: 'HK-PRUEBA', pais: 'CO' };

const leer = (clave, def) => {
  try { return JSON.parse(localStorage.getItem(clave)) ?? def; } catch { return def; }
};
const escribir = (clave, valor) => localStorage.setItem(clave, JSON.stringify(valor));
const esperar = (ms) => new Promise(r => setTimeout(r, ms));

const participanteConSesion = () => PARTICIPANTE_PRUEBA;

const ultimaEntrega = (id) => (leer(CLAVES.entregas, {})[id] || []).at(-1) || null;

// ---- Entregas ----

export async function obtenerEntregaActual() {
  await esperar(250);
  return ultimaEntrega(participanteConSesion().id_participante);
}

export async function prepararVersion({ video, adjuntos = [] }) {
  await esperar(300);
  const { id_participante: id } = participanteConSesion();
  if (!entregasAbiertas()) throw new ErrorApi(403, 'entregas_cerradas');
  const anterior = ultimaEntrega(id);
  if (video?.reutilizar && !anterior) throw new ErrorApi(409, 'nada_para_reutilizar');

  const contador = leer(CLAVES.contador, {});
  const version = (contador[id] || 0) + 1;
  contador[id] = version;
  escribir(CLAVES.contador, contador);

  const extension = (nombre) => (nombre.match(/\.[a-z0-9]+$/i)?.[0] || '').toLowerCase();
  const subidaVideo = video?.reutilizar
    ? { archivo: `${id}_v${version}_video${extension(anterior.video.archivo)}`, reutilizado: true }
    : { archivo: `${id}_v${version}_video${extension(video.nombre_original)}`, url: 'simulado://s3', metodo: 'PUT', encabezados: { 'Content-Type': video.tipo } };

  const subidasAdjuntos = adjuntos.map((a, i) => {
    const original = a.reutilizar ? anterior?.solucion.adjuntos.find(x => x.archivo.endsWith(a.reutilizar)) : null;
    const nombre = original ? original.nombre_original : a.nombre_original;
    return {
      archivo: `adjuntos/${id}_v${version}_adjunto_${i + 1}${extension(nombre)}`,
      ...(a.reutilizar ? { reutilizado: true } : { url: 'simulado://s3', metodo: 'PUT', encabezados: { 'Content-Type': a.tipo } }),
    };
  });

  const pendientes = leer(CLAVES.pendientes, {});
  pendientes[id] = { version, video, adjuntos, subidaVideo, subidasAdjuntos };
  escribir(CLAVES.pendientes, pendientes);

  return {
    version,
    expira_en: new Date(ahora().getTime() + 60 * 60 * 1000).toISOString(),
    subidas: { video: subidaVideo, adjuntos: subidasAdjuntos },
  };
}

export async function subirArchivo(_subida, archivo, onProgreso) {
  // Simula una subida que tarda según el tamaño (máximo unos 3 segundos)
  const pasos = 20;
  const duracion = Math.min(3000, 600 + archivo.size / 100000);
  for (let i = 1; i <= pasos; i++) {
    await esperar(duracion / pasos);
    onProgreso?.(i / pasos);
  }
}

export async function confirmarVersion(version, formulario) {
  await esperar(500);
  const participante = participanteConSesion();
  const id = participante.id_participante;
  if (!entregasAbiertas()) throw new ErrorApi(403, 'entregas_cerradas');
  const pendientes = leer(CLAVES.pendientes, {});
  const pendiente = pendientes[id];
  if (!pendiente || pendiente.version !== version) throw new ErrorApi(404, 'version_no_existe');
  const anterior = ultimaEntrega(id);

  const video = pendiente.video.reutilizar
    ? { ...anterior.video, archivo: pendiente.subidaVideo.archivo }
    : {
        archivo: pendiente.subidaVideo.archivo,
        bytes: pendiente.video.bytes,
        etag: '"simulado"',
        duracion_seg: formulario.video.duracion_seg,
        ancho: formulario.video.ancho,
        alto: formulario.video.alto,
        nombre_original: formulario.video.nombre_original,
      };

  const adjuntos = pendiente.adjuntos.map((a, i) => {
    const original = a.reutilizar ? anterior?.solucion.adjuntos.find(x => x.archivo.endsWith(a.reutilizar)) : null;
    return {
      archivo: pendiente.subidasAdjuntos[i].archivo,
      nombre_original: original ? original.nombre_original : a.nombre_original,
      bytes: original ? original.bytes : a.bytes,
      etag: '"simulado"',
    };
  });

  const entrega = {
    esquema: 'hackaton-dropi-entrega/1.0',
    id_participante: id,
    version,
    recibido_en: ahora().toISOString(),
    pais: participante.pais,
    titulo: formulario.titulo,
    descripcion: formulario.descripcion,
    cuestionario: formulario.cuestionario,
    video,
    solucion: { ...formulario.solucion, adjuntos },
    aceptaciones: formulario.aceptaciones,
  };

  const entregas = leer(CLAVES.entregas, {});
  entregas[id] = [...(entregas[id] || []), entrega];
  escribir(CLAVES.entregas, entregas);
  delete pendientes[id];
  escribir(CLAVES.pendientes, pendientes);
  return entrega;
}
