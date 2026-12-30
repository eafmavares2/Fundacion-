import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-control-procesos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './control-procesos.html',
  styleUrl: './control-procesos.css',
})
export class ControlProcesosComponent implements OnInit {
  private readonly apiUrl = 'http://localhost:3000/control-procesos';

  personaId = 0;
  persona: any = null;
  etapas: any[] = [];
  cargando = true;
  guardando = false;
  error = '';
  mensaje = '';

  constructor(
    private http: HttpClient,
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.personaId = Number(this.route.snapshot.paramMap.get('personaId'));

    if (!this.personaId || Number.isNaN(this.personaId)) {
      this.error = 'No se recibió un beneficiario válido.';
      this.cargando = false;
      return;
    }

    this.cargarControl();
  }

  private getHeaders() {
    const nombre =
      typeof localStorage !== 'undefined'
        ? localStorage.getItem('usuarioNombre') || 'Usuario'
        : 'Usuario';

    const rol =
      typeof localStorage !== 'undefined'
        ? localStorage.getItem('usuarioRol') || 'USER'
        : 'USER';

    return {
      headers: {
        'x-user-role': rol,
        'x-user-name': nombre,
      },
    };
  }

  cargarControl(): void {
    this.cargando = true;
    this.error = '';
    this.mensaje = '';

    const url = `${this.apiUrl}/${this.personaId}?_=${Date.now()}`;

    this.http.get<any>(
      url,
      this.getHeaders(),
    ).subscribe({
      next: (respuesta) => {
        console.log('Respuesta del control:', respuesta);

        this.persona = respuesta.persona;
        this.etapas = respuesta.etapas || [];
        this.cargando = false;
      },
      error: (err) => {
        console.error('Error al cargar el control:', err);

        this.error =
          err.error?.message ||
          'No se pudo cargar el control de procesos.';

        this.cargando = false;
      },
    });
  }

  actualizarDocumento(documento: any): void {
    const plazo = documento.plazoDias;

    if (
      plazo !== null &&
      plazo !== undefined &&
      (Number(plazo) < 0 || !Number.isInteger(Number(plazo)))
    ) {
      this.error = 'El plazo debe ser un número entero igual o mayor que cero.';
      return;
    }

    this.guardando = true;
    this.error = '';
    this.mensaje = '';

    const datos = {
      entregado: Boolean(documento.entregado),
      plazoDias:
        plazo === '' || plazo === null || plazo === undefined
          ? null
          : Number(plazo),
    };

    this.http.patch(
      `${this.apiUrl}/${this.personaId}/documentos/${documento.id}`,
      datos,
      this.getHeaders(),
    ).subscribe({
      next: (respuesta: any) => {
        documento.entregado = respuesta.entregado;
        documento.fechaEntrega = respuesta.fechaEntrega;
        documento.usuarioEntrega = respuesta.usuarioEntrega;
        documento.plazoDias = respuesta.plazoDias;

        this.mensaje = 'Cambios guardados correctamente.';
        this.guardando = false;
      },
      error: (err) => {
        console.error('Error al guardar documento:', err);

        this.error =
          err.error?.message ||
          'No se pudieron guardar los cambios.';

        this.guardando = false;
      },
    });
  }

  fechaLimite(documento: any): Date | null {
    if (
      !this.persona?.fecha_ingreso ||
      documento.plazoDias === null ||
      documento.plazoDias === undefined ||
      documento.plazoDias === ''
    ) {
      return null;
    }

    const fecha = this.convertirFecha(this.persona.fecha_ingreso);

    if (!fecha) return null;

    fecha.setDate(fecha.getDate() + Number(documento.plazoDias));

    return fecha;
  }

  diasRetraso(documento: any): number {
    if (documento.entregado) return 0;

    const limite = this.fechaLimite(documento);

    if (!limite) return 0;

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    limite.setHours(0, 0, 0, 0);

    const diferencia = hoy.getTime() - limite.getTime();

    return diferencia > 0
      ? Math.floor(diferencia / (1000 * 60 * 60 * 24))
      : 0;
  }

  private convertirFecha(valor: string | Date): Date | null {
    if (!valor) return null;

    const texto = String(valor).substring(0, 10);
    const partes = texto.split('-');

    if (partes.length !== 3) return null;

    const fecha = new Date(
      Number(partes[0]),
      Number(partes[1]) - 1,
      Number(partes[2]),
    );

    return Number.isNaN(fecha.getTime()) ? null : fecha;
  }

  formatoFecha(fecha: Date | string | null): string {
    if (!fecha) return 'Sin fecha';

    const valor = fecha instanceof Date
      ? fecha
      : this.convertirFecha(fecha);

    if (!valor) return 'Sin fecha';

    return valor.toLocaleDateString('es-EC');
  }

  volver(): void {
    this.router.navigate(['/dashboard']);
  }
}
