import { describe, should } from 'vitest';

should();

describe('UserController', () => {
  // let app: NestFastifyApplication;

  // beforeEach(async () => {
  //   const moduleRef = await Test.createTestingModule({
  //     imports: [AppModule],
  //   }).compile();
  //
  //   app = moduleRef.createNestApplication<NestFastifyApplication>(
  //     new FastifyAdapter(),
  //   );
  //
  //   app.enableVersioning({ type: VersioningType.URI });
  //   app.setGlobalPrefix('api');
  //
  //   await app.init();
  //   await app.getHttpAdapter().getInstance().ready();
  //
  //   // const setups = Promise.all([
  //   //   // setupDatabase(app, contexts.MAIN, DatabaseSeederMain),
  //   //   // setupCache(app, redis.MAIN, new ExampleSeeder()),
  //   //   // setupStorage(app, stores.MAIN),
  //   // ]);
  //   // await setups;
  // });

  it('/api/v1/users/me (GET)', async () => {
    'a'.should.equal('a');
  });
});
