import { describe, expect, it } from 'vitest';
import { appConfig } from '../config/app.config';
import i18n from './i18n';

describe('branding through i18n', () => {
  it('resolves the app name token in every language', () => {
    for (const lng of ['en', 'bn', 'ar']) {
      expect(i18n.t('app.name', { lng })).toBe(appConfig.name);
      expect(i18n.t('auth.title', { lng })).toContain(appConfig.name);
      expect(i18n.t('disclaimer', { lng })).toContain(appConfig.name);
    }
  });
});
