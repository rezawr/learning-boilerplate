class ChatwootAgentRecord {
  constructor(
    public chatwootAgentId: number,
    public name?: string,
    public email?: string,
    public role?: 'agent' | 'administrator',
  ) {}
}

export { ChatwootAgentRecord };
