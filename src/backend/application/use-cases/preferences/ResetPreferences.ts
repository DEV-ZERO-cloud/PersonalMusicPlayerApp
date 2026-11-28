import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { PreferencesRepository } from '../../../../domain/repositories/PreferencesRepository';

export class ResetPreferences {
  private preferencesRepo = container.resolve<PreferencesRepository>(TOKENS.PreferencesRepository);

  async execute(): Promise<void> {
    await this.preferencesRepo.resetPreferences();
  }
}