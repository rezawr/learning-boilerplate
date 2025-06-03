import { Module, RequestMethod } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import loader from '../config/loader';
import { dbModules, redisModules, storeModules } from '../constants';
import { MigratorFactory } from './services/migrator.factory';
import { LoggerModule } from 'nestjs-pino';
import { LoggingConfig } from '../config/root/otel/logging.config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [loader],
      ignoreEnvFile: true,
      validationOptions: {
        allowUnknown: false,
        abortEarly: true,
      },
    }),

    LoggerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const cfg = config.get<LoggingConfig>('otel.logging');
        if (cfg == null) throw new Error('otel.logging is not defined');
        return {
          pinoHttp: {
            autoLogging: cfg.enableAutoAPILogging,
            level: cfg.level,
            transport: cfg.prettify
              ? {
                target: 'pino-pretty',
                options: {
                  colorize: true,
                  levelFirst: false,
                  translateTime: "yyyy-mm-dd'T'HH:MM:ss.l'Z'",
                  messageFormat: "{req.headers.x-correlation-id} [{context}] {msg}",
                  hideObject: true,
                },
              }
              : undefined,
            quietReqLogger: cfg.quietReqLogger,
          },
          exclude: [{ method: RequestMethod.ALL, path: '/' }],
        };
      },
    }),
    ...dbModules,
    ...storeModules,
    ...redisModules,
  ],
  providers: [MigratorFactory],
})
class MigrationModule {}

export { MigrationModule };
