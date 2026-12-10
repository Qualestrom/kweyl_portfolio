import { describe, it, expect } from 'vitest';
import {
  DEFAULT_CONFIG,
  DEFAULT_GITHUB_URL,
  DEFAULT_LINKEDIN_URL,
  normalizeSocialLinks,
} from '../defaultConfig';

describe('normalizeSocialLinks', () => {
  it('returns default socials when input is undefined, null, or empty', () => {
    expect(normalizeSocialLinks()).toEqual(DEFAULT_CONFIG.heroSocials);
    expect(normalizeSocialLinks(null)).toEqual(DEFAULT_CONFIG.heroSocials);
    expect(normalizeSocialLinks([])).toEqual(DEFAULT_CONFIG.heroSocials);
  });

  it('upgrades bare placeholder LinkedIn and GitHub URLs to verified profiles', () => {
    const result = normalizeSocialLinks([
      { id: '1', url: 'https://github.com', label: 'GitHub Profile' },
      { id: '2', url: 'https://linkedin.com', label: 'LinkedIn Profile' },
      { id: '3', url: 'https://www.linkedin.com/', label: 'LinkedIn Trailing Slash' },
      { id: '4', url: 'http://linkedin.com', label: 'LinkedIn HTTP' },
    ]);

    expect(result).toEqual([
      { id: '1', url: DEFAULT_GITHUB_URL, label: 'GitHub Profile' },
      { id: '2', url: DEFAULT_LINKEDIN_URL, label: 'LinkedIn Profile' },
      { id: '3', url: DEFAULT_LINKEDIN_URL, label: 'LinkedIn Trailing Slash' },
      { id: '4', url: DEFAULT_LINKEDIN_URL, label: 'LinkedIn HTTP' },
    ]);
  });

  it('preserves specific custom profile URLs verbatim while trimming whitespace', () => {
    const result = normalizeSocialLinks([
      { id: '1', url: '  https://github.com/custom-user  ', label: 'GitHub' },
      { id: '2', url: 'https://linkedin.com/in/someone-else', label: 'LinkedIn' },
    ]);

    expect(result).toEqual([
      { id: '1', url: 'https://github.com/custom-user', label: 'GitHub' },
      { id: '2', url: 'https://linkedin.com/in/someone-else', label: 'LinkedIn' },
    ]);
  });
});
