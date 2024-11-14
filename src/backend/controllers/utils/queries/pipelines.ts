import { Model, PipelineStage } from 'mongoose';

/**
 * Fetches specified documents by considering associated ViewableSections
 * @param param0
 * @returns Requested documents filtered
 *
 * `docs` is an array of POJOs
 */
export const searchEntitiesPipeline = async <T>({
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

  if (skip !== undefined && limit !== undefined) {
    queryAggregationPipeline.push({ $skip: skip });
    queryAggregationPipeline.push({ $limit: limit });
  } else if (skip === undefined && limit !== undefined) {
    queryAggregationPipeline.push({ $sample: { size: limit } });
  }

  const countAggregationPipeline = [...queryAggregationPipeline, { $count: 'count' }];

  const docs = await model.aggregate(queryAggregationPipeline).exec();
  const res = await model.aggregate(countAggregationPipeline).exec();

  return { docs, count: res[0]?.count || 0 };
};
