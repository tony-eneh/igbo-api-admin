import { NextFunction, Response } from 'express';
import { assign, compact, map, omit } from 'lodash';
import moment from 'moment';
import mongoose from 'mongoose';
import { getAudioPronunciationsBySpeakerIdAndProjectIdHelper } from 'src/backend/controllers/audioPronunciations';
import createExampleSuggestion from 'src/backend/controllers/exampleSuggestions/helpers/createExampleSuggestion';
import { prismaFindExampleSuggestionById } from 'src/backend/controllers/exampleSuggestions/helpers/findExampleSuggestionById';
import findExampleSuggestions, {
  prismaFindExampleSuggestions,
} from 'src/backend/controllers/exampleSuggestions/helpers/findExampleSuggestions';
import getExampleSuggestionByIdHelper from 'src/backend/controllers/exampleSuggestions/helpers/getExampleSuggestionByIdHelper';
import handleReviewingResources, {
  prismaHandleReviewingResources,
  ResourceType,
} from 'src/backend/controllers/exampleSuggestions/helpers/handleReviewingResources';
import handleSentenceRecordingCount from 'src/backend/controllers/exampleSuggestions/helpers/handleSentenceRecordingCount';
import { insertManyExampleSuggestionsHelper } from 'src/backend/controllers/exampleSuggestions/helpers/insertManyExampleSuggestionsHelper';
import leanTranslation from 'src/backend/controllers/exampleSuggestions/helpers/leanTranslation';
import removeExampleSuggestion from 'src/backend/controllers/exampleSuggestions/helpers/removeExampleSuggestion';
import updateExampleSuggestion from 'src/backend/controllers/exampleSuggestions/helpers/updateExampleSuggestion';
import isEligibleTranslation from 'src/backend/controllers/exampleSuggestions/helpers/validation/isEligibleTranslation';
import { findUser } from 'src/backend/controllers/users';
import { handleQueries, packageResponse, populateFirebaseUsers } from 'src/backend/controllers/utils';
import automaticallyMergeExampleSuggestion from 'src/backend/controllers/utils/automaticallyMergeExampleSuggestion';
import * as Interfaces from 'src/backend/controllers/utils/interfaces';
import { Translation } from 'src/backend/controllers/utils/interfaces';
import {
  searchExampleSuggestionsRegexQuery,
  searchRandomExampleSuggestionsToRecordRegexQuery,
  searchRandomExampleSuggestionsToReviewRegexQuery,
} from 'src/backend/controllers/utils/queries';
import { searchEntitiesPipeline } from 'src/backend/controllers/utils/queries/pipelines';
import {
  prismaSearchRandomExampleSuggestionsToRecord,
  prismaSearchRandomExampleSuggestionsToReview,
  prismaSearchRandomExampleSuggestionsToReviewTranscriptions,
  prismaSearchRandomExampleSuggestionsToReviewTranslations,
  prismaSearchRandomExampleSuggestionsToTranscribe,
  prismaSearchRandomExampleSuggestionsToTranslate,
  prismaSearchTotalTranslationsOnExampleSuggestionsForUser,
  searchExampleSuggestionsUserHaReviewedQuery,
  searchRandomExampleSuggestionsToReviewTranscriptionsRegexQuery,
  searchRandomExampleSuggestionsToReviewTranslationsRegexQuery,
  searchRandomExampleSuggestionsToTranscribeRegexQuery,
  searchRandomExampleSuggestionsToTranslateRegexQuery,
  searchTotalMergedExampleSuggestionsForUser,
  searchTotalTranslationsOnExampleSuggestionsForUser,
} from 'src/backend/controllers/utils/queries/queries';
import { exampleSuggestionSchema } from 'src/backend/models/ExampleSuggestion';
import { wordSchema } from 'src/backend/models/Word';
import { wordSuggestionSchema } from 'src/backend/models/WordSuggestion';
import ExampleStyleEnum from 'src/backend/shared/constants/ExampleStyleEnum';
import LanguageEnum from 'src/backend/shared/constants/LanguageEnum';
import ReviewActions from 'src/backend/shared/constants/ReviewActions';
import SentenceTypeEnum from 'src/backend/shared/constants/SentenceTypeEnum';
import SuggestionSourceEnum from 'src/backend/shared/constants/SuggestionSourceEnum';
import { addContentRange } from '../utils';

const NO_LIMIT = 20000;
const TIMESTAMP_FORMAT = 'MMM, YYYY';

type BulkUploadResult = {
  success: boolean;
  message: string;
  meta: { sentenceData: string; id?: string };
}[];

/**
 * Creates a new Example Suggestion document in the database
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns Newly created Example Suggestion document
 */
export const postExampleSuggestion = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<any> => {
  try {
    const { body, user, mongooseConnection, prismaClient } = req;
    const { projectId } = req.query;
    const data = { ...body, projectId };
    const Word = mongooseConnection.model<Interfaces.Word>('Word', wordSchema);

    data.authorId = user.uid;
    if (!prismaClient) {
      // Not currently handling words with self hosted clients
      await Promise.all(
        map(data.associatedWords, async (associatedWordId) => {
          if (!(await Word.findById(associatedWordId))) {
            throw new Error('Example suggestion associated words can only contain Word ids');
          }
        }),
      );
    }

    const createdExampleSuggestion = await createExampleSuggestion(data, mongooseConnection, prismaClient);
    console.log('created prisma example suggestion!');
    return res.send(createdExampleSuggestion);
  } catch (err) {
    return next(err);
  }
};

/**
 * Updates an existing Example Suggestion object
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns Updated Example Suggestion document
 */
export const putExampleSuggestion = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<any> => {
  try {
    const {
      body,
      params: { id },
      mongooseConnection,
    } = await handleQueries(req);
    const { projectId } = req.query;
    const { prismaClient } = req;
    const data = { ...body, projectId };
    const Word = mongooseConnection.model<Interfaces.Word>('Word', wordSchema);
    const WordSuggestion = mongooseConnection.model('WordSuggestion', wordSuggestionSchema);
    if (!prismaClient) {
      // words not yet supported with self hosted
      await Promise.all(
        map(data.associatedWords, async (associatedWordId) => {
          if (
            !(await Word.findOne({ _id: associatedWordId, projectId })) &&
            !(await WordSuggestion.findOne({ _id: associatedWordId, projectId }))
          ) {
            throw new Error('Example suggestion associated words can only contain Word ids');
          }
        }),
      );
    }

    const updatedExampleSuggestion = updateExampleSuggestion({
      id,
      data,
      mongooseConnection,
      prismaClient,
    });
    return res.send(await updatedExampleSuggestion);
  } catch (err) {
    return next(err);
  }
};

