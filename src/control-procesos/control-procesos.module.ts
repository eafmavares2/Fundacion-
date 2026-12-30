
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ControlDocumento } from '../entities/control-documento.entity';
import { Persona } from '../entities/persona.entity';
import { ControlProcesosController } from './control-procesos.controller';
import { ControlProcesosService } from './control-procesos.service';

@Module({
  imports: [TypeOrmModule.forFeature([ControlDocumento, Persona])],
  controllers: [ControlProcesosController],
  providers: [ControlProcesosService],
})
export class ControlProcesosModule {}
