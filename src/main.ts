import 'reflect-metadata';
import './infra/tracing';

import { bootstrap, wait } from './bootstrap';

async function start() {
  await wait();
  const [app, host] = await bootstrap();
  await app.listen(host.port, host.host);
}

start().then();