/* Returns all existing ExampleSuggestion objects */
/**
 * Returns specified Example Suggestion objects from the database
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns All specified Example Suggestion objects from the database
 */
export const getExampleSuggestions = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Promise<any> | void> => {
  try {
    const { regexKeyword, skip, limit, filters, user, mongooseConnection, searchWord, ...rest } = handleQueries(req);
    const { projectId } = req.query;
    const { prismaClient } = req;
    const query = searchExampleSuggestionsRegexQuery(regexKeyword, projectId, filters);

    const ExampleSuggestion = mongooseConnection.model<Interfaces.ExampleSuggestion>(
      'ExampleSuggestion',
      exampleSuggestionSchema,
    );

    if (prismaClient) {
      const allExampleSuggestions = await prismaFindExampleSuggestions({ prismaClient, projectId, skip });
      // eslint-disable-next-line @typescript-eslint/return-await
      return prismaFindExampleSuggestions({ prismaClient, projectId, skip, limit })
        .then((exampleSuggestions) => addContentRange(res, exampleSuggestions, allExampleSuggestions))
        .catch(() => {
          throw new Error('An error has occurred while returning example suggestions, double check your provided data');
        });
    }

    // eslint-disable-next-line @typescript-eslint/return-await
    return searchEntitiesPipeline<Interfaces.ExampleSuggestion>({
      model: ExampleSuggestion,
      query,
      skip,
      limit,
    })
      .then(({ docs: exampleSuggestions, count }: { docs: Interfaces.ExampleSuggestion[]; count: number }) =>
        packageResponse({
          res,
          docs: exampleSuggestions,
          model: ExampleSuggestion,
          query,
          count,
          ...rest,
        }),
      )
      .catch(() => {
        // console.log(err);
        throw new Error('An error has occurred while returning example suggestions, double check your provided data');
      });
  } catch (err) {
    return next(err);
  }
};

/**
 * Returns at least five random Example Suggestions to have audio recorded
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns At least five random Example Suggestions to have audio recorded
 */
export const getRandomExampleSuggestionsToRecord = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<any | void> => {
  try {
    const { limit, user, mongooseConnection } = await handleQueries(req);
    const { projectId } = req.query;

    const {
      userProjectPermission: { languages, viewableSectionIds },
      prismaClient,
    } = req;

    if (prismaClient) {
      const dbExampleSuggestions = await prismaSearchRandomExampleSuggestionsToRecord(
        prismaClient,
        user.uid,
        projectId,
        languages,
        limit,
      );
      return addContentRange(res, dbExampleSuggestions, dbExampleSuggestions);
    }
    const ExampleSuggestion = mongooseConnection.model<Interfaces.ExampleSuggestion>(
      'ExampleSuggestion',
      exampleSuggestionSchema,
    );

    // First searches for ExampleSuggestions that should be returned
    const query = searchRandomExampleSuggestionsToRecordRegexQuery({
      uid: user.uid,
      languages,
      viewableSectionIds,
      projectId,
    });

    const { docs: dbExampleSuggestions, count } = await searchEntitiesPipeline<Interfaces.ExampleSuggestion>({
      model: ExampleSuggestion,
      query,
      limit,
    });

    const exampleSuggestions = dbExampleSuggestions.map((exampleSuggestion) =>
      omit(exampleSuggestion, ['viewableSectionIds']),
    );

    return await packageResponse({
      res,
      docs: exampleSuggestions,
      model: ExampleSuggestion,
      query,
      count,
    });
  } catch (err) {
    // console.error('An error has occurred while returning random example suggestions to edit');
    return next(err);
  }
};

/**
 * Bulk uploads Example Suggestion for data dump
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns Array of uploaded Example Suggestions from bulk uploading
 */
export const postBulkUploadExampleSuggestions = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<any | void> => {
  try {
    const { body, mongooseConnection, prismaClient } = req;
    const { projectId } = req.query;
    const ExampleSuggestion = mongooseConnection.model<Interfaces.ExampleSuggestion>(
      'ExampleSuggestion',
      exampleSuggestionSchema,
    );
    const data: {
      sentences: { source: { text: string; language: LanguageEnum }; translations: []; pronunciations: [] }[];
      viewableSectionIds: string[];
    } = body;
    const { sentences, viewableSectionIds } = data;

    const rawClientSentences = sentences.map(({ source }) => source.text);
    const existingExampleSuggestions = prismaClient
      ? await prismaClient.examplesuggestions.findMany({
          where: {
            OR: rawClientSentences.map((sentence) => ({
              source: {
                path: ['text'],
                equals: sentence,
              },
            })),
          },
        })
      : await ExampleSuggestion.find({
          'source.text': { $in: rawClientSentences },
          projectId,
        });
    const rawExistingExampleSuggestions = existingExampleSuggestions.map(({ source }) => source.text);

    // Separate duplicated vs unique example sentences from UI
    const duplicatedExampleSuggestions = sentences.filter(({ source }) =>
      rawExistingExampleSuggestions.includes(source.text),
    );
    const uniqueExampleSuggestions = sentences.filter(
      ({ source }) => !rawExistingExampleSuggestions.includes(source.text),
    );

    // @ts-expect-error
    const preparedExampleSuggestions = uniqueExampleSuggestions.map((sentenceData: Interfaces.ExampleClientData) => ({
      ...sentenceData,
      type: SentenceTypeEnum.DATA_COLLECTION,
      viewableSectionIds,
      projectId,
    }));
    const now = new Date();
    // Bulk inserts all the example sentences
    const bulkInsertedExampleSuggestions = prismaClient
      ? await prismaClient.examplesuggestions.createManyAndReturn({
          data: preparedExampleSuggestions.map((suggestion) => ({
            id: new mongoose.Types.ObjectId().toString(),
            projectId,
            style: '',
            userComments: '',
            editorsNotes: '',
            exampleForSuggestion: false,
            meaning: suggestion.meaning || '',
            updatedAt: now,
            source: {
              _id: new mongoose.Types.ObjectId().toString(),
              createdAt: now,
              updatedAt: now,
              approvals: [],
              authorId: '',
              denials: [],
              language: suggestion.source.language,
              pronunciations: suggestion.source.pronunciations
                ? suggestion.source.pronunciations.map((p) => ({
                    audio: p.audio,
                    approvals: [],
                    denials: [],
                  }))
                : [],
              text: suggestion.source.text,
            },
            translations: suggestion.translations
              ? suggestion.translations.map((t) => ({
                  _id: new mongoose.Types.ObjectId().toString(),
                  createdAt: now,
                  updatedAt: now,
                  approvals: [],
                  authorId: '',
                  denials: [],
                  language: t.language,
                  text: t.text,
                  pronunciations: t.pronunciations
                    ? t.pronunciations.map((tp) => ({
                        _id: new mongoose.Types.ObjectId().toString(),
                        createdAt: now,
                        updatedAt: now,
                        approvals: [],
                        archived: false,
                        audio: tp.audio,
                        denials: [],
                        review: tp.review,
                        speaker: tp.speaker,
                      }))
                    : [],
                }))
              : [],
          })),
        })
      : await insertManyExampleSuggestionsHelper({
          mongooseConnection,
          data: preparedExampleSuggestions,
        });

    // Creates the result object to show detailed status to UI about success/failure while
    // bulk uploading
    const result: BulkUploadResult = bulkInsertedExampleSuggestions.map((example) => ({
      success: true,
      message: 'Success',
      meta: {
        sentenceData: example.source.text,
        id: prismaClient ? example.id : example._id,
      },
    }));

    duplicatedExampleSuggestions.forEach(({ source }) => {
      result.push({
        success: false,
        message: 'There is an example suggestion with identical Igbo text',
        meta: { sentenceData: source.text },
      });
    });

    return res.send(result);
  } catch (err) {
    return next(err);
  }
};

