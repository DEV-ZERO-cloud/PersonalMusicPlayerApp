import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { LibraryScanner } from '../../../../domain/services/LibraryScanner';

export interface ScanLibraryInput {
  paths: string[];
}

export class ScanLibrary {
  private libraryScanner = container.resolve<LibraryScanner>(TOKENS.LibraryScanner);

  async execute(input: ScanLibraryInput): Promise<any> {
    return this.libraryScanner.scan(input.paths);
  }
}