import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild
} from '@angular/core';

import Chart from 'chart.js/auto';

import {
  DashboardService
} from '../../services/dashboard.service';


@Component({
  imports: [],
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard
  implements OnInit, OnDestroy {


  @ViewChild('graficoVisitas')
  graficoVisitas!:
    ElementRef<HTMLCanvasElement>;


  // ==========================================
  // INDICADORES DE EVENTOS
  // ==========================================

  visitasSitio = 0;

  productosConsultados = 0;

  clicsWhatsapp = 0;


  // ==========================================
  // INDICADORES ADMINISTRATIVOS
  // ==========================================

  productosRegistrados = 0;

  productosActivos = 0;

  productosDestacados = 0;

  usuariosRegistrados = 0;


  // ==========================================
  // ESTADOS DE LA VISTA
  // ==========================================

  cargando = true;

  errorCarga = false;

  sinVisitas = false;


  private grafico?: Chart;


  constructor(

    private dashboardService:
      DashboardService,

    private changeDetector:
      ChangeDetectorRef

  ) {}


  ngOnInit(): void {

    this.cargarDashboard();

  }


  // ==========================================
  // CARGAR INFORMACIÓN DEL DASHBOARD
  // ==========================================

  cargarDashboard(): void {

    this.cargando = true;

    this.errorCarga = false;

    this.sinVisitas = false;


    this.dashboardService
      .obtenerDatosDashboard()
      .subscribe({

        next: (
          respuesta
        ) => {

          const resumen =
            respuesta.resumen ?? {};


          // ======================================
          // EVENTOS
          // ======================================

          this.visitasSitio =
            Number(
              resumen.visitas_sitio ?? 0
            );


          this.productosConsultados =
            Number(
              resumen.productos_consultados ?? 0
            );


          this.clicsWhatsapp =
            Number(
              resumen.clics_whatsapp ?? 0
            );


          // ======================================
          // PRODUCTOS
          // ======================================

          this.productosRegistrados =
            Number(
              resumen.productos_registrados ?? 0
            );


          this.productosActivos =
            Number(
              resumen.productos_activos ?? 0
            );


          this.productosDestacados =
            Number(
              resumen.productos_destacados ?? 0
            );


          // ======================================
          // USUARIOS
          // ======================================

          this.usuariosRegistrados =
            Number(
              resumen.usuarios_registrados ?? 0
            );


          // ======================================
          // VISITAS POR FECHA
          // ======================================

          const visitasPorFecha =
            Array.isArray(
              resumen.visitas_por_fecha
            )
              ? resumen.visitas_por_fecha
              : [];


          this.sinVisitas =
            visitasPorFecha.length === 0;


          this.cargando =
            false;


          // ======================================
          // IMPORTANTE:
          // Forzar actualización del HTML
          // antes de utilizar el canvas
          // ======================================

          this.changeDetector
            .detectChanges();


          if (
            this.sinVisitas
          ) {

            this.destruirGrafico();

            return;

          }


          this.crearGraficoVisitas(
            visitasPorFecha
          );

        },


        error: (
          error
        ) => {

          console.error(
            'Error al cargar el Dashboard:',
            error
          );


          this.errorCarga =
            true;


          this.cargando =
            false;


          this.changeDetector
            .detectChanges();

        }

      });

  }


  // ==========================================
  // CREAR GRÁFICO DE VISITAS
  // ==========================================

  private crearGraficoVisitas(
    datos: any[]
  ): void {


    if (
      !this.graficoVisitas
        ?.nativeElement
    ) {

      console.error(
        'No se encontró el canvas del gráfico.'
      );

      return;

    }


    // ======================================
    // ETIQUETAS
    // ======================================

    const etiquetas =
      datos.map(
        dato => {

          const fecha =
            String(
              dato.fecha ?? ''
            );


          const partes =
            fecha.split('-');


          if (
            partes.length === 3
          ) {

            return (
              `${partes[2]}/` +
              `${partes[1]}`
            );

          }


          return fecha;

        }
      );


    // ======================================
    // CANTIDAD DE VISITAS
    // ======================================

    const cantidades =
      datos.map(
        dato =>
          Number(
            dato.cantidad ?? 0
          )
      );


    // ======================================
    // ELIMINAR GRÁFICO ANTERIOR
    // ======================================

    this.destruirGrafico();


    // ======================================
    // CREAR GRÁFICO
    // ======================================

    this.grafico =
      new Chart(

        this.graficoVisitas
          .nativeElement,

        {

          type:
            'line',


          data: {

            labels:
              etiquetas,


            datasets: [
              {

                label:
                  'Visitas',

                data:
                  cantidades,

                borderColor:
                  '#2563eb',

                backgroundColor:
                  'rgba(37, 99, 235, 0.12)',

                borderWidth:
                  2,

                pointRadius:
                  4,

                pointHoverRadius:
                  6,

                tension:
                  0.3,

                fill:
                  true

              }
            ]

          },


          options: {

            responsive:
              true,

            maintainAspectRatio:
              false,


            plugins: {

              legend: {

                display:
                  false

              }

            },


            scales: {

              y: {

                beginAtZero:
                  true,

                ticks: {

                  precision:
                    0,

                  stepSize:
                    1

                },

                title: {

                  display:
                    true,

                  text:
                    'Número de visitas'

                }

              },


              x: {

                title: {

                  display:
                    true,

                  text:
                    'Fecha'

                }

              }

            }

          }

        }

      );

  }


  // ==========================================
  // DESTRUIR GRÁFICO
  // ==========================================

  private destruirGrafico():
    void {

    if (
      this.grafico
    ) {

      this.grafico.destroy();

      this.grafico =
        undefined;

    }

  }


  // ==========================================
  // LIMPIEZA DEL COMPONENTE
  // ==========================================

  ngOnDestroy(): void {

    this.destruirGrafico();

  }

}