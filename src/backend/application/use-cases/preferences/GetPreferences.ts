import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { PreferencesRepository } from '../../../../domain/repositories/PreferencesRepository';

export class GetPreferences {
  private preferencesRepo = container.resolve<PreferencesRepository>(TOKENS.PreferencesRepository);

  async execute(): Promise<any> {
    return this.preferencesRepo.getPreferences();
  }
}