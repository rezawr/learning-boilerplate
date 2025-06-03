import { Inject, Injectable } from '@nestjs/common';
import { InjectEntityManager } from '@mikro-orm/nestjs';
import { contexts } from '../../../constants';
import { EntityManager } from '@mikro-orm/core';
import { UserDataMapper } from './user.mapper';
import { User } from '../../domain/models/user.model';
import { ManagerRmEntity } from './entities/main/manager-rm.entity';
import { UserEntity } from './entities/main/user.entity';

@Injectable()
export class ManagerRmRepository {
  constructor(
    @InjectEntityManager(contexts.MAIN)
    private readonly db: EntityManager,
    @Inject(UserDataMapper)
    private readonly mapper: UserDataMapper,
  ) {}

  async getRmsByManagerId(id: string): Promise<User[] | null> {
    const managerRm = await this.db.find(
      ManagerRmEntity,
      {
        manager: id,
      },
      { populate: ['manager', 'rm'] },
    );
    if (!managerRm) return null;
    const relationshipManagers = managerRm.map(managerRm => managerRm.rm);

    return relationshipManagers.map(rm => this.mapper.toDomain(rm));
  }

  async getManagerByRmId(id: string): Promise<User | null> {
    const managerRm = await this.db.findOne(
      ManagerRmEntity,
      {
        rm: id,
      },
      { populate: ['manager', 'rm'] },
    );
    if (!managerRm) return null;

    return this.mapper.toDomain(managerRm.manager);
  }

  async create(managerId: string, rmId: string): Promise<User[]> {
    const managerReference = this.db.getReference(UserEntity, managerId);
    const rmReference = this.db.getReference(UserEntity, rmId);

    const managerRm = new ManagerRmEntity();
    managerRm.manager = managerReference;
    managerRm.rm = rmReference;
    await this.db.persistAndFlush(managerRm);
    return [
      this.mapper.toDomain(managerRm.manager),
      this.mapper.toDomain(managerRm.rm),
    ];
  }
}
