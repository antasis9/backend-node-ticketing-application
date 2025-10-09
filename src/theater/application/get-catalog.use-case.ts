import { Inject, Injectable } from '@nestjs/common';
import type { UnitOfWork } from 'src/common/application/unit-of-work';
import { CatalogEntity } from '../domain/catalog.entity';
import type { TheaterRepositoryFactory } from '../domain/theater.repository.factory';

export class GetCatalogUseCaseIn {
  constructor(
    public readonly theaterId: string,
    public readonly catalogId: string,
  ) {}
}

export class GetCatalogUseCaseOut {
  constructor(public readonly catalogEntity: CatalogEntity | null) {}
}

@Injectable()
export class GetCatalogUseCase {
  constructor(
    @Inject('UnitOfWork')
    private readonly unitOfWork: UnitOfWork,
    @Inject('TheaterRepositoryFactory')
    private readonly theaterRepositoryFactory: TheaterRepositoryFactory,
  ) {}

  async execute(input: GetCatalogUseCaseIn): Promise<GetCatalogUseCaseOut> {
    const catalogEntity = await this.unitOfWork.execute(async (transaction) => {
      const theaterRepository =
        this.theaterRepositoryFactory.create(transaction);
      return theaterRepository.findCatalogByTheaterIdAndCatalogId(
        input.theaterId,
        input.catalogId,
      );
    });

    return new GetCatalogUseCaseOut(catalogEntity);
  }
}
