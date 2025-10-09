import { Inject, Injectable } from '@nestjs/common';
import type { UnitOfWork } from 'src/common/application/unit-of-work';
import type { TheaterRepositoryFactory } from '../domain/theater.repository.factory';
import { TheaterEntity } from '../domain/theater.entity';

export class GetTheatersUseCaseOut {
  constructor(public readonly theaters: TheaterEntity[]) {}
}

@Injectable()
export class GetTheatersUseCase {
  constructor(
    @Inject('UnitOfWork')
    private readonly unitOfWork: UnitOfWork,
    @Inject('TheaterRepositoryFactory')
    private theaterRepositoryFactory: TheaterRepositoryFactory,
  ) {}

  async execute(): Promise<GetTheatersUseCaseOut> {
    return this.unitOfWork.execute(async (transaction) => {
      const theaterRepository =
        this.theaterRepositoryFactory.create(transaction);

      const theaterEntities = await theaterRepository.findAll();

      return new GetTheatersUseCaseOut(theaterEntities);
    });
  }
}
