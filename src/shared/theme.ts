export const THEMES = ['sistema', 'claro', 'oscuro'] as const;
export type Theme = (typeof THEMES)[number];

export const THEME_KEY = 'tema';

/** Devuelve la preferencia si es válida; "sistema" en cualquier otro caso (corrupta, vacía, etc.). */
export function parseTheme(valor: string | null | undefined): Theme {
  return THEMES.find((tema) => tema === valor) ?? 'sistema';
}

/** Valor de `data-theme` en <html>; `null` = sin atributo, manda el sistema operativo. */
export function themeAttribute(preferencia: Theme): 'light' | 'dark' | null {
  if (preferencia === 'claro') return 'light';
  if (preferencia === 'oscuro') return 'dark';
  return null;
}

/** `localStorage` puede no existir o lanzar (modo privado, datos bloqueados). */
export function readTheme(leer: () => string | null): Theme {
  try {
    return parseTheme(leer());
  } catch {
    return 'sistema';
  }
}
