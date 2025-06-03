import { Inject, Injectable } from '@nestjs/common';
import { InjectEntityManager } from '@mikro-orm/nestjs';
import { contexts } from '../../../constants';
import {
  EntityManager,
  RequestContext,
  ValidationError,
} from '@mikro-orm/core';
import { UserDataMapper } from './user.mapper';
import { IUserRepository } from '../../domain/user.repository';
import {
  User,
  UserPrincipal,
  UserRecord,
} from '../../domain/models/user.model';
import { UserEntity } from './entities/main/user.entity';
import { PinoLogger } from 'nestjs-pino';

@Injectable()
export class UserRepository implements IUserRepository {
  constructor(
    @InjectEntityManager(contexts.MAIN)
    private readonly db: EntityManager,
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
    @Inject(UserDataMapper)
    private readonly mapper: UserDataMapper,
  ) {}

  async create(user: UserPrincipal): Promise<UserPrincipal> {
    const data = this.mapper.fromPrincipal(user);

    const hasPipe = this.containsPipe(data.email);
    if (hasPipe) throw new Error('Email cannot contain pipe character');

    this.db.create(UserEntity, data);
    this.db.persist(data);
    await this.db.flush();
    return this.mapper.toPrincipal(data);
  }

  async firstOrCreate(
    filters: any,
    principal: UserPrincipal,
  ): Promise<UserPrincipal> {
    this.logger.setContext(
      `${UserRepository.name} - ${this.firstOrCreate.name}`,
    );

    this.logger.info(
      `First or create user with filters ${JSON.stringify(filters)}`,
    );
    const page = 0;
    const limit = 1;
    const users = await this.search(limit, page, filters);
    const firstUser = users[0];

    if (firstUser != null) {
      this.logger.info(`User already exists ${JSON.stringify(firstUser)}`);
      return firstUser.principal;
    } else {
      this.logger.info('Creating new user');
      const data = this.mapper.fromPrincipal(principal);

      const hasPipe = this.containsPipe(data.email);
      if (hasPipe) throw new Error('Email cannot contain pipe character');

      this.db.create(UserEntity, data);
      this.db.persist(data);
      await this.db.flush();

      this.logger.info('User created', data);
      return this.mapper.toPrincipal(data);
    }
  }

  async delete(id: string): Promise<void> {
    const user = this.db.getReference(UserEntity, id);
    await this.db.remove(user).flush();
  }

  async get(id: string): Promise<User | null> {
    let user: UserEntity | null;

    try {
      user = await this.db.findOne(UserEntity, id);
    } catch (error) {
      if (
        error instanceof ValidationError &&
        error.message.includes(
          'Using global EntityManager instance methods for context specific actions is disallowed',
        )
      ) {
        user = await new Promise((resolve, reject) => {
          RequestContext.create(this.db, async () => {
            try {
              const result = await this.db.findOne(UserEntity, id);
              resolve(result);
            } catch (fallbackError) {
              reject(fallbackError);
            }
          });
        });
      } else {
        throw error;
      }
    }

    if (!user) return null;
    return this.mapper.toDomain(user);
  }

  async search(limit?: number, skip?: number, filters?: any): Promise<User[]> {
    let r: UserEntity[];

    try {
      r = await this.db.find(
        UserEntity,
        { ...filters },
        {
          limit,
          offset: skip,
        },
      );
    } catch (error) {
      if (
        error instanceof ValidationError &&
        error.message.includes(
          'Using global EntityManager instance methods for context specific actions is disallowed',
        )
      ) {
        r = await new Promise((resolve, reject) => {
          RequestContext.create(this.db, async () => {
            try {
              const result = await this.db.find(
                UserEntity,
                { ...filters },
                {
                  limit,
                  offset: skip,
                },
              );
              resolve(result);
            } catch (fallbackError) {
              reject(fallbackError);
            }
          });
        });
      } else {
        throw error;
      }
    }
    return r.map(x => this.mapper.toDomain(x));
  }

  async list(): Promise<User[]> {
    const data = await this.db.find(
      UserEntity,
      {},
      {
        limit: 50,
      },
    );
    return data.map(x => this.mapper.toDomain(x));
  }

  async update(id: string, props: UserRecord): Promise<UserPrincipal> {
    const v2 = this.mapper.fromRecord(props);
    const v1 = this.db.getReference(UserEntity, id);
    v2.id = v1.id;

    Object.assign(v1, v2);
    await this.db.flush();
    return this.mapper.toPrincipal(v1);
  }

  private containsPipe(str: string): boolean {
    return str.includes('|');
  }
}
