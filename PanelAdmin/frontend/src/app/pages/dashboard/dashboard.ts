import {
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
export class Dashboard implements OnInit, OnDestroy {

  @ViewChild('graficoVisitas')
  graficoVisitas!: ElementRef<HTMLCanvasElement>;


  visitasSitio = 0;
  productosConsultados = 0;
  clicsWhatsapp = 0;

  productosRegistrados = 0;
  productosActivos = 0;
  productosDestacados = 0;

  usuariosRegistrados = 0;

  cargando = true;
  errorCarga = false;
  sinVisitas = false;

  private grafico?: Chart;


  constructor(
    private dashboardService: DashboardService
  ) {}


  ngOnInit(): void {

    this.cargarDashboard();

  }


  cargarDashboard(): void {

    this.cargando = true;
    this.errorCarga = false;


    this.dashboardService
      .obtenerDatosDashboard()
      .subscribe({

        next: (respuesta) => {

          const eventos =
            respuesta.eventos.eventos || [];

          const productos =
            respuesta.productos.productos || [];

          const usuarios =
            respuesta.usuarios.usuarios || [];


          // ==========================================
          // EVENTOS
          // ==========================================

          this.visitasSitio =
            eventos.filter(
              (evento: any) =>
                evento.tipo_evento ===
                'VISITA_SITIO'
            ).length;


          this.productosConsultados =
            eventos.filter(
              (evento: any) =>
                evento.tipo_evento ===
                'VER_PRODUCTO'
            ).length;


          this.clicsWhatsapp =
            eventos.filter(
              (evento: any) =>
                evento.tipo_evento ===
                'CLIC_WHATSAPP'
            ).length;


          // ==========================================
          // PRODUCTOS
          // ==========================================

          this.productosRegistrados =
            productos.length;


          this.productosActivos =
            productos.filter(
              (producto: any) =>
                producto.activo === true ||
                producto.activo === 1
            ).length;


          this.productosDestacados =
            productos.filter(
              (producto: any) =>
                producto.producto_destacado === true ||
                producto.producto_destacado === 1
            ).length;


          // ==========================================
          // USUARIOS
          // ==========================================

          this.usuariosRegistrados =
            usuarios.length;


          this.cargando = false;


          // Esperamos que Angular actualice el HTML
          // antes de generar la gráfica.
          setTimeout(
            () => {
              this.crearGraficoVisitas(
                eventos
              );
            },
            0
          );

        },


        error: (error) => {

          console.error(
            'Error al cargar el Dashboard:',
            error
          );

          this.errorCarga = true;
          this.cargando = false;

        }

      });

  }


  private crearGraficoVisitas(
    eventos: any[]
  ): void {

    const visitas =
      eventos.filter(
        (evento: any) =>
          evento.tipo_evento ===
          'VISITA_SITIO'
      );


    if (
      visitas.length === 0
    ) {

      this.sinVisitas = true;

      return;

    }


    this.sinVisitas = false;


    // ==========================================
    // AGRUPAR VISITAS POR FECHA
    // ==========================================

    const visitasPorFecha =
      new Map<
        string,
        {
          fecha: Date;
          cantidad: number;
        }
      >();


    for (
      const visita
      of visitas
    ) {

      const fecha =
        new Date(
          visita.fecha_hora
        );


      const clave =
        `${fecha.getFullYear()}-` +
        `${fecha.getMonth()}-` +
        `${fecha.getDate()}`;


      if (
        visitasPorFecha.has(
          clave
        )
      ) {

        visitasPorFecha.get(
          clave
        )!.cantidad++;

      }
      else {

        visitasPorFecha.set(
          clave,
          {
            fecha:
              new Date(
                fecha.getFullYear(),
                fecha.getMonth(),
                fecha.getDate()
              ),

            cantidad:
              1
          }
        );

      }

    }


    // ==========================================
    // ORDENAR POR FECHA
    // ==========================================

    const datosOrdenados =
      Array
        .from(
          visitasPorFecha.values()
        )
        .sort(
          (a, b) =>
            a.fecha.getTime() -
            b.fecha.getTime()
        );


    const etiquetas =
      datosOrdenados.map(
        dato =>
          dato.fecha.toLocaleDateString(
            'es-EC',
            {
              day: '2-digit',
              month: '2-digit'
            }
          )
      );


    const cantidades =
      datosOrdenados.map(
        dato =>
          dato.cantidad
      );


    // ==========================================
    // ELIMINAR GRÁFICA ANTERIOR
    // ==========================================

    if (
      this.grafico
    ) {

      this.grafico.destroy();

    }


    // ==========================================
    // CREAR GRÁFICA
    // ==========================================

    this.grafico =
      new Chart(
        this.graficoVisitas.nativeElement,
        {

          type: 'line',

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


  ngOnDestroy(): void {

    if (
      this.grafico
    ) {

      this.grafico.destroy();

    }

  }

}