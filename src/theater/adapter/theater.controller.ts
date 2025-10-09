import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import {
  GetCatalogUseCase,
  GetCatalogUseCaseIn,
} from '../application/get-catalog.use-case';
import {
  GetCatalogsUseCase,
  GetCatalogsUseCaseIn,
} from '../application/get-catalogs.use-case';
import { GetTheatersUseCase } from '../application/get-theaters.use-case';
import { GetCatalogResponseDto } from './dto/get-catalog-response.dto';
import { GetCatalogsResponseDto } from './dto/get-catalogs-response.dto';
import { GetTheatersResponseDto } from './dto/get-theaters-response.dto';

@Controller()
export class TheaterController {
  constructor(
    private readonly getTheatersUseCase: GetTheatersUseCase,
    private readonly getCatalogsUseCase: GetCatalogsUseCase,
    private readonly getCatalogUseCase: GetCatalogUseCase,
  ) {}

  @Get('/v1/theaters')
  async getAll(): Promise<GetTheatersResponseDto> {
    const { theaters } = await this.getTheatersUseCase.execute();
    return GetTheatersResponseDto.fromEntities(theaters);
  }

  @Get('/v1/theaters/:theaterId/catalogs/:catalogId')
  async get(
    @Param('theaterId') theaterId: string,
    @Param('catalogId') catalogId: string,
  ) {
    const { catalogEntity } = await this.getCatalogUseCase.execute(
      new GetCatalogUseCaseIn(theaterId, catalogId),
    );

    if (catalogEntity === null) {
      throw new NotFoundException('catalog not found');
    }

    return GetCatalogResponseDto.fromEntity(catalogEntity);
  }

  @Get('/v1/theaters/:theaterId/catalogs')
  async getCatalogs(
    @Param('theaterId') theaterId: string,
  ): Promise<GetCatalogsResponseDto> {
    const { catalogEntities } = await this.getCatalogsUseCase.execute(
      new GetCatalogsUseCaseIn(theaterId),
    );
    return GetCatalogsResponseDto.fromEntities(catalogEntities);
  }
}
