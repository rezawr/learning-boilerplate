import { Temporal } from '@js-temporal/polyfill';

enum CHATWOOT_CREATION_STATUS {
  FAILED = 'Failed',
  DUPLICATE = 'Duplicate',
  SUCCESS = 'Success',
}

class ChatwootContact {
  constructor(readonly principal: ChatwootContactPrincipal) {}
}

class ChatwootContactPrincipal {
  constructor(
    readonly id: string,
    readonly record: ContactRecord,
    readonly chatwootRecord?: ChatwootContactRecord,
  ) {}
}

class ContactRecord {
  constructor(
    public chatwootContactId: string,
    public sourceId: string,
    public inboxId: string,
    public userId: number,
    public createdAt: Temporal.Instant,
    public updatedAt: Temporal.Instant,
  ) {}
}

class ChatwootContactRecord {
  constructor(
    public chatwootId: string,
    public sourceId: string,
    public inboxId: string,
  ) {}
}

export {
  ChatwootContact,
  ChatwootContactPrincipal,
  ContactRecord,
  ChatwootContactRecord,
  CHATWOOT_CREATION_STATUS,
};
