import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';

import type { UnitOfWork } from './common/application/unit-of-work';
import type { IdGenerator } from './common/domain/id-generator';
import { CatalogEntity, CatalogTier } from './theater/domain/catalog.entity';
import { InventoryEntity } from './theater/domain/inventory.entity';
import { TheaterEntity } from './theater/domain/theater.entity';
import type { TheaterRepositoryFactory } from './theater/domain/theater.repository.factory';
import { UserEntity } from './user/domain/user.entity';
import type { UserRepositoryFactory } from './user/domain/user.repository.factory';

@Injectable()
export class MockDatabaseInitializer implements OnModuleInit {
  constructor(
    @Inject('IdGenerator')
    private idGenerator: IdGenerator,
    @Inject('UnitOfWork')
    private unitOfWork: UnitOfWork,
    @Inject('UserRepositoryFactory')
    private userRepositoryFactory: UserRepositoryFactory,
    @Inject('TheaterRepositoryFactory')
    private theaterRepositoryFactory: TheaterRepositoryFactory,
  ) {}

  async onModuleInit() {
    Logger.log('DataInitializeService initialized');

    return this.unitOfWork.execute(async (transaction) => {
      const userRepository = this.userRepositoryFactory.create(transaction);
      const theaterRepository =
        this.theaterRepositoryFactory.create(transaction);

      const userId = '77463d54-4779-415c-97cb-6f4c2ed89c61';

      if (await userRepository.findById(userId)) {
        return 'already initialized';
      }

      const userEntity = new UserEntity(userId, 'Seungmin Ha', new Date());
      await userRepository.insert(userEntity);

      const theaterEntity = new TheaterEntity(
        this.idGenerator.generate(),
        'Apollo Theater',
        'New York, NY',
        'A historic theater in Harlem, known for its rich cultural heritage and vibrant performances.',
        new Date(),
      );
      await theaterRepository.insert(theaterEntity);

      const vipCatalogEntity = new CatalogEntity(
        this.idGenerator.generate(),
        theaterEntity.id,
        CatalogTier.VIP,
        100,
        new InventoryEntity(10, 10),
        new Date(),
      );
      await theaterRepository.insertCatalog(vipCatalogEntity);

      const frontRowCatalogEntity = new CatalogEntity(
        this.idGenerator.generate(),
        theaterEntity.id,
        CatalogTier.FRONT_ROW,
        50,
        new InventoryEntity(30, 30),
        new Date(),
      );
      await theaterRepository.insertCatalog(frontRowCatalogEntity);

      const gaCatalogEntity = new CatalogEntity(
        this.idGenerator.generate(),
        theaterEntity.id,
        CatalogTier.GENERAL_ADMISSION,
        20,
        new InventoryEntity(60, 60),
        new Date(),
      );
      await theaterRepository.insertCatalog(gaCatalogEntity);

      return 'hello world';
    });
  }
}
