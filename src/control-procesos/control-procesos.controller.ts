

import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
  Headers,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { RolesGuard } from '../auth/roles.guard';
import { ControlProcesosService } from './control-procesos.service';

@Controller('control-procesos')
@UseGuards(RolesGuard)
export class ControlProcesosController {
  constructor(
    private readonly controlService: ControlProcesosService,
  ) {}

  @Get(':personaId')
  obtener(
    @Param('personaId', ParseIntPipe) personaId: number,
  ) {
    return this.controlService.obtenerControl(personaId);
  }

  @Patch(':personaId/documentos/:documentoId')
  actualizar(
    @Param('personaId', ParseIntPipe) personaId: number,
    @Param('documentoId', ParseIntPipe) documentoId: number,
    @Body() body: { entregado: boolean; plazoDias?: number | null },
    @Headers('x-user-name') usuario = 'Usuario',
  ) {
    return this.controlService.actualizarDocumento(
      personaId,
      documentoId,
      body.entregado,
      usuario,
      body.plazoDias,
    );
  }
}

