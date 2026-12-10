import { describe, it, expect } from 'vitest';
import { isGitHubRepoUrl, parseGitHubRepoUrl, formatRepoName } from '../githubUtils';

describe('isGitHubRepoUrl & parseGitHubRepoUrl', () => {
  it('accepts valid HTTPS, bare, .git, and subpath GitHub repo URLs', () => {
    expect(isGitHubRepoUrl('https://github.com/Qualestrom/kweyl_portfolio')).toBe(true);
    expect(isGitHubRepoUrl('github.com/Qualestrom/m7-grand-prix-rsvp.git')).toBe(true);
    expect(isGitHubRepoUrl('https://www.github.com/Qualestrom/CRADLE_PROJECT/tree/main')).toBe(true);

    expect(parseGitHubRepoUrl('https://github.com/Qualestrom/kweyl_portfolio/')).toEqual({
      owner: 'Qualestrom',
      repo: 'kweyl_portfolio',
    });
    expect(parseGitHubRepoUrl('github.com/Qualestrom/m7-grand-prix-rsvp.git')).toEqual({
      owner: 'Qualestrom',
      repo: 'm7-grand-prix-rsvp',
    });
  });

  it('rejects non-GitHub, profile-only, and empty values', () => {
    expect(isGitHubRepoUrl('')).toBe(false);
    expect(isGitHubRepoUrl('https://github.com/Qualestrom')).toBe(false);
    expect(isGitHubRepoUrl('https://gitlab.com/user/repo')).toBe(false);
    expect(parseGitHubRepoUrl('https://github.com/Qualestrom')).toBeNull();
  });
});

describe('formatRepoName', () => {
  it('formats kebab-case, snake_case, and camelCase while keeping short uppercase acronyms', () => {
    expect(formatRepoName('ai-analytics-dashboard')).toBe('Ai Analytics Dashboard');
    expect(formatRepoName('react_portfolio_v2')).toBe('React Portfolio V2');
    expect(formatRepoName('AI_CMS_App')).toBe('AI CMS App');
    expect(formatRepoName('portfolioTracker')).toBe('Portfolio Tracker');
    expect(formatRepoName('')).toBe('');
  });
});