/**
 * Returns at least five random Example Suggestions that need to be reviewed
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns At least five random Example Suggestion that need to be reviewed by the current user
 */
export const getRandomExampleSuggestionsToReview = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<any | void> => {
  try {
    const { limit, user, mongooseConnection } = await handleQueries(req);
    const { projectId } = req.query;
    const {
      userProjectPermission: { languages, viewableSectionIds },
      prismaClient,
    } = req;
    if (prismaClient) {
      const dbExamplesSuggestions = await prismaSearchRandomExampleSuggestionsToReview(
        prismaClient,
        user.uid,
        projectId,
        languages,
        limit,
      );
      return addContentRange(res, dbExamplesSuggestions, dbExamplesSuggestions);
    }
    const ExampleSuggestion = mongooseConnection.model<Interfaces.ExampleSuggestion>(
      'ExampleSuggestion',
      exampleSuggestionSchema,
    );

    const query = searchRandomExampleSuggestionsToReviewRegexQuery({
      uid: user.uid,
      languages,
      viewableSectionIds,
      projectId,
    });

    try {
      const { docs: dbExampleSuggestions, count } = await searchEntitiesPipeline<Interfaces.ExampleSuggestion>({
        model: ExampleSuggestion,
        query,
        limit,
      });
      const exampleSuggestions = dbExampleSuggestions.map((dbExampleSuggestion) =>
        omit(dbExampleSuggestion, ['viewableSectionIds']),
      );

      return await packageResponse({
        res,
        docs: exampleSuggestions,
        model: ExampleSuggestion,
        query,
        count,
      });
    } catch (err) {
      throw new Error('An error has occurred while returning random example suggestions to review');
    }
  } catch (err) {
    return next(err);
  }
};

/**
 * ProjectType.TRANSLATION
 */

/**
 * Returns at least five random Example Suggestion that need to be translated into a user's
 * spoken languages
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns At least five random Example Suggestion that need to be translated by the current user
 */
