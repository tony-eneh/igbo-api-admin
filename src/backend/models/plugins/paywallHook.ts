import mongoose, { Connection, Schema } from 'mongoose';
import { getBillingAccountByUserHelper } from 'src/backend/controllers/billingAccounts';
import {
  postPaywallHelper,
  putDecrementFieldByProjectIdHelper,
  putIncrementFieldByProjectIdHelper,
} from 'src/backend/controllers/paywalls';
import { getSubscriptionByBillingAccountHelper } from 'src/backend/controllers/subscriptions';
import * as Interfaces from 'src/backend/controllers/utils/interfaces';
import { toJSONPlugin } from 'src/backend/models/plugins';
import { projectSchema } from 'src/backend/models/Project/projectSchema';
import { PROJECTS_LIMIT } from 'src/backend/shared/constants/ProjectLimits';
import StripeProductEnum from 'src/backend/shared/constants/StripeProductEnum';
import { connectDatabase } from 'src/backend/utils/database';

toJSONPlugin(projectSchema);

/**
 * Helper function that will get the subscription of the specified user
 * @param param0
 * @returns Subscription
 */
const getUserSubscription = async ({
  mongooseConnection,
  uid,
}: {
  mongooseConnection: Connection;
  uid: string;
}): Promise<Interfaces.SubscriptionData> => {
  const billingAccount = await getBillingAccountByUserHelper({
    mongooseConnection,
    uid,
  });
  const dbSubscription = await getSubscriptionByBillingAccountHelper({
    mongooseConnection,
    billingAccountId: billingAccount.id,
  });
  const subscription = dbSubscription?.toJSON ? dbSubscription.toJSON() : { productId: null };
  return subscription;
};

const determineIfUserMetProjectLimit = async ({
  mongooseConnection,
  schema,
  doc,
}: {
  mongooseConnection: Connection;
  schema: Schema<Interfaces.ProjectData>;
  doc: Interfaces.ProjectData;
}) => {
  const subscription = await getUserSubscription({ mongooseConnection, uid: doc.ownerFirebaseId });

  if (
    !subscription.productId ||
    subscription.productId === StripeProductEnum.UNSPECIFIED ||
    subscription.productId === StripeProductEnum.PRO ||
    subscription.status !== 'active'
  ) {
    const Project = mongoose.model('Project', schema);
    const projects = await Project.find({ ownerFirebaseId: doc.ownerFirebaseId });
    if (projects.length >= PROJECTS_LIMIT) {
      throw new Error(
        // eslint-disable-next-line max-len
        `Your limit of ${PROJECTS_LIMIT} projects has been reached. Please upgrade your account or contact support to increase your project limit.`,
      );
    }
  }
};

export const preSaveProject = (schema: Schema<Interfaces.ProjectData>): any => {
  schema.pre('save', async function (next) {
    const mongooseConnection = await connectDatabase();
    if (this.isNew) {
      await determineIfUserMetProjectLimit({ mongooseConnection, schema, doc: this });
      await postPaywallHelper({
        mongooseConnection,
        projectId: this.id,
      });
    }
    return next();
  });
};

