import StatTypes from 'src/backend/shared/constants/StatTypes';

interface RecordedStatInfo {
  stats: Record<string, { count: number; bytes: number }>;
}

interface TranslatedStatInfo {
  stats: Record<string, number>;
}

interface MergedExamplesStatInfo {
  stats: Record<string, number>;
}

interface ExampleSuggestionReviewsInfo {
  stats: Record<string, { approvals: number; denials: number }>;
}

export interface FetchedStats {
  [StatTypes.RECORDINGS]?: RecordedStatInfo;
  [StatTypes.TRANSLATIONS]?: TranslatedStatInfo;
  [StatTypes.MERGED_EXAMPLE_SUGGESTIONS]?: MergedExamplesStatInfo;
  [StatTypes.EXAMPLE_SUGGESTION_REVIEWS]?: ExampleSuggestionReviewsInfo;
}
