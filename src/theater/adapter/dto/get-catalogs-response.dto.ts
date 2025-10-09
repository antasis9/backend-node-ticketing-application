import { CatalogEntity } from 'src/theater/domain/catalog.entity';
import { CatalogDto } from './catalog.dto';

export class GetCatalogsResponseDto {
  items: CatalogDto[];

  static fromEntities(
    catalogEntities: CatalogEntity[],
  ): GetCatalogsResponseDto {
    const responseDto = new GetCatalogsResponseDto();
    responseDto.items = catalogEntities.map((catalogEntity) =>
      CatalogDto.fromEntity(catalogEntity),
    );
    return responseDto;
  }
}
