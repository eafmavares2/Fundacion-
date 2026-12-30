
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ControlDocumento } from '../entities/control-documento.entity';
import { Persona } from '../entities/persona.entity';

const ETAPAS = [
  {
    nombre: 'INGRESO',
    documentos: [
      'Ficha de responsabilidad',
      'Indentificación del responsable del ingreso',
      'Ficha de ingreso',
      'Acta compromiso',
      'Ficha custodia objetos',
      'Acta entrega kits ingreso',
      'Acta entrega insumos',
      'Informe área educativa adaptación al grupo',
      'Informe social (preliminar)',
      'Informe psicológico (preliminar)',
      'Ficha de valoración de riesgo',
      'Regularizar medida de acogimiento',
    ],
  },
  {
    nombre: 'DIAGNÓSTICO INTEGRAL INTERDISCIPLINARIO',
    documentos: [
      'Informe área educativa adaptación al grupo',
      'Ingreso al SPAVT',
      'Informe social inicial',
      'Ficha de entrevista social inicial',
      'Visita domiciliaria',
      'Informe de visita domiciliaria',
      'Informe psicológico inicial (diagnóstico presuntivo)',
      'Ruta crítica',
      'Historía clínica',
      'Plan terapeútico',
      'Contacto inicial con la familia',
      'Atención médica inicial',
      'Activar sistema educativo',
      'Regularización de documentos de identidad',
      'Ficha de activación de servicios',
      'Ficha de coordinación interinstitucional',
    ],
  },
  {
    nombre: 'FORTALECIMIENTO INDIVIDUAL Y FAMILIAR',
    documentos: [
      'PAINA (1 mes)',
      'PAINA (4 meses)',
      'PAINA (7 meses)',
      'PAINA (10 meses)',
      'PGF (3 meses)',
      'PGF (6 meses)',
      'PGF (9 meses)',
      'Proyecto de vida',
      'Informe social de seguimiento',
      'Informe psicológico de seguimiento',
      'Ficha de activación de servicios (trimestral)',
    ],
  },
  {
    nombre: 'EGRESO',
    documentos: [
      'Informe social final',
      'Informe psicológico final',
      'Escrito legal solicitando reinserción',
      'Acta de reinserción o derivación',
    ],
  },
  {
    nombre: 'SEGUIMIENTO',
    documentos: [
      'Llamada telefónica o visita',
      'Informe de seguimiento',
    ],
  },
  {
    nombre: 'INFORME DE CIERRE',
    documentos: [],
  },
];

@Injectable()
export class ControlProcesosService {
  constructor(
    @InjectRepository(ControlDocumento)
    private readonly documentoRepo: Repository<ControlDocumento>,

    @InjectRepository(Persona)
    private readonly personaRepo: Repository<Persona>,
  ) {}

  async obtenerControl(personaId: number) {
    const persona = await this.personaRepo.findOne({
      where: { id: personaId },
    });

    if (!persona) {
      throw new NotFoundException('Persona no encontrada');
    }

    for (const etapa of ETAPAS) {
      for (const documento of etapa.documentos) {
        const existe = await this.documentoRepo.findOne({
          where: { personaId, documento, etapa: etapa.nombre },
        });

        if (!existe) {
          await this.documentoRepo.save(
            this.documentoRepo.create({
              personaId,
              etapa: etapa.nombre,
              documento,
              entregado: false,
              fechaEntrega: null,
              usuarioEntrega: null,
              plazoDias: null,
            }),
          );
        }
      }
    }

    const documentos = await this.documentoRepo.find({
      where: { personaId },
      order: { id: 'ASC' },
    });

    return {
      persona,
      etapas: ETAPAS.map((etapa) => ({
        nombre: etapa.nombre,
        documentos: documentos.filter(
          (d) => d.etapa === etapa.nombre,
        ),
      })),
    };
  }

  async actualizarDocumento(
    personaId: number,
    documentoId: number,
    entregado: boolean,
    usuario: string,
    plazoDias?: number | null,
  ) {
    const documento = await this.documentoRepo.findOne({
      where: { id: documentoId, personaId },
    });

    if (!documento) {
      throw new NotFoundException('Documento no encontrado');
    }

    documento.entregado = entregado;
    documento.fechaEntrega = entregado ? new Date() : null;
    documento.usuarioEntrega = entregado ? usuario : null;

    if (plazoDias !== undefined) {
      documento.plazoDias = plazoDias;
    }

    return this.documentoRepo.save(documento);
  }
}
