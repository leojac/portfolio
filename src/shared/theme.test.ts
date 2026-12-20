import { describe, expect, it } from 'vitest';
import { parseTheme, readTheme, themeAttribute } from './theme';

describe('parseTheme', () => {
  it('acepta los tres modos', () => {
    expect(parseTheme('sistema')).toBe('sistema');
    expect(parseTheme('claro')).toBe('claro');
    expect(parseTheme('oscuro')).toBe('oscuro');
  });

  it('usa el sistema si el valor no es válido', () => {
    expect(parseTheme('otro')).toBe('sistema');
    expect(parseTheme('')).toBe('sistema');
    expect(parseTheme(null)).toBe('sistema');
    expect(parseTheme(undefined)).toBe('sistema');
  });
});

describe('readTheme', () => {
  it('lee la preferencia guardada', () => {
    expect(readTheme(() => 'oscuro')).toBe('oscuro');
  });

  it('usa el sistema si el almacenamiento está bloqueado', () => {
    expect(
      readTheme(() => {
        throw new Error('bloqueado');
      }),
    ).toBe('sistema');
  });
});

describe('themeAttribute', () => {
  it('sistema no pone atributo; claro y oscuro sí', () => {
    expect(themeAttribute('sistema')).toBeNull();
    expect(themeAttribute('claro')).toBe('light');
    expect(themeAttribute('oscuro')).toBe('dark');
  });
});
