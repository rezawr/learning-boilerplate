import { Module } from '@nestjs/common';
import { MigrationModule } from './infra/migration.module';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { AppController } from './app.controller';
import { FastifyMulterModule } from '@nest-lab/fastify-multer';
import { OpenTelemetryModule } from 'nestjs-otel';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MetricsConfig } from './config/root/otel/metrics.config';
import { CustomersModule } from './customers/customers.module';
import { UsersModule } from './users/users.module';
import { PerformancesModule } from './performances/performances.module';
import { RolesModule } from './roles/roles.module';
import { FundingModule } from './fundings/funding.module';
import { GtiModule } from './gti/gti.module';
import { PortfoliosModule } from './portfolios/portfolios.module';
import { NotesModule } from './notes/notes.module';
import { StatusLogModule } from './customer-status-logs/status-log.module';
import { CallLogsModule } from './call-logs/call-logs.module';
import { MessagesModule } from './messages/messages.module';
import { RecipientsModule } from './recipients/recipients.module';
import { CustomerCallPriorityModule } from './customer-call-priority/customer-call-priority.module';
import { RmHomecardModule } from './rm-homecard/rm-homrcard.module';
import { FilesModule } from './file/file.module';

@Module({
  imports: [
    MigrationModule,
    FastifyMulterModule.register({}),

    // modules

    MikroOrmModule.forMiddleware(),

    OpenTelemetryModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const c = config.get<MetricsConfig>('otel.metrics');
        if (c == null) throw new Error('otel.metrics is not defined');
        return {
          metrics: {
            hostMetrics: c.hostMetrics,
            apiMetrics: {
              enable: c.api.enable,
              defaultAttributes: c.api.defaultAttributes,
              ignoreRoutes: c.api.ignoreRoutes,
              ignoreUndefinedRoutes: c.api.ignoreUndefinedRoutes,
            },
          },
        };
      },
    }),

    CustomersModule,

    UsersModule,

    PerformancesModule,

    RolesModule,

    GtiModule,

    FundingModule,

    PortfoliosModule,

    NotesModule,

    StatusLogModule,

    CallLogsModule,

    MessagesModule,

    RecipientsModule,

    CustomerCallPriorityModule,

    FilesModule,

    RmHomecardModule,
  ],
  controllers: [AppController],
  providers: [],
})
export class AppModule {}
