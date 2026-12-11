import SuggestionSourceEnum from 'src/backend/shared/constants/SuggestionSourceEnum';

/**
 * Only Example Suggestions that come from the Nkọwa okwu site should notify their authors
 * when they get merged or denied, to avoid confusing platform contributors.
 * @param exampleSuggestion Example Suggestion (or the merged Example data) with its origin
 * @returns Whether the author should receive a merged or rejected email
 */
const shouldEmailExampleSuggestionAuthor = (
  exampleSuggestion: { origin?: SuggestionSourceEnum | string } = {},
): boolean => exampleSuggestion?.origin === SuggestionSourceEnum.COMMUNITY;

export default shouldEmailExampleSuggestionAuthor;
