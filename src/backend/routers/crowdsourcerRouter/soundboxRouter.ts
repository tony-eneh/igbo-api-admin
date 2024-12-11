/* eslint-disable max-len */
import express from 'express';
import {
  getRandomExampleSuggestionForTranscriptionReview,
  getRandomExampleSuggestionForTranslationReview,
  getRandomExampleSuggestionsToRecord,
  getRandomExampleSuggestionsToReview,
  getRandomExampleSuggestionsToTranscribe,
  getRandomExampleSuggestionsToTranslate,
  postExampleSuggestionAudio,
  putAudioForRandomExampleSuggestions,
  putExampleSuggestionTranscriptions,
  putRandomExampleSuggestionReviewsForTranscription,
  putRandomExampleSuggestionReviewsForTranslation,
  putRandomExampleSuggestionsToTranslate,
  putReviewForRandomExampleSuggestions,
} from 'src/backend/controllers/exampleSuggestions';
import { getTextImages, postTextImage } from 'src/backend/controllers/textImages';
import { getRandomWordSuggestions, putRandomWordSuggestions } from 'src/backend/controllers/wordSuggestions';
import injectSelfHostedDataSource from 'src/backend/middleware/injectSelfHostedDataSource';

import validateAudioRandomExampleSuggestionBody from 'src/backend/middleware/validateAudioRandomExampleSuggestionBody';
import validateExampleSuggestionAudio from 'src/backend/middleware/validateExampleSuggestionAudio';
import validateExampleSuggestionTranscription from 'src/backend/middleware/validateExampleSuggestionTranscription';
import validateIsMonolingual from 'src/backend/middleware/validateIsMonolingual';
import validateIsMultilingual from 'src/backend/middleware/validateIsMultilingual';
import validateRandomExampleSuggestionTranscriptionReviews from 'src/backend/middleware/validateRandomExampleSuggestionTranscriptionReviews';
import validateRandomExampleSuggestionTranslationBody from 'src/backend/middleware/validateRandomExampleSuggestionTranslationBody';
import validateRandomExampleSuggestionTranslationReviews from 'src/backend/middleware/validateRandomExampleSuggestionTranslationReviews';
import validateRandomWordSuggestionBody from 'src/backend/middleware/validateRandomWordSuggestionBody';
import validateReviewRandomExampleSuggestionBody from 'src/backend/middleware/validateReviewRandomExampleSuggestionBody';
import validateTextImages from 'src/backend/middleware/validateTextImages';
import Collection from 'src/shared/constants/Collection';

const soundboxRouter = express.Router();

/**
 * Word Suggestions
 */
soundboxRouter.get(`/${Collection.WORD_SUGGESTIONS}/random`, getRandomWordSuggestions);
soundboxRouter.put(
  `/${Collection.WORD_SUGGESTIONS}/random`,
  validateRandomWordSuggestionBody,
  putRandomWordSuggestions,
);

/**
 * Example Suggestions
 */

// Text-to-Audio
soundboxRouter.get(
  `/${Collection.EXAMPLE_SUGGESTIONS}/audio`,
  injectSelfHostedDataSource,
  getRandomExampleSuggestionsToRecord,
);
// Gets example suggestions to review
soundboxRouter.get(
  `/${Collection.EXAMPLE_SUGGESTIONS}/review`,
  injectSelfHostedDataSource,
  getRandomExampleSuggestionsToReview,
);
// Records audio for example suggestion
soundboxRouter.put(
  `/${Collection.EXAMPLE_SUGGESTIONS}/audio`,
  validateAudioRandomExampleSuggestionBody,
  injectSelfHostedDataSource,
  putAudioForRandomExampleSuggestions,
);
// Reviews audio for example suggestion
soundboxRouter.put(
  `/${Collection.EXAMPLE_SUGGESTIONS}/review`,
  validateReviewRandomExampleSuggestionBody,
  injectSelfHostedDataSource,
  putReviewForRandomExampleSuggestions,
);

// Translation
soundboxRouter.get(
  `/${Collection.EXAMPLE_SUGGESTIONS}/translate`,
  validateIsMultilingual,
  injectSelfHostedDataSource,
  getRandomExampleSuggestionsToTranslate,
);
soundboxRouter.get(
  `/${Collection.EXAMPLE_SUGGESTIONS}/translate/review`,
  validateIsMultilingual,
  injectSelfHostedDataSource,
  getRandomExampleSuggestionForTranslationReview,
);
soundboxRouter.put(
  `/${Collection.EXAMPLE_SUGGESTIONS}/translate`,
  validateRandomExampleSuggestionTranslationBody,
  injectSelfHostedDataSource,
  putRandomExampleSuggestionsToTranslate,
);
soundboxRouter.put(
  `/${Collection.EXAMPLE_SUGGESTIONS}/translate/review`,
  validateRandomExampleSuggestionTranslationReviews,
  injectSelfHostedDataSource,
  putRandomExampleSuggestionReviewsForTranslation,
);

// Audio-to-Text
soundboxRouter.post(
  `/${Collection.EXAMPLE_SUGGESTIONS}/audio`,
  validateIsMonolingual,
  validateExampleSuggestionAudio,
  injectSelfHostedDataSource,
  postExampleSuggestionAudio,
);
soundboxRouter.get(
  `/${Collection.EXAMPLE_SUGGESTIONS}/transcribe`,
  validateIsMonolingual,
  injectSelfHostedDataSource,
  getRandomExampleSuggestionsToTranscribe,
);
soundboxRouter.put(
  `/${Collection.EXAMPLE_SUGGESTIONS}/transcribe`,
  validateIsMonolingual,
  validateExampleSuggestionTranscription,
  injectSelfHostedDataSource,
  putExampleSuggestionTranscriptions,
);
soundboxRouter.get(
  `/${Collection.EXAMPLE_SUGGESTIONS}/transcribe/review`,
  validateIsMonolingual,
  injectSelfHostedDataSource,
  getRandomExampleSuggestionForTranscriptionReview,
);
soundboxRouter.put(
  `/${Collection.EXAMPLE_SUGGESTIONS}/transcribe/review`,
  validateIsMonolingual,
  validateRandomExampleSuggestionTranscriptionReviews,
  injectSelfHostedDataSource,
  putRandomExampleSuggestionReviewsForTranscription,
);

/**
 * Text Images
 */
soundboxRouter.get(`/${Collection.TEXT_IMAGES}`, getTextImages);
soundboxRouter.post(`/${Collection.TEXT_IMAGES}`, validateTextImages, postTextImage);

export default soundboxRouter;
