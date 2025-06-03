import { Module, forwardRef } from '@nestjs/common';
import { WeeklyOutputMetricPerformanceService } from './domain/weekly-output-metric-performance.service';
import { WeeklyOutputMetricRepository } from './adapters/database/weekly-output-metric.repository';
import { WeeklyOutputMetricPerformanceDataMapper } from './adapters/database/weekly-output-metric-performance.mapper';
import { UsersModule } from '../users/users.module';
import { RolesModule } from '../roles/roles.module';
import { DailyOutputMetricPerformanceDataMapper } from './adapters/database/daily-output-metric-performance.mapper';
import { DailyOutputMetricRepository } from './adapters/database/daily-output-metric.repository';
import { DailyClientMetricPerformanceDataMapper } from './adapters/database/daily-client-metric-performance.mapper';
import { DailyClientMetricRepository } from './adapters/database/daily-client-metric.repository';
import { MonthlyAggregatedMetricPerformanceDataMapper } from './adapters/database/monthly-output-metric-performance.mapper';
import { MonthlyAggregatedMetricRepository } from './adapters/database/monthly-output-metric.repository';

@Module({
  imports: [forwardRef(() => UsersModule), RolesModule],
  providers: [
    WeeklyOutputMetricPerformanceService,
    WeeklyOutputMetricPerformanceDataMapper,
    WeeklyOutputMetricRepository,
    DailyOutputMetricPerformanceDataMapper,
    DailyOutputMetricRepository,
    DailyClientMetricPerformanceDataMapper,
    DailyClientMetricRepository,
    MonthlyAggregatedMetricPerformanceDataMapper,
    MonthlyAggregatedMetricRepository,
  ],
  controllers: [],
  exports: [
    WeeklyOutputMetricPerformanceService,
    WeeklyOutputMetricPerformanceDataMapper,
    WeeklyOutputMetricRepository,
    DailyOutputMetricPerformanceDataMapper,
    DailyOutputMetricRepository,
    DailyClientMetricPerformanceDataMapper,
    DailyClientMetricRepository,
    MonthlyAggregatedMetricPerformanceDataMapper,
    MonthlyAggregatedMetricRepository,
  ],
})
export class PerformancesModule {}
