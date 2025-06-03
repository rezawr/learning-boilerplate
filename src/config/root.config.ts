import { Type } from 'class-transformer';
import { IsIn, IsString, ValidateNested } from 'class-validator';
import { AppConfig } from './root/app.config';
import { DatabaseConfig } from './root/database.config';
import { HostConfig } from './root/host.config';
import { CacheConfig } from './root/cache.config';
import { StorageConfig } from './root/storage.config';
import { OtelConfig } from './root/otel.config';
import {
  AlpacaConfig,
  Auth0Config,
  ChatwootConfig,
  GtiConfig,
} from './root/thirdparty.config';
import { CorsConfig } from './root/cors.config';

export class RootConfig {
  @IsString()
  @IsIn(['app', 'migration'])
  mode!: 'app' | 'migration';

  @ValidateNested()
  @Type(() => AppConfig)
  app!: AppConfig;

  @ValidateNested()
  @Type(() => HostConfig)
  host!: HostConfig;

  @ValidateNested()
  @Type(() => OtelConfig)
  otel!: OtelConfig;

  @ValidateNested({
    each: true,
  })
  @Type(() => DatabaseConfig)
  databases!: { [s: string]: DatabaseConfig };

  @ValidateNested({
    each: true,
  })
  @Type(() => CacheConfig)
  caches!: { [s: string]: CacheConfig };

  @ValidateNested({
    each: true,
  })
  @Type(() => StorageConfig)
  storages!: { [s: string]: StorageConfig };

  @ValidateNested({
    each: true,
  })
  @Type(() => GtiConfig)
  gti!: GtiConfig;

  @ValidateNested({
    each: true,
  })
  @Type(() => AlpacaConfig)
  alpaca!: AlpacaConfig;

  @ValidateNested({
    each: true,
  })
  @Type(() => Auth0Config)
  auth0!: Auth0Config;

  @ValidateNested({
    each: true,
  })
  @Type(() => CorsConfig)
  cors!: CorsConfig;

  @ValidateNested({
    each: true,
  })
  @Type(() => ChatwootConfig)
  chatwoot!: ChatwootConfig;
}
