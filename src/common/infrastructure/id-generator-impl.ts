import { v4 as uuidv4 } from 'uuid';
import { IdGenerator } from '../domain/id-generator';

export class IdGeneratorImpl implements IdGenerator {
  // TODO: Here we use UUID v4 for simplicity, but in a real-world application,
  // we might want to use a more robust solution like a snowflake id generator.
  public generate(): string {
    return uuidv4();
  }
}
