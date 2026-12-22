import { TestBed } from '@angular/core/testing';
import { CamaraService } from './camara';

describe('CamaraService', () => {
  let servicio: CamaraService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    servicio = TestBed.inject(CamaraService);
  });

  it('cierra sin transmitir errores cuando no existe una cámara activa', () => {
    expect(() => servicio.cerrar()).not.toThrow();
  });
});
