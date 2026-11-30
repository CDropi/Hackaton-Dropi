// Error que devuelven todas las funciones de api.js (y del modo simulado).
// `codigo` es el campo error.codigo del contrato de TI; la app decide qué
// mostrar con él. `campos` viene en los errores de validación (422).
export class ErrorApi extends Error {
  constructor(status, codigo, mensaje = '', campos = null) {
    super(mensaje || codigo);
    this.mensaje = mensaje;
    this.status = status;
    this.codigo = codigo;
    this.campos = campos;
  }
}

const MENSAJES = {
  sin_conexion: 'No hay conexión. Revisa tu internet y vuelve a intentarlo.',
  entregas_cerradas: 'Las entregas ya cerraron.',
  sin_sesion: 'No pudimos identificarte para guardar tu entrega.',
  archivos_incompletos: 'Uno de tus archivos no terminó de subir. Vuelve a enviar tu entrega.',
  version_no_existe: 'No se pudo cerrar tu entrega. Vuelve a enviarla.',
  nada_para_reutilizar: 'No tienes un video anterior. Sube tu video.',
  subida_fallida: 'No se pudo subir el archivo. Revisa tu conexión e intenta de nuevo.',
};

// Mensaje para la persona. En errores de validación usa el primer campo
// que señale el backend.
export function mensajeDeError(err) {
  if (err?.codigo === 'validacion' && err.campos) {
    const primero = Object.values(err.campos)[0];
    if (primero) return primero;
  }
  return MENSAJES[err?.codigo] || err?.mensaje || 'Ocurrió un error. Intenta de nuevo.';
}
