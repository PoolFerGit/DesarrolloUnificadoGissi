import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { Dashboard } from './dashboard';
import { DashboardService } from '../../services/dashboard.service';

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [{
        provide: DashboardService,
        // pruebas: respuestas controladas para estados vacíos y errores.
        useValue: {
          obtenerDatosDashboard: () => of({
            resumen: {
              visitas_sitio: 0,
              productos_consultados: 0,
              clics_whatsapp: 0,
              productos_registrados: 0,
              productos_activos: 0,
              productos_destacados: 0,
              usuarios_registrados: 0,
              visitas_por_fecha: []
            }
          })
        }
      }]
    }).compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('completa días sin visitas dentro del rango', () => {
    const resultado = (component as any).completarDiasSinVisitas([
      { fecha: '2026-12-18', cantidad: 3 },
      { fecha: '2026-12-20', cantidad: 2 }
    ]);

    // pruebas: 19 debe existir con cero y conservarse el intervalo completo.
    expect(resultado).toEqual([
      { fecha: '2026-12-18', cantidad: 3 },
      { fecha: '2026-12-19', cantidad: 0 },
      { fecha: '2026-12-20', cantidad: 2 }
    ]);
  });

  it('retorna vacío cuando no hay visitas registradas', () => {
    expect((component as any).completarDiasSinVisitas([])).toEqual([]);
  });
});
