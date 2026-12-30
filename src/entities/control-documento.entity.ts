
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  Index,
} from 'typeorm';

@Entity('control_documentos')
@Index(['personaId', 'documento', 'etapa'], { unique: true })
export class ControlDocumento {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  personaId!: number;

  @Column()
  etapa!: string;

  @Column()
  documento!: string;

  @Column({ default: false })
  entregado!: boolean;

  @Column({ type: 'date', nullable: true })
  fechaEntrega!: Date | null;

  @Column({ type: 'varchar', nullable: true })
  usuarioEntrega!: string | null;

  @Column({ type: 'integer', nullable: true })
  plazoDias!: number | null;
}
