import { Inject, Injectable } from '@nestjs/common';
import type { UnitOfWork } from 'src/common/application/unit-of-work';
import { CatalogEntity } from '../domain/catalog.entity';
import type { TheaterRepositoryFactory } from '../domain/theater.repository.factory';

export class GetCatalogsUseCaseIn {
  constructor(public readonly theaterId: string) {}
}

export class GetCatalogsUseCaseOut {
  constructor(public readonly catalogEntities: CatalogEntity[]) {}
}

@Injectable()
export class GetCatalogsUseCase {
  constructor(
    @Inject('UnitOfWork')
    private readonly unitOfWork: UnitOfWork,
    @Inject('TheaterRepositoryFactory')
    private readonly theaterRepositoryFactory: TheaterRepositoryFactory,
  ) {}

  async execute(input: GetCatalogsUseCaseIn): Promise<GetCatalogsUseCaseOut> {
    const catalogEntities = await this.unitOfWork.execute(
      async (transaction) => {
        const theaterRepository =
          this.theaterRepositoryFactory.create(transaction);
        return theaterRepository.findCatalogByTheaterId(input.theaterId);
      },
    );

    return new GetCatalogsUseCaseOut(catalogEntities);
  }
}
