import { describe, expect, it } from 'vitest';
import { seccionActiva } from './nav-activa';

describe('seccionActiva', () => {
  it('marca la primera si ninguna sección llegó a la línea', () => {
    expect(seccionActiva([200, 900, 1600], 80, false)).toBe(0);
  });

  it('marca la última sección que ya pasó la línea', () => {
    expect(seccionActiva([-700, 40, 600], 80, false)).toBe(1);
  });

  it('marca la última sección al llegar al final de la página', () => {
    expect(seccionActiva([-1500, -400, 300], 80, true)).toBe(2);
  });

  it('ignora secciones que no existen', () => {
    expect(seccionActiva([-300, Infinity], 80, false)).toBe(0);
  });

  it('devuelve -1 sin secciones', () => {
    expect(seccionActiva([], 80, true)).toBe(-1);
  });
});
