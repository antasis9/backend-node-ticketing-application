import { UserEntity } from './user.entity';

export interface UserRepository {
  findById(id: string): Promise<UserEntity | null>;

  insert(user: UserEntity): Promise<UserEntity>;
}
