import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { TrackRepository } from '../../../../domain/repositories/TrackRepository';

export interface SearchLibraryInput {
  query: string;
  filter?: any;
  pagination?: any;
}

export class SearchLibrary {
  private trackRepo = container.resolve<TrackRepository>(TOKENS.TrackRepository);

  async execute(input: SearchLibraryInput): Promise<any> {
    return this.trackRepo.search(input.query, input.filter, input.pagination);
  }
}