export const getRandomExampleSuggestionsToTranslate = (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<any | void> => {
  try {
    const { limit, user, mongooseConnection } = handleQueries(req);
    const { projectId } = req.query;
    const {
      userProjectPermission: { languages, viewableSectionIds },
      prismaClient,
    } = req;
    const ExampleSuggestion = mongooseConnection.model<Interfaces.ExampleSuggestion>(
      'ExampleSuggestion',
      exampleSuggestionSchema,
    );

    const query = searchRandomExampleSuggestionsToTranslateRegexQuery({
      uid: user.uid,
      languages,
      viewableSectionIds,
      projectId,
    });

    const examplesFromDB = prismaClient
      ? prismaSearchRandomExampleSuggestionsToTranslate(prismaClient, user.uid, projectId, languages, limit)
      : searchEntitiesPipeline<Interfaces.ExampleSuggestion>({
          model: ExampleSuggestion,
          query,
          limit,
        });

    return (
      examplesFromDB
        // @ts-ignore
        .then(({ docs: exampleSuggestions }: { docs: Interfaces.ExampleSuggestion[] }) => {
          const filteredExampleSuggestions = exampleSuggestions
            .map((exampleSuggestion) => {
              // Reduce translations to include translations that only the current user would understand
              exampleSuggestion.translations = exampleSuggestion.translations.filter(({ language }) =>
                languages.includes(language),
              );
              return exampleSuggestion;
            })
            .filter(
              // If all the translations for the ExampleSuggestion match all the languages for the current user
              // then don't return the ExampleSuggestion
              (exampleSuggestion) => exampleSuggestion.translations.length !== languages.length,
            )
            .map((dbExampleSuggestion) => omit(dbExampleSuggestion, ['viewableSectionIds']));

          return res.send({ exampleSuggestions: filteredExampleSuggestions });
        })
        .catch((err) => {
          console.log(err);
          throw new Error(
            'An error has occurred while returning random example suggestions to translate:',
            err.message,
          );
        })
    );
  } catch (err) {
    return next(err);
  }
};

/**
 * Fetches up to five random ExampleSuggestions that the current user
 * will review the translations for
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns
 */
export const getRandomExampleSuggestionForTranslationReview = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<{ exampleSuggestions: Interfaces.ExampleSuggestion[] }> | void> => {
  try {
    const {
      user: { uid },
      mongooseConnection,
      prismaClient,
      userProjectPermission: { languages, viewableSectionIds },
    } = req;
    const { projectId } = req.query;
    const LIMIT = 5;

    let exampleSuggestionsDB;

    if (prismaClient) {
      exampleSuggestionsDB = prismaSearchRandomExampleSuggestionsToReviewTranslations(
        prismaClient,
        projectId,
        languages,
        uid,
        LIMIT,
      );
    } else {
      const ExampleSuggestion = mongooseConnection.model<Interfaces.ExampleSuggestion>(
        'ExampleSuggestion',
        exampleSuggestionSchema,
      );
      const query = searchRandomExampleSuggestionsToReviewTranslationsRegexQuery({
        uid,
        languages,
        viewableSectionIds,
        projectId,
      });
      exampleSuggestionsDB = searchEntitiesPipeline<Interfaces.ExampleSuggestion>({
        model: ExampleSuggestion,
        query,
        limit: LIMIT,
      });
    }

    return exampleSuggestionsDB.then(({ docs: exampleSuggestions }: { docs: Interfaces.ExampleSuggestion[] }) => {
      const filteredExampleSuggestions = exampleSuggestions
        .map((exampleSuggestion) => {
          exampleSuggestion.translations = exampleSuggestion.translations.filter(({ language }) =>
            languages.includes(language),
          );
          return exampleSuggestion;
        })
        .filter((exampleSuggestion) => exampleSuggestion.translations.length)
        .map((exampleSuggestion) => {
          // Only show translations the user has not reviewed
          exampleSuggestion.translations = exampleSuggestion.translations.filter(
            (translation) => !translation.approvals.includes(uid) && !translation.denials.includes(uid),
          );
          return omit(exampleSuggestion, ['viewableSectionIds']);
        });
      return res.send({ exampleSuggestions: filteredExampleSuggestions });
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * Updates at least five random Example Suggestions with English translations
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns
 */
export const putRandomExampleSuggestionsToTranslate = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<any | void> => {
  try {
    const { body: data, mongooseConnection, user } = await handleQueries(req);
    const { projectId } = req.query;
    const { prismaClient } = req;
    const updatedExampleSuggestions = await Promise.all(
      data.map(async ({ id, translations }: { id: string; translations: Translation[] }) => {
        const exampleSuggestion = prismaClient
          ? await prismaFindExampleSuggestionById(prismaClient, id, projectId)
          : await getExampleSuggestionByIdHelper({ mongooseConnection, id, projectId });
        const exampleSuggestionTranslations = assign(exampleSuggestion.translations);

        translations.forEach(({ text, language, pronunciations }) => {
          exampleSuggestionTranslations.push({
            text,
            language,
            pronunciations: pronunciations.map(({ audio }) => ({
              audio,
              speaker: user.uid,
              review: true,
              approvals: [],
              denials: [],
              archived: false,
            })),
            approvals: [],
            denials: [],
            authorId: user.uid,
          });
        });
        exampleSuggestion.translations = exampleSuggestionTranslations;
        if (prismaClient) {
          return prismaClient.examplesuggestions.update({
            where: {
              id,
              projectId,
            },
            data: {
              // @ts-expect-error
              translations: exampleSuggestionTranslations,
            },
          });
        }
        exampleSuggestion.markModified('translations');
        return exampleSuggestion.save();
      }),
    );

    return res.send({ exampleSuggestions: updatedExampleSuggestions });
  } catch (err) {
    return next(err);
  }
};

/**
 * Updates all Example Suggestions with provided review for translations
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns Updated Example Suggestions
 */
export const putRandomExampleSuggestionReviewsForTranslation = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<{ exampleSuggestions: Interfaces.ExampleSuggestion[] }> | void> => {
  try {
    const { mongooseConnection, user, body: data, prismaClient } = req;
    const { projectId } = req.query;

    const updatedExampleSuggestions = await Promise.all(
      data.map(async ({ id, translations }: { id: string; translations: { id: string; review: ReviewActions }[] }) => {
        const exampleSuggestion = prismaClient
          ? await prismaFindExampleSuggestionById(prismaClient, id, projectId)
          : await getExampleSuggestionByIdHelper({ mongooseConnection, id, projectId });
        Object.values(translations).forEach(async ({ id: translationId, review }) => {
          const translation = exampleSuggestion.translations.find(
            // @ts-expect-error
            (translation) => translation?._id?.toString() === translationId,
          );
          console.log(`looking for translation ID ${translationId}`);
          console.log(`example suggestion to consider ${JSON.stringify(exampleSuggestion)}`);
          if (!translation) {
            throw new Error('Invalid translation Id has been used to find an existing translation Id on the sentence.');
          }
          if (prismaClient) {
            // @ts-expect-error
            const resourceIdx = exampleSuggestion.translations.indexOf(translation);
            await prismaHandleReviewingResources(
              prismaClient,
              user.uid,
              // @ts-expect-error
              exampleSuggestion.translations,
              review,
              id,
              projectId,
              ResourceType.TRANSLATION,
              resourceIdx,
            );
          }
          // @ts-expect-error
          handleReviewingResources({ uid: user.uid, resource: translation, review, documentId: id });
        });
        if (prismaClient) {
          return prismaFindExampleSuggestionById(prismaClient, id, projectId);
        }
        // @ts-expect-error
        exampleSuggestion.markModified('translations');
        // @ts-expect-error
        return exampleSuggestion.save();
      }),
    );
    return res.send({ exampleSuggestions: updatedExampleSuggestions });
  } catch (err) {
    return next(err);
  }
};

/**
 * Returns total number of Example Suggestions the user has recorded
 * per month
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns Total number of recorded audio on Example Suggestions
 */
export const getUserExampleSuggestionRecordings = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<any | void> => {
  const { user, mongooseConnection, uidQuery } = await handleQueries(req);
  const { projectId } = req.query;
  const uid = uidQuery || user.uid;
  const timestampedExampleSuggestions = {
    [moment().startOf('month').format(TIMESTAMP_FORMAT)]: { count: 0, bytes: 0 },
  };

  try {
    console.time(`getUserExampleSuggestionRecordings - Fetching all examples recorded by user ${user.uid}`);
    const audioPronunciations = await getAudioPronunciationsBySpeakerIdAndProjectIdHelper({
      mongooseConnection,
      speakerId: uid,
      projectId,
    });
    console.timeEnd(
      `getUserExampleSuggestionRecordings - Fetching all audio pronunciations recorded by user ${user.uid}`,
    );

    await Promise.all(
      audioPronunciations.map(async (audioPronunciation) => {
        handleSentenceRecordingCount({ audioPronunciation, final: timestampedExampleSuggestions });
      }),
    );
    return res.send({ timestampedExampleSuggestions });
  } catch (err) {
    console.error(err);
    return next(new Error('An error has occurred while returning all total recorded example suggestions'));
  }
};

/**
 * returns total number of Example Suggestion translations the user has recorded
 * per month
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns Total number of translations on an Example Suggestion
 */
export const getUserExampleSuggestionTranslations = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<any> => {
  const { user, mongooseConnection, uidQuery } = await handleQueries(req);
  const { projectId } = req.query;
  const { prismaClient } = req;
  const uid = uidQuery || user.uid;

  const incrementCount = ({
    translation: dbTranslation,
    final,
  }: {
    translation: Interfaces.Translation;
    final: { [key: string]: number };
  }) => {
    const translationSuggestionMonth = moment(dbTranslation.updatedAt).startOf('month').format(TIMESTAMP_FORMAT);
    const translation = leanTranslation(dbTranslation.toJSON());
    const isEligible = isEligibleTranslation({ translation, uid });
    if (!final[translationSuggestionMonth]) {
      final[translationSuggestionMonth] = 0;
    }
    final[translationSuggestionMonth] += Number(isEligible);
  };
  try {
    let dbExamplesSuggestions: Interfaces.ExampleSuggestion[];
    if (prismaClient) {
      // @ts-ignore
      dbExamplesSuggestions = await prismaSearchTotalTranslationsOnExampleSuggestionsForUser(
        prismaClient,
        uid,
        projectId,
      );
    } else {
      const query = searchTotalTranslationsOnExampleSuggestionsForUser({ uid, projectId });
      dbExamplesSuggestions = await findExampleSuggestions({
        query,
        limit: NO_LIMIT,
        mongooseConnection,
      });
    }
    const timestampedExampleSuggestions = dbExamplesSuggestions.reduce(
      (finalTimestampedExampleSuggestions, exampleSuggestion) => {
        exampleSuggestion.translations.forEach((translation) => {
          incrementCount({
            translation,
            final: finalTimestampedExampleSuggestions,
          });
        });
        return finalTimestampedExampleSuggestions;
      },
      { [moment().startOf('month').format(TIMESTAMP_FORMAT)]: 0 },
    );
    return res.send({ timestampedExampleSuggestions });
  } catch (err) {
    return next(err);
  }
};

/**
 * returns total number of Example Suggestion translations the user has recorded
 * per month
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns Total number of translations on an Example Suggestion
 */
export const getUserMergedExampleSuggestions = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<any> => {
  const { user, mongooseConnection, uidQuery } = await handleQueries(req);
  const { projectId } = req.query;
  const { prismaClient } = req;
  const uid = uidQuery || user.uid;

  const incrementCount = ({
    exampleSuggestion: dbExampleSuggestion,
    final,
  }: {
    exampleSuggestion: Interfaces.ExampleSuggestion;
    final: { [key: string]: number };
  }) => {
    const translationSuggestionMonth = moment(dbExampleSuggestion.updatedAt).startOf('month').format(TIMESTAMP_FORMAT);
    final[translationSuggestionMonth] += 1;
  };

  try {
    let dbExamplesSuggestions: Interfaces.ExampleSuggestion[];
    if (prismaClient) {
      // @ts-ignore
      dbExamplesSuggestions = await prismaSearchTotalMergedExampleSuggestionsForUser(prismaClient, uid, projectId);
    } else {
      const query = searchTotalMergedExampleSuggestionsForUser({ uid, projectId });
      dbExamplesSuggestions = await findExampleSuggestions({
        query,
        limit: NO_LIMIT,
        mongooseConnection,
      });
    }
    const timestampedMergedExampleSuggestions = dbExamplesSuggestions.reduce(
      (finalTimestampedExampleSuggestions, exampleSuggestion) => {
        incrementCount({
          exampleSuggestion,
          final: finalTimestampedExampleSuggestions,
        });
        return finalTimestampedExampleSuggestions;
      },
      { [moment().startOf('month').format(TIMESTAMP_FORMAT)]: 0 },
    );
    return res.send({ timestampedMergedExampleSuggestions });
  } catch (err) {
    return next(err);
  }
};

/**
 * Gets all approvals and denials by the user for ExampleSuggestions
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns Map of approvals and denials for each month
 */
export const getUserReviews = async (req: Interfaces.EditorRequest, res: Response, next: NextFunction) => {
  const { user, mongooseConnection, uidQuery } = await handleQueries(req);
  const { projectId } = req.query;
  const { prismaClient } = req;
  const uid = uidQuery || user.uid;

  const incrementCount = ({
    exampleSuggestion: dbExampleSuggestion,
    final,
  }: {
    exampleSuggestion: Interfaces.ExampleSuggestion;
    final: { [key: string]: { approvals: number; denials: number } };
  }) => {
    const exampleSuggestionMonth = moment(dbExampleSuggestion.updatedAt).startOf('month').format(TIMESTAMP_FORMAT);
    if (!final[exampleSuggestionMonth]) {
      final[exampleSuggestionMonth] = {
        approvals: 0,
        denials: 0,
      };
    }
    final[exampleSuggestionMonth] = {
      approvals: final[exampleSuggestionMonth].approvals + Number(dbExampleSuggestion.approvals?.includes(uid)),
      denials: final[exampleSuggestionMonth].denials + Number(dbExampleSuggestion.denials?.includes(uid)),
    };
  };

  try {
    let dbExamplesSuggestions: Interfaces.ExampleSuggestion[];
    if (prismaClient) {
      // @ts-ignore
      dbExamplesSuggestions = await prismaSearchReviewedExampleSuggestionsForUser(prismaClient, uid, projectId);
    } else {
      const query = searchExampleSuggestionsUserHaReviewedQuery({ uid, projectId });
      dbExamplesSuggestions = await findExampleSuggestions({
        query,
        limit: NO_LIMIT,
        mongooseConnection,
      });
    }
    const timestampedExampleSuggestionReviews = dbExamplesSuggestions.reduce(
      (finalTimestampedExampleSuggestionReviews, exampleSuggestion) => {
        incrementCount({
          exampleSuggestion,
          final: finalTimestampedExampleSuggestionReviews,
        });
        return finalTimestampedExampleSuggestionReviews;
      },
      { [moment().startOf('month').format(TIMESTAMP_FORMAT)]: { approvals: 0, denials: 0 } },
    );
    return res.send({ timestampedExampleSuggestionReviews });
  } catch (err) {
    return next(err);
  }
};

/**
 * ProjectType.AUDIO_TRANSCRIPTION
 */

/**
 * Creates new Example Suggestions with source audio
 * @param req Request
 * @param res Response
 * @param next Next
 * @returns An array of ids of newly created Example Suggestions
 */
export const postExampleSuggestionAudio = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<{ ids: string[] }> | void> => {
  try {
    const { user, body, mongooseConnection } = req;
    const { projectId } = req.query;

    const data: Pick<Interfaces.ExampleClientData, 'source'>[] = body;

    const exampleSuggestions = await Promise.all(
      data.map(async (example) => {
        const updatedExample = {
          ...example,
          source: {
            ...example.source,
            pronunciations: [
              {
                ...example.source.pronunciations[0],
                speaker: user.uid,
              },
            ],
            authorId: user.uid,
          },
          projectId,
          translations: [],
          meaning: '',
          nsibidi: '',
          nsibidiCharacters: [],
          type: SentenceTypeEnum.DATA_COLLECTION,
          origin: SuggestionSourceEnum.INTERNAL,
          associatedWords: [],
          style: ExampleStyleEnum.NO_STYLE,
          associatedDefinitionsSchemas: [],
          exampleForSuggestion: false,
          authorId: user.uid,
        };
        return createExampleSuggestion(updatedExample, mongooseConnection, req.prismaClient);
      }),
    );
    return res.send({ ids: exampleSuggestions.map((exampleSuggestion) => exampleSuggestion.toJSON().id) });
  } catch (err) {
    return next(err);
  }
};

/**
 * Updates existing Example Suggestions with source transcriptions with existing audio
 * @param req Request
 * @param res Response
 * @param next Next
 * @returns An array of ids of updated Example Suggestions
 */
export const putExampleSuggestionTranscriptions = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<{ ids: string[] }> | void> => {
  try {
    const { mongooseConnection, user, body, prismaClient } = req;
    const projectId = req.project.id.toString();
    const data: (Pick<Interfaces.ExampleClientData, 'source'> & { id: string })[] = body;
    let savedExampleSuggestions;
    if (prismaClient) {
      const exampleSuggestions = await Promise.all(
        data.map(({ id }) => prismaFindExampleSuggestionById(prismaClient, id, projectId)),
      );
      savedExampleSuggestions = await Promise.all(
        data.map(({ source }) => {
          const exampleSuggestion = exampleSuggestions.find((e) => e.id);
          if (!exampleSuggestion) return null;
          return prismaClient.examplesuggestions.update({
            where: {
              id: exampleSuggestion.id,
              projectId,
            },
            data: {
              source: {
                text: source.text,
                authorId: user.uid,
              },
            },
          });
        }),
      );
    } else {
      const exampleSuggestions = await Promise.all(
        data.map(({ id }) => findExampleSuggestionById({ mongooseConnection, id, projectId })),
      );
      savedExampleSuggestions = await Promise.all(
        data.map(({ id, source }) => {
          const exampleSuggestion = exampleSuggestions.find((e) => e.toJSON().id === id);
          if (!exampleSuggestion) return null;
          exampleSuggestion.source.text = source.text;
          exampleSuggestion.source.authorId = user.uid;
          return exampleSuggestion.save();
        }),
      );
    }

    return res.send({
      ids: compact(savedExampleSuggestions).map((savedExampleSuggestion) =>
        prismaClient ? savedExampleSuggestion : savedExampleSuggestion.toJSON().id,
      ),
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * Returns at least five random Example Suggestion that need to be transcribed
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns At least five random Example Suggestion that need to be transcribed
 */
export const getRandomExampleSuggestionsToTranscribe = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<any | void> => {
  try {
    const { limit, mongooseConnection } = await handleQueries(req);
    const { projectId } = req.query;
    const { userProjectPermission, prismaClient } = req;
    const userLanguages = userProjectPermission.languages;
    let exampleSuggestionsDB;
    if (prismaClient) {
      exampleSuggestionsDB = prismaSearchRandomExampleSuggestionsToTranscribe(
        prismaClient,
        projectId,
        userLanguages,
        limit,
      );
    } else {
      const query = searchRandomExampleSuggestionsToTranscribeRegexQuery({
        projectId,
        languages: userLanguages,
      });
      exampleSuggestionsDB = findExampleSuggestions({
        query,
        limit,
        mongooseConnection,
      });
    }

    return exampleSuggestionsDB
      .then((exampleSuggestions: Interfaces.ExampleSuggestion[]) =>
        res.send({
          exampleSuggestions: exampleSuggestions.map((exampleSuggestion) =>
            prismaClient ? exampleSuggestion : exampleSuggestion.toJSON(),
          ),
        }),
      )
      .catch((err) => {
        console.log(err);
        throw new Error('An error has occurred while returning random example suggestions to transcribe:', err.message);
      });
  } catch (err) {
    return next(err);
  }
};

/**
 * Fetches up to five random ExampleSuggestions that the current user
 * will review the transcriptions for
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns
 */
export const getRandomExampleSuggestionForTranscriptionReview = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<{ exampleSuggestions: Interfaces.ExampleSuggestion[] }> | void> => {
  try {
    const {
      user: { uid },
      mongooseConnection,
    } = req;
    const { projectId } = req.query;
    const { userProjectPermission, prismaClient } = req;
    const userLanguages = userProjectPermission.languages;
    const LIMIT = 5;
    let dbExamplesSuggestions;
    if (prismaClient) {
      dbExamplesSuggestions = prismaSearchRandomExampleSuggestionsToReviewTranscriptions(
        prismaClient,
        uid,
        projectId,
        userLanguages,
        LIMIT,
      );
    } else {
      const query = searchRandomExampleSuggestionsToReviewTranscriptionsRegexQuery({
        uid,
        projectId,
        languages: userProjectPermission.languages,
      });
      dbExamplesSuggestions = findExampleSuggestions({
        query,
        limit: LIMIT,
        mongooseConnection,
      });
    }

    return dbExamplesSuggestions.then((exampleSuggestions: Interfaces.ExampleSuggestion[]) => {
      const cleanedExampleSuggestions = exampleSuggestions.map((exampleSuggestion) =>
        prismaClient ? exampleSuggestion : exampleSuggestion.toJSON(),
      );
      return res.send({ exampleSuggestions: cleanedExampleSuggestions });
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * Updates all Example Suggestions with provided review for source text
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns Updated Example Suggestions
 */
export const putRandomExampleSuggestionReviewsForTranscription = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<{ exampleSuggestions: Interfaces.ExampleSuggestion[] }> | void> => {
  try {
    const { mongooseConnection, user, body: data, prismaClient } = req;
    const { projectId } = req.query;

    const updatedExampleSuggestions = await Promise.all(
      data.map(async ({ id, review }: { id: string; review: ReviewActions }) => {
        if (prismaClient) {
          const exampleSuggestion = await prismaFindExampleSuggestionById(prismaClient, id, projectId);
          return prismaHandleReviewingResources(
            prismaClient,
            user.uid,
            // @ts-ignoreß
            exampleSuggestion.source,
            review,
            id,
            projectId,
            ResourceType.SOURCE_TEXT,
          );
        }
        const exampleSuggestion = await findExampleSuggestionById({ id, projectId, mongooseConnection });
        if (!exampleSuggestion) {
          throw new Error('Unable to update non-existent sentence.');
        }
        handleReviewingResources({ uid: user.uid, resource: exampleSuggestion.source, review, documentId: id });
        exampleSuggestion.markModified('source');
        return exampleSuggestion.save();
      }),
    );
    return res.send({ exampleSuggestions: updatedExampleSuggestions });
  } catch (err) {
    return next(err);
  }
};

/**
 * Adds a new audio recording to the Example Suggestion
 * @param req Request
 * @param res Response
 * @param next Next
 * @returns An array of ids of Example Suggestions with newly recorded audio
 */
export const putAudioForRandomExampleSuggestions = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<{ ids: string[] }> | void> => {
  try {
    const { user, body, mongooseConnection } = await handleQueries(req);
    const { projectId } = req.query;
    const { prismaClient } = req;
    const ExampleSuggestion = mongooseConnection.model<Interfaces.ExampleSuggestion>(
      'ExampleSuggestion',
      exampleSuggestionSchema,
    );

    await Promise.all(
      body.map(async ({ id, pronunciation }) => {
        let exampleSuggestion;
        if (prismaClient) {
          exampleSuggestion = await prismaClient.examplesuggestions.findUnique({
            where: {
              id,
              projectId,
            },
          });
        } else {
          exampleSuggestion = await ExampleSuggestion.findOne({ _id: id, projectId });
        }
        if (!exampleSuggestion) {
          return null;
        }
        const userInteractions = new Set(exampleSuggestion.userInteractions || []);
        if (pronunciation) {
          exampleSuggestion.source.pronunciations.push({
            audio: pronunciation,
            speaker: user.uid,
            review: true,
            approvals: [],
            denials: [],
          });
          // console.log(`Pushed new pronunciation object to example suggestion ${id}`);

          // Only add uid to userInteractions for recording audio
          userInteractions.add(user.uid);
          exampleSuggestion.userInteractions = Array.from(userInteractions);
        }
        if (prismaClient) {
          return prismaClient.examplesuggestions.update({
            where: {
              projectId,
              id,
            },
            data: exampleSuggestion,
          });
        }
        return exampleSuggestion.save();
      }),
    );
    return res.send({ id: body.map(({ id }) => id) });
  } catch (err) {
    req.error = err;
    return next(err);
  }
};

/**
 * Applies a review for each Example Suggestion's audio pronunciation
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns A response with an array of ids of reviewed Example Suggestions
 */
export const putReviewForRandomExampleSuggestions = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<{ ids: string[] }> | void> => {
  try {
    const { user, body, mongooseConnection } = await handleQueries(req);
    const { projectId } = req.query;
    const { prismaClient } = req;
    const ExampleSuggestion = mongooseConnection.model<Interfaces.ExampleSuggestion>(
      'ExampleSuggestion',
      exampleSuggestionSchema,
    );

    await Promise.all(
      body.map(async ({ id, reviews }) => {
        let exampleSuggestion;
        if (prismaClient) {
          exampleSuggestion = await prismaClient.examplesuggestions.findUnique({
            where: {
              id,
              projectId,
            },
          });
        } else {
          exampleSuggestion = await ExampleSuggestion.findOne({ _id: id, projectId });
        }
        if (!exampleSuggestion) {
          // console.log(`No example suggestion with the id: ${id}`);
          return null;
        }

        Object.entries(reviews).forEach(async ([pronunciationId, review]) => {
          const pronunciationIndex = exampleSuggestion.source.pronunciations.findIndex(
            (pronunciation) => pronunciation._id.toString() === pronunciationId,
          );
          if (pronunciationIndex === -1) {
            return null;
          }

          const audioPronunciation = exampleSuggestion.source.pronunciations[pronunciationIndex];
          if (prismaClient) {
            // @ts-expect-error
            await prismaHandleReviewingResources(
              prismaClient,
              user.uid,
              exampleSuggestion.source,
              review,
              id,
              projectId,
              ResourceType.AUDIO_PRONUNCIATION,
              pronunciationIndex,
            );
          } else {
            handleReviewingResources({ uid: user.uid, resource: audioPronunciation, review, documentId: id });
          }

          return null;
        });
        let savedExampleSuggestion;
        if (prismaClient) {
          savedExampleSuggestion = await prismaClient.examplesuggestions.findFirst({
            where: {
              projectId,
              id,
            },
          });
        } else {
          savedExampleSuggestion = await exampleSuggestion.save();
        }

        // Automatically merge ExampleSuggestion
        await automaticallyMergeExampleSuggestion({
          exampleSuggestion: savedExampleSuggestion,
          mongooseConnection,
          prismaClient,
        }).catch(() => {
          // console.log(`Unable to automatically merge the Example Suggestion ${exampleSuggestion.id}:`, err.message);
        });
        return null;
      }),
    );
    return res.send({ ids: body.map(({ id }) => id) });
  } catch (err) {
    req.error = err;
    return next(err);
  }
};

/* Returns a single ExampleSuggestion by using an id */
export const getExampleSuggestion = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<Interfaces.ExampleSuggestion> | void> => {
  try {
    const { mongooseConnection, prismaClient } = req;
    const { id } = req.params;
    const { projectId } = req.query;
    let exampleSuggestion;
    if (prismaClient) {
      exampleSuggestion = await prismaFindExampleSuggestionById(prismaClient, id, projectId);
    } else {
      const dbExampleSuggestion = await getExampleSuggestionByIdHelper({ mongooseConnection, id, projectId });
      exampleSuggestion = dbExampleSuggestion.toJSON();
    }
    exampleSuggestion = await populateFirebaseUsers<Interfaces.ExampleSuggestion>(exampleSuggestion, [
      'approvals',
      'denials',
    ]);
    // exampleSuggestion = omit(exampleSuggestion, ['crowdsourcing']);

    // Resolving each speaker in source pronunciation
    exampleSuggestion.source.pronunciations = await Promise.all(
      exampleSuggestion.source.pronunciations.map(async (pronunciation) => {
        const speaker = pronunciation?.speaker
          ? await findUser(pronunciation.speaker as string).catch(() => '')
          : pronunciation?.speaker;

        return {
          ...pronunciation,
          speaker,
        };
      }),
    );

    // Resolving each speaker in translation
    exampleSuggestion.translations = await Promise.all(
      exampleSuggestion.translations.map(async (translation) => {
        const updatedTranslation = { ...translation };
        updatedTranslation.pronunciations = await Promise.all(
          updatedTranslation.pronunciations.map(async (pronunciation) => ({
            ...pronunciation,
            speaker: pronunciation?.speaker
              ? await findUser(pronunciation.speaker as string).catch(() => '')
              : pronunciation?.speaker,
          })),
        );
        return updatedTranslation;
      }),
    );

    return res.send(exampleSuggestion);
  } catch (err) {
    return next(err);
  }
};

/* Deletes a single ExampleSuggestion by using an id */
export const deleteExampleSuggestion = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<any | void> => {
  try {
    const { mongooseConnection, prismaClient } = req;
    const { id } = req.params;
    const { projectId } = req.query;

    const response = await removeExampleSuggestion({ id, projectId, mongooseConnection, prismaClient });

    return res.send(response);
  } catch (err) {
    return next(err);
  }
};

export const approveExampleSuggestion = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<Interfaces.ExampleSuggestion> | void> => {
  const {
    params: { id },
    query: { projectId },
    user,
    mongooseConnection,
    prismaClient,
  } = req;
  const ExampleSuggestion = mongooseConnection.model<Interfaces.ExampleSuggestion>(
    'ExampleSuggestion',
    exampleSuggestionSchema,
  );
  try {
    const exampleSuggestion: Interfaces.ExampleSuggestion = prismaClient
      ? await prismaClient.examplesuggestions.findUnique({
          where: {
            id,
            projectId,
          },
        })
      : await ExampleSuggestion.findOne({ _id: id, projectId });
    if (!exampleSuggestion) {
      throw new Error("Example suggestion doesn't exist");
    }
    const updatedApprovals = new Set(exampleSuggestion.approvals);
    const updatedDenials = exampleSuggestion.denials.filter((uid) => uid !== user.uid);
    updatedApprovals.add(user.uid);
    exampleSuggestion.approvals = Array.from(updatedApprovals);
    exampleSuggestion.denials = updatedDenials;
    let savedExampleSuggestion;
    if (prismaClient) {
      savedExampleSuggestion = await prismaClient.examplesuggestions.update({
        where: {
          id,
          projectId,
        },
        // @ts-ignore
        data: { ...exampleSuggestion },
      });
    } else {
      savedExampleSuggestion = await exampleSuggestion.save();
    }
    // userInteractions doesn't get updated on approvals to currently track data collection
    return res.send(savedExampleSuggestion);
  } catch (err) {
    return next(err);
  }
};

export const denyExampleSuggestion = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<Interfaces.ExampleSuggestion> | void> => {
  const {
    params: { id },
    query: { projectId },
    user,
    mongooseConnection,
    prismaClient,
  } = req;
  const ExampleSuggestion = mongooseConnection.model<Interfaces.ExampleSuggestion>(
    'ExampleSuggestion',
    exampleSuggestionSchema,
  );

  try {
    const exampleSuggestion: Interfaces.ExampleSuggestion = prismaClient
      ? await prismaClient.examplesuggestions.findUnique({
          where: {
            id,
            projectId,
          },
        })
      : await ExampleSuggestion.findOne({ _id: id, projectId });
    if (!exampleSuggestion) {
      throw new Error("Example suggestion doesn't exist");
    }
    const updatedDenials = new Set(exampleSuggestion.denials);
    const updatedApprovals = exampleSuggestion.approvals.filter((uid) => uid !== user.uid);
    updatedDenials.add(user.uid);
    exampleSuggestion.denials = Array.from(updatedDenials);
    exampleSuggestion.approvals = updatedApprovals;
    let savedExampleSuggestion;
    if (prismaClient) {
      savedExampleSuggestion = await prismaClient.examplesuggestions.update({
        where: {
          id,
          projectId,
        },
        // @ts-ignore
        data: { ...exampleSuggestion },
      });
    } else {
      savedExampleSuggestion = await exampleSuggestion.save();
    }
    // userInteractions doesn't get updated on denials to currently track data collection
    return res.send(savedExampleSuggestion);
  } catch (err) {
    return next(err);
  }
};

/**
 * Bulk deletes up to 100 Example Suggestions
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns Success message
 */
export const bulkDeleteExampleSuggestions = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<{ success: boolean }> | void> => {
  try {
    const { mongooseConnection, prismaClient } = req;
    const { projectId } = req.query;
    const ids = req.body;

    if (prismaClient) {
      const deleted = await prismaClient.examplesuggestions.deleteMany({
        where: {
          projectId,
          merged: null,
          id: {
            in: ids,
          },
        },
      });
      console.log('Deleted Example Suggestions: ', deleted);
    }
    const ExampleSuggestion = mongooseConnection.model<Interfaces.ExampleSuggestion>(
      'ExampleSuggestion',
      exampleSuggestionSchema,
    );

    const result = await ExampleSuggestion.deleteMany({ _id: { $in: ids }, projectId, merged: null });
    console.log('Deleted Example Suggestions: ', result);

    return res.send({ success: true });
  } catch (err) {
    return next(err);
  }
};
