import { Aggregate, Model, PipelineStage } from 'mongoose';

/**
 * Fetches specified documents by considering associated ViewableSections
 * @param param0
 * @returns Requested documents filtered by applicable ViewableSections
 */
export const viewableSectionEntitiesPipeline = <T>({
  model,
  query,
  viewableSectionIds,
  limit,
}: {
  model: Model<T>;
  query: PipelineStage.Match['$match'];
  viewableSectionIds: string[];
  limit: number;
}): Aggregate<T[]> =>
  model
    .aggregate()
    .match(query)
    // Joins associated ViewableSectionEntity
    .lookup({
      from: 'viewablesectionentities',
      localField: '_id',
      foreignField: 'entityId',
      as: 'viewableSectionEntities',
    })
    // Transforms ViewableSectionEntity object into Ids
    .addFields({
      viewableSectionIds: {
        $map: {
          input: '$viewableSectionEntities',
          as: 'viewableSectionEntity',
          in: '$$viewableSectionEntity.viewableSectionId',
        },
      },
    })
    // Only match against ExampleSuggestions that contain the ViewableSectionId or have no specified ViewableSectionIds
    .match({
      viewableSectionIds: { $or: [{ $eq: [] }, { $in: viewableSectionIds }] },
    })
    .sample(limit);
