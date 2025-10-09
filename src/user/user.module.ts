import { Module } from '@nestjs/common';
import { UserRepositoryFactoryImpl } from './infrastructure/user.repository.factory-impl';

@Module({
  providers: [
    {
      provide: 'UserRepositoryFactory',
      useClass: UserRepositoryFactoryImpl,
    },
  ],
  exports: [
    {
      provide: 'UserRepositoryFactory',
      useClass: UserRepositoryFactoryImpl,
    },
  ],
})
export class UserModule {}
