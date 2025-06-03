import 'reflect-metadata';
import './infra/tracing';

import { command, wait } from './bootstrap';
import * as process from 'process';

wait()
  .then(() => command())
  .then(() => {
    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
