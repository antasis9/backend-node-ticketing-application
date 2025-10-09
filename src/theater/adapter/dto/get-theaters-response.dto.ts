import { TheaterEntity } from 'src/theater/domain/theater.entity';
import { TheaterDto } from './theater.dto';

export class GetTheatersResponseDto {
  items: TheaterDto[];

  static fromEntities(entities: TheaterEntity[]): GetTheatersResponseDto {
    const getTheatersResponseDto = new GetTheatersResponseDto();
    getTheatersResponseDto.items = entities.map((entity) =>
      TheaterDto.fromEntity(entity),
    );
    return getTheatersResponseDto;
  }
}
