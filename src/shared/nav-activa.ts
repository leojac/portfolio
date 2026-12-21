/**
 * Elige la sección activa del menú según el scroll.
 * `tops` son las posiciones (getBoundingClientRect().top) de cada sección, en orden.
 * Gana la última sección cuyo inicio ya pasó la línea de referencia; al llegar al
 * final de la página gana la última, aunque sea corta y nunca alcance la línea.
 * Arriba del todo, antes de que alguna llegue a la línea, queda la primera.
 */
export function seccionActiva(tops: number[], linea: number, alFinal: boolean): number {
  if (tops.length === 0) return -1;
  if (alFinal) return tops.length - 1;
  let activa = 0;
  tops.forEach((top, index) => {
    if (top <= linea) activa = index;
  });
  return activa;
}

/** Marca con aria-current el enlace del menú de la sección que se está viendo. */
export function initializeNavActiva(nav: HTMLElement): void {
  const enlaces = [...nav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')];
  const secciones = enlaces.map((enlace) =>
    document.getElementById(decodeURIComponent(enlace.hash.slice(1))),
  );
  let pendiente = false;

  const actualizar = (): void => {
    pendiente = false;
    const tops = secciones.map((seccion) => seccion?.getBoundingClientRect().top ?? Infinity);
    // La línea queda un poco por debajo del encabezado fijo.
    const linea = nav.getBoundingClientRect().bottom + 24;
    const raiz = document.documentElement;
    const alFinal = window.innerHeight + window.scrollY >= raiz.scrollHeight - 2;
    const activa = seccionActiva(tops, linea, alFinal);
    enlaces.forEach((enlace, index) => {
      if (index === activa) enlace.setAttribute('aria-current', 'location');
      else enlace.removeAttribute('aria-current');
    });
  };

  const programar = (): void => {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(actualizar);
  };

  window.addEventListener('scroll', programar, { passive: true });
  window.addEventListener('resize', programar);
  actualizar();
}
