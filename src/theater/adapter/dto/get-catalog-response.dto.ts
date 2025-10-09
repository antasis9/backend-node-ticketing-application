import { CatalogEntity } from 'src/theater/domain/catalog.entity';
import { CatalogDto } from './catalog.dto';

export class GetCatalogResponseDto extends CatalogDto {
  static fromEntity(catalogEntity: CatalogEntity): GetCatalogResponseDto {
    return CatalogDto.fromEntity(catalogEntity);
  }
}
