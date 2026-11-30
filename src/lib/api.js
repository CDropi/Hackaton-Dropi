// ============================================================
// api.js — Conexión con el backend de TI.
// Las pantallas llaman SOLO a estas funciones. Cada una corresponde a un
// servicio del backend de TI; las rutas y los datos que envía y recibe cada
// una están documentados junto a la función.
//
// Con API.urlBase vacía (config.js) todo se resuelve con simulado.js, que
// guarda los datos en el navegador. Así se puede diseñar y probar sin backend.
// ============================================================
import { API } from '../config.js';
import { ErrorApi } from './errores.js';
import * as simulado from './simulado.js';

export { ErrorApi, mensajeDeError } from './errores.js';

const modoSimulado = !API.urlBase;

// ---- Identificación de quien entrega (PENDIENTE con TI) ----
// La app ya no tiene inicio de sesión. Si TI identifica a la persona con una
// cookie (por ejemplo, la de su sesión en Dropi), API.sesion = "cookie"; si
// usa un token, API.sesion = "bearer" y el token se guarda aquí.
const CLAVE_TOKEN = 'hk-token';
function leerToken() {
  try { return localStorage.getItem(CLAVE_TOKEN); } catch { return null; }
}
function guardarToken(token) {
  try {
    if (token) localStorage.setItem(CLAVE_TOKEN, token);
    else localStorage.removeItem(CLAVE_TOKEN);
  } catch { /* navegador sin almacenamiento: la sesión dura lo que la pestaña */ }
}

async function solicitud(metodo, ruta, cuerpo) {
  const headers = { Accept: 'application/json' };
  if (cuerpo !== undefined) headers['Content-Type'] = 'application/json';
  if (API.sesion === 'bearer') {
    const token = leerToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let respuesta;
  try {
    respuesta = await fetch(`${API.urlBase}${ruta}`, {
      method: metodo,
      headers,
      body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
      credentials: API.sesion === 'cookie' ? 'include' : 'same-origin',
    });
  } catch {
    throw new ErrorApi(0, 'sin_conexion');
  }

  if (respuesta.status === 204) return null;
  let datos = null;
  try { datos = await respuesta.json(); } catch { /* respuesta sin cuerpo */ }

  if (!respuesta.ok) {
    const e = datos?.error || {};
    throw new ErrorApi(respuesta.status, e.codigo || 'error', e.mensaje, e.campos);
  }
  if (API.sesion === 'bearer' && datos?.token) guardarToken(datos.token);
  return datos;
}

// ---- Entregas ----

// JSON de la última versión completa, o null
export async function obtenerEntregaActual() {
  if (modoSimulado) return simulado.obtenerEntregaActual();
  const r = await solicitud('GET', '/entregas/actual');
  return r.entrega;
}

// archivos: { video: {nombre_original, bytes, tipo} | {reutilizar:true},
//             adjuntos: [{nombre_original, bytes, tipo} | {reutilizar:"archivo"}] }
// → { version, expira_en, subidas: { video, adjuntos } }
export async function prepararVersion(archivos) {
  if (modoSimulado) return simulado.prepararVersion(archivos);
  return solicitud('POST', '/entregas/versiones', archivos);
}

// Sube un archivo directo a S3 con el enlace firmado. Usa XMLHttpRequest
// (y no fetch) porque es la forma de conocer el progreso de la subida.
// onProgreso recibe un número de 0 a 1.
export function subirArchivo(subida, archivo, onProgreso) {
  if (modoSimulado) return simulado.subirArchivo(subida, archivo, onProgreso);
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(subida.metodo || 'PUT', subida.url);
    Object.entries(subida.encabezados || {}).forEach(([k, v]) => xhr.setRequestHeader(k, v));
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgreso?.(e.loaded / e.total); };
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300)
      ? resolve()
      : reject(new ErrorApi(xhr.status, 'subida_fallida'));
    xhr.onerror = () => reject(new ErrorApi(0, 'subida_fallida'));
    xhr.send(archivo);
  });
}

// formulario: lo que escribe la persona + medidas del video (ver contrato)
// → JSON completo de la entrega
export async function confirmarVersion(version, formulario) {
  if (modoSimulado) return simulado.confirmarVersion(version, formulario);
  const r = await solicitud('POST', `/entregas/versiones/${version}/confirmar`, formulario);
  return r.entrega;
}
