const CLAVE = 'fitme.session';

/**
 * El token de sesión, guardado en el navegador.
 *
 * La API también deja una cookie `httpOnly`, que es más segura porque el
 * JavaScript de la página no puede leerla. Pero esa cookie sólo llega si el
 * panel y la API comparten dominio: servidos en dominios distintos pasa a ser
 * una cookie de terceros, y los navegadores la bloquean —Safari siempre,
 * Chrome cada vez más—. El resultado es exactamente lo que se ve: el login
 * responde bien y todo lo que sigue da 401.
 *
 * Así que el token viaja además en la cabecera `Authorization`, que ningún
 * navegador bloquea. Si algún día el panel y la API quedan bajo el mismo
 * dominio, la cookie vuelve a alcanzar sola y esto deja de hacer falta.
 */
export function readToken(): string | null {
  try {
    return window.localStorage.getItem(CLAVE);
  } catch {
    // Modo privado de Safari, o almacenamiento deshabilitado: queda la cookie.
    return null;
  }
}

export function saveToken(token: string): void {
  try {
    window.localStorage.setItem(CLAVE, token);
  } catch {
    /* sin dónde guardarlo, seguimos con la cookie */
  }
}

export function clearToken(): void {
  try {
    window.localStorage.removeItem(CLAVE);
  } catch {
    /* no hay nada que limpiar */
  }
}
