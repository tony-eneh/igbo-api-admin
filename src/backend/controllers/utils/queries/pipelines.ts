import moment from 'moment';
import { Model, PipelineStage } from 'mongoose';
import { Suggestion } from 'src/backend/controllers/utils/interfaces';

/**
 * Fetches specified documents by considering associated ViewableSections
 * @param param0
 * @returns Requested documents filtered
 *
 * `docs` is an array of POJOs
 */
export const searchEntitiesPipeline = async <T extends Suggestion>({
  model,
  query,
  skip,
  limit,
}: {
  model: Model<T, any, any>;
  query: PipelineStage.Match['$match'];
  skip?: number;
  limit?: number;
  strict?: boolean;
}): Promise<{ docs: T[]; count: number }> => {
  const queryAggregationPipeline = [
    {
      $match: query,
    },
    {
      $unset: '__v',
    },
    {
      $unset: 'associatedDefinitionsSchemas',
    },
    {
      $addFields: {
        id: '$_id',
      },
    },
    {
      $unset: '_id',
    },
  ];

  const countAggregationPipeline = [...queryAggregationPipeline, { $count: 'count' }];
  const res = await model.aggregate(countAggregationPipeline).exec();

  if (skip !== undefined && limit !== undefined) {
    queryAggregationPipeline.push({ $skip: skip });
    queryAggregationPipeline.push({ $limit: limit });
  } else if (skip === undefined && limit !== undefined) {
    queryAggregationPipeline.push({ $sample: { size: limit } });
  }

  const docs = (await model.aggregate<T>(queryAggregationPipeline).exec()).sort((a, b) =>
    moment(a.createdAt).isBefore(moment(b.createdAt)) ? -1 : 1,
  );

  return { docs, count: res[0]?.count || 0 };
};
