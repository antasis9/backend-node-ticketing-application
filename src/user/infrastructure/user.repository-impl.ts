import { User } from '@prisma/client';
import { PrismaTransactionClient } from 'src/common/infrastructure/prisma-unit-of-work';
import { UserEntity } from '../domain/user.entity';
import { UserRepository } from '../domain/user.repository';

export class UserRepositoryImpl implements UserRepository {
  constructor(private prisma: PrismaTransactionClient) {}

  async findById(id: string): Promise<UserEntity | null> {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      return null;
    }
    return this.convertTo(user);
  }

  async insert(user: UserEntity): Promise<UserEntity> {
    const createdUser = await this.prisma.user.create({
      data: {
        id: user.id,
        name: user.name,
        createdAt: user.createdAt,
      },
    });

    return this.convertTo(createdUser);
  }

  private convertTo(user: User): UserEntity {
    return new UserEntity(user.id, user.name, user.createdAt);
  }
}
