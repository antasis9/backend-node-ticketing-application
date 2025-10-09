import { TheaterEntity } from 'src/theater/domain/theater.entity';

export class TheaterDto {
  /**
   * Theater Id
   */
  id: string;

  /**
   * Theater name
   */
  name: string;

  /**
   * Theater location
   */
  location: string;

  /**
   * Theater description
   */
  description: string;

  /**
   * Theater creation date
   */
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
