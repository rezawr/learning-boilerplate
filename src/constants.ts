import { OrmModule } from './infra/orm.module';
import { ICacheSeeder } from '../seeders/CacheSeeder';
import { StorageModule } from './infra/storage.module';
import { RedisModule } from './infra/redis.module';
import { Constructor } from '@mikro-orm/core';
import { Seeder } from '@mikro-orm/seeder';
import { IStorageSeeder } from '../seeders/StorageSeeder';
import { DatabaseSeeder as MainDatabaseSeeder } from 'seeders/database/main/DatabaseSeeder';
import { DatabaseSeeder as RedshiftDatabaseSeeder } from 'seeders/database/redshift/DatabaseSeeder';
import { DatabaseSeeder as GtiDatabaseSeeder } from 'seeders/database/gti/DatabaseSeeder';

//--scaffold database start--
const contexts = {
  GTI: 'gti',
  MAIN: 'main',
  REDSHIFT: 'redshift',
} as const;

const dbModules = [
  OrmModule.register(contexts.GTI),
  OrmModule.register(contexts.MAIN),
  OrmModule.register(contexts.REDSHIFT),
] as const;
//--scaffold database end--

//--scaffold cache start--
const redis = {
  REDIS: Symbol('redis'),
} as const;

const redisModules = [RedisModule.register('redis', redis)] as const;
//--scaffold cache end--

//--scaffold storage start--
const stores = {
  STORAGE: Symbol('storage'),
} as const;

const storeModules = [StorageModule.register('storage', stores)] as const;
//--scaffold storage end--

const dbSeeders: Record<string, Constructor<Seeder> | undefined | null> = {
  [contexts.GTI]: GtiDatabaseSeeder,
  [contexts.MAIN]: MainDatabaseSeeder,
  [contexts.REDSHIFT]: RedshiftDatabaseSeeder,
};

const redisSeeders: Record<symbol, ICacheSeeder | undefined | null> = {};

const storeSeeders: Record<symbol, IStorageSeeder | undefined | null> = {};

export {
  contexts,
  dbSeeders,
  dbModules,
  redis,
  stores,
  storeSeeders,
  storeModules,
  redisSeeders,
  redisModules,
};
