import SuggestionSourceEnum from 'src/backend/shared/constants/SuggestionSourceEnum';
import shouldEmailExampleSuggestionAuthor from '../shouldEmailExampleSuggestionAuthor';

describe('shouldEmailExampleSuggestionAuthor', () => {
  it('emails authors of example suggestions from Nkọwa okwu', () => {
    expect(shouldEmailExampleSuggestionAuthor({ origin: SuggestionSourceEnum.COMMUNITY })).toBe(true);
  });

  it('does not email authors of example suggestions from other sources', () => {
    [
      SuggestionSourceEnum.INTERNAL,
      SuggestionSourceEnum.IGBO_SPEECH,
      SuggestionSourceEnum.IGBO_WIKIMEDIANS,
      SuggestionSourceEnum.BBC,
    ].forEach((origin) => {
      expect(shouldEmailExampleSuggestionAuthor({ origin })).toBe(false);
    });
  });

  it('does not email authors when the origin is missing', () => {
    expect(shouldEmailExampleSuggestionAuthor({})).toBe(false);
    expect(shouldEmailExampleSuggestionAuthor(undefined)).toBe(false);
  });
});