export const updateExampleSuggestionPaywall = (schema: Schema<Interfaces.ExampleSuggestion>): any => {
  schema.pre('save', async function (next) {
    const mongooseConnection = await connectDatabase();
    const Project = mongooseConnection.model<Interfaces.Project>('Project', projectSchema);
    const project = await Project.findById(this.projectId);
    if (this.isNew) {
      await putIncrementFieldByProjectIdHelper({
        mongooseConnection,
        field: 'totalExampleSuggestions',
        incrementValue: 1,
        project,
      });
      return next();
    }

    // If an ExampleSuggestion is getting finalized (merged) then we want to decrement its count
    const ExampleSuggestion = mongoose.model('ExampleSuggestion', schema);
    const exampleSuggestion = await ExampleSuggestion.findById(this.id.toString());
    if (this.merged && this.mergedBy && !exampleSuggestion.merged && !exampleSuggestion.mergedBy) {
      await putDecrementFieldByProjectIdHelper({
        mongooseConnection,
        field: 'totalExampleSuggestions',
        decrementValue: 1,
        project,
      });
    }
    // If an Example is getting downgraded into an ExampleSuggestion then we want to increment its count
    else if (!this.merged && !this.mergedBy && exampleSuggestion.merged && exampleSuggestion.mergedBy) {
      await putIncrementFieldByProjectIdHelper({
        mongooseConnection,
        field: 'totalExampleSuggestions',
        incrementValue: 1,
        project,
      });
    }
    return next();
  });
  schema.pre(['deleteOne', 'deleteMany', 'findOneAndDelete'], async function (next) {
    const mongooseConnection = await connectDatabase();
    const ExampleSuggestion = mongoose.model('ExampleSuggestion', schema);
    const deletedExampleSuggestions = await ExampleSuggestion.find(this.getFilter());
    const Project = mongooseConnection.model<Interfaces.Project>('Project', projectSchema);

    if (!deletedExampleSuggestions.length) {
      return next();
    }

    const project = await Project.findById(deletedExampleSuggestions[0].projectId);

    await putDecrementFieldByProjectIdHelper({
      mongooseConnection,
      field: 'totalExampleSuggestions',
      decrementValue: deletedExampleSuggestions.length,
      project,
    });
    return next();
  });
};

export const updateExamplePaywall = (schema: Schema<Interfaces.Example>): any => {
  schema.pre('save', async function (next) {
    const mongooseConnection = await connectDatabase();
    const Project = mongooseConnection.model<Interfaces.Project>('Project', projectSchema);
    const project = await Project.findById(this.projectId);
    if (this.isNew) {
      await putIncrementFieldByProjectIdHelper({
        mongooseConnection,
        field: 'totalExamples',
        incrementValue: 1,
        project,
      });
    }
    return next();
  });
  schema.pre(['deleteOne', 'deleteMany', 'findOneAndDelete'], async function (next) {
    const mongooseConnection = await connectDatabase();
    const Example = mongoose.model('Example', schema);
    const deletedExamples = await Example.find(this.getFilter());
    const Project = mongooseConnection.model<Interfaces.Project>('Project', projectSchema);

    if (!deletedExamples.length) {
      return next();
    }

    const project = await Project.findById(deletedExamples[0].projectId);

    await putDecrementFieldByProjectIdHelper({
      mongooseConnection,
      field: 'totalExamples',
      decrementValue: deletedExamples.length,
      project,
    });
    return next();
  });
};

export const updateAudioPronunciationPaywall = (schema: Schema<Interfaces.AudioPronunciation>): any => {
  schema.pre('save', async function (next) {
    const mongooseConnection = await connectDatabase();
    const Project = mongooseConnection.model<Interfaces.Project>('Project', projectSchema);
    const project = await Project.findById(this.projectId);
    if (this.isNew) {
      await putIncrementFieldByProjectIdHelper({
        mongooseConnection,
        field: 'totalAudioPronunciations',
        incrementValue: 1,
        project,
      });
      await putIncrementFieldByProjectIdHelper({
        mongooseConnection,
        field: 'totalBytes',
        incrementValue: this.size,
        project,
      });
    }
    return next();
  });
  schema.pre(['deleteOne', 'deleteMany', 'findOneAndDelete'], async function (next) {
    const mongooseConnection = await connectDatabase();
    const AudioPronunciation = mongoose.model('AudioPronunciation', schema);
    const deletedAudioPronunciations = await AudioPronunciation.find(this.getFilter());
    const Project = mongooseConnection.model<Interfaces.Project>('Project', projectSchema);

    if (!deletedAudioPronunciations.length) {
      return next();
    }

    const project = await Project.findById(deletedAudioPronunciations[0].projectId);

    await putDecrementFieldByProjectIdHelper({
      mongooseConnection,
      field: 'totalAudioPronunciations',
      decrementValue: deletedAudioPronunciations.length,
      project,
    });
    await putDecrementFieldByProjectIdHelper({
      mongooseConnection,
      field: 'totalBytes',
      decrementValue: deletedAudioPronunciations.reduce(
        (totalBytes, audioPronunciation) => totalBytes + audioPronunciation.size,
        0,
      ),
      project,
    });
    return next();
  });
};
