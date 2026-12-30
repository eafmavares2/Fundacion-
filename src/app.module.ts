
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { AppController } from './app.controller';
import { AppService } from './app.service';

import { AuthModule } from './auth/auth.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { PersonasModule } from './personas/personas.module';
import { AuditoriaModule } from './auditoria/auditoria.module';

import { Persona } from './entities/persona.entity';
import { Pais } from './entities/pais.entity';
import { Usuario } from './entities/usuario.entity';
import { Auditoria } from './entities/auditoria.entity';
import { ControlProcesosModule } from './control-procesos/control-procesos.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST'),
        port: config.get<number>('DB_PORT'),
        username: config.get<string>('DB_USERNAME'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_DATABASE'),
        entities: [Persona, Pais, Usuario, Auditoria],
        autoLoadEntities: true,
        synchronize: true,
      }),
    }),

    AuthModule,
    UsuariosModule,
    PersonasModule,
    AuditoriaModule,
    ControlProcesosModule,
  ],

  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
