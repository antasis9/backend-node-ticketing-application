import { Module } from '@nestjs/common';
import { TheaterController } from './adapter/theater.controller';
import { GetTheatersUseCase } from './application/get-theaters.use-case';
import { GetCatalogUseCase } from './application/get-catalog.use-case';
import { GetCatalogsUseCase } from './application/get-catalogs.use-case';
import { TheaterRepositoryFactoryImpl } from './infrastructure/theater.repository.factory-impl';

@Module({
  controllers: [TheaterController],
  providers: [
    GetTheatersUseCase,
    GetCatalogUseCase,
    GetCatalogsUseCase,
    {
      provide: 'TheaterRepositoryFactory',
      useClass: TheaterRepositoryFactoryImpl,
    },
  ],
  exports: [GetTheatersUseCase, 'TheaterRepositoryFactory'],
})
export class TheaterModule {}
