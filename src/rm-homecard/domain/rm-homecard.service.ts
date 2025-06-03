import { Inject, Injectable } from '@nestjs/common';
import { CustomerUserRepository } from 'src/users/adapters/database/customer-user.repository';
import {
  CustomerUserService,
  ICustomerUserService,
} from 'src/users/domain/customer-user.service';
import { User } from 'src/users/domain/models/user.model';
import { IUserService, UserService } from 'src/users/domain/user.service';

interface IRmHomecardService {
  list(): Promise<User[]>;
  get(id: string): Promise<User>;
  getCustomerUser(customerId: number): Promise<User[]>;
}

@Injectable()
class RmHomecardService implements IRmHomecardService {
  constructor(
    @Inject(CustomerUserRepository)
    private readonly customerUserRepo: CustomerUserRepository,
    @Inject(CustomerUserService)
    private customerUserService: ICustomerUserService,
    @Inject(UserService)
    private userService: IUserService,
  ) {}

  async list(): Promise<User[]> {
    const users = await this.customerUserRepo.list();

    // map the user id
    const userIds = users.map(x => x.principal.id);
    const filters = {
      user: {
        id: { $in: userIds },
      },
    };
    const customerUser = await this.customerUserRepo.search(filters);
    const customerUserMapByUserId: { [key: string]: number[] } = {};

    customerUser.forEach(item => {
      if (!customerUserMapByUserId[item.rmId]) {
        // Init the array if it doesnt exist
        customerUserMapByUserId[item.rmId] = [];
      }

      customerUserMapByUserId[item.rmId].push(item.customerId);
    });

    const result: User[] = users.map(user => {
      const customerIds = customerUserMapByUserId[user.principal.id] || [];

      return new User(
        user.principal,
        user.roles,
        user.permissions,
        customerIds,
      );
    });

    return result;
  }

  async get(id: string): Promise<User> {
    const user = await this.customerUserRepo.getUser(id);

    if (!user) throw new Error(`user with ${id} is not found`);

    const customerUser = await this.customerUserRepo.getByUserId(
      user.principal.id,
    );

    return new User(
      user.principal,
      user.roles,
      user.permissions,
      customerUser?.customerIds,
    );
  }

  async getCustomerUser(customerId: number): Promise<User[]> {
    const assignedRms = await this.customerUserService.getRmsAssignedToCustomer(
      customerId,
    );

    if (!assignedRms) return [];

    const userIds = assignedRms.map(x => x.rmId);
    const filters = {
      id: { $in: userIds },
    };

    const users = await this.userService.search(undefined, undefined, filters);

    return users;
  }
}

export { RmHomecardService, IRmHomecardService };
