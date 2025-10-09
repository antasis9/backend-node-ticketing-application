import { TheaterEntity } from 'src/theater/domain/theater.entity';

export class TheaterDto {
  id: string;
  name: string;
  location: string;
  description: string;
  createdAt: Date;

  static fromEntity(entity: TheaterEntity): TheaterDto {
    const dto = new TheaterDto();
    dto.id = entity.id;
    dto.name = entity.name;
    dto.location = entity.location;
    dto.description = entity.description;
    dto.createdAt = entity.createdAt;
    return dto;
  }
}
