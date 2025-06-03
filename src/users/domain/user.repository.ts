import { User, UserPrincipal, UserRecord } from './models/user.model';

interface IUserRepository {
  list(): Promise<User[]>;

  get(id: string): Promise<User | null>;

  create(props: UserPrincipal): Promise<UserPrincipal>;

  firstOrCreate(filters: any, principal: UserPrincipal): Promise<UserPrincipal>;

  search(limit?: number, skip?: number, filters?: any): Promise<User[]>;

  update(id: string, props: UserRecord): Promise<UserPrincipal>;
}

export type { IUserRepository };
