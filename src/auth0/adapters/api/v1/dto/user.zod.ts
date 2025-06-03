import { z } from 'zod';

const Auth0Schema = z.object({
  client_id: z.string().min(1),
  client_secret: z.string().min(1),
  audience: z.string().min(1),
  grant_type: z.enum(['client_credentials']),
});

export { Auth0Schema };
