import mongoose, { Connection } from 'mongoose';
import { IGBO_API_PROJECT_ID } from 'src/backend/config';
import { getBillingAccountByUserHelper } from 'src/backend/controllers/billingAccounts';
import { getSubscriptionByBillingAccountHelper } from 'src/backend/controllers/subscriptions';
import * as Interfaces from 'src/backend/controllers/utils/interfaces';
import { paywallSchema } from 'src/backend/models/Paywall';
import { AUDIO_PRONUNCIATIONS_LIMIT, BYTES_LIMIT, SENTENCES_LIMIT } from 'src/backend/shared/constants/ProjectLimits';
import StripeProductEnum from 'src/backend/shared/constants/StripeProductEnum';
import { bytesToGB } from 'src/backend/shared/utils/bytesToGB';

type PaywallFields = 'totalExampleSuggestions' | 'totalExamples' | 'totalAudioPronunciations' | 'totalBytes';

/**
 * Gets a Paywall by its project Id
 * @param param0
 * @returns Single Paywall
 */
export const getPaywallByProjectIdHelper = async ({
  mongooseConnection,
  projectId,
}: {
  mongooseConnection: Connection;
  projectId: string;
}): Promise<Interfaces.Paywall> => {
  const Paywall = mongooseConnection.model<Interfaces.Paywall>('Paywall', paywallSchema);

  return Paywall.findOne({ projectId });
};

/**
 * Gets all Paywall by its firebase Id
 * @param param0
 * @returns Multiple Paywalls
 */
export const getPaywallsByUserHelper = async ({
  mongooseConnection,
  uid,
}: {
  mongooseConnection: Connection;
  uid: string;
}): Promise<Interfaces.Paywall[]> => {
  const Paywall = mongooseConnection.model<Interfaces.Paywall>('Paywall', paywallSchema);

  return Paywall.find({ firebaseId: uid });
};

/**
 * Creates a new Paywall for a given project
 * @param param0
 * @returns Single Paywall
 */
export const postPaywallHelper = async ({
  mongooseConnection,
  projectId,
}: {
  mongooseConnection: Connection;
  projectId: string;
}): Promise<Interfaces.Paywall> => {
  const Paywall = mongooseConnection.model<Interfaces.Paywall>('Paywall', paywallSchema);
  // Checks to make sure there's no pre-existing paywall for the project
  const existingPaywall = await getPaywallByProjectIdHelper({ mongooseConnection, projectId });
  if (existingPaywall) {
    throw new Error('A paywall already exists for this project.');
  }
  const paywall = new Paywall({ projectId });

  return paywall.save();
};

/**
 * Validation function called before updating the numbers within a Paywall
 * @param param0
 */
const determinePaywallLimitByProjectIdHelper = async ({
  mongooseConnection,
  project,
}: {
  mongooseConnection: Connection;
  project: Interfaces.Project;
}): Promise<void> => {
  const projectId = project.id;
  // Short-circuit for Igbo API
  if (projectId === IGBO_API_PROJECT_ID) {
    return;
  }

  const paywall = await getPaywallByProjectIdHelper({ mongooseConnection, projectId });
  const billingAccount = await getBillingAccountByUserHelper({
    mongooseConnection,
    uid: project.ownerFirebaseId,
  });
  const dbSubscription = await getSubscriptionByBillingAccountHelper({
    mongooseConnection,
    billingAccountId: billingAccount.id,
  });
  const subscription = dbSubscription?.toJSON ? dbSubscription.toJSON() : { productId: null, status: 'incomplete' };

  if (
    !subscription.productId ||
    subscription.productId === StripeProductEnum.UNSPECIFIED ||
    subscription.status !== 'active'
  ) {
    // Free tier
    if (paywall.totalExampleSuggestions + paywall.totalExamples >= SENTENCES_LIMIT) {
      throw new Error(`Your limit of ${SENTENCES_LIMIT} sentences has been reached. Please upgrade your account.`);
    }
    if (paywall.totalAudioPronunciations >= AUDIO_PRONUNCIATIONS_LIMIT) {
      throw new Error(
        `Your limit of ${AUDIO_PRONUNCIATIONS_LIMIT} audio recordings has been reached. Please upgrade your account.`,
      );
    }
  } else if (subscription.productId === StripeProductEnum.PRO) {
    // Professional tier
    const paywalls = await getPaywallsByUserHelper({ mongooseConnection, uid: paywall.firebaseId });
    const totalBytes = paywalls.reduce((bytesCount, paywall) => bytesCount + paywall.totalBytes, 0);

    if (totalBytes >= BYTES_LIMIT) {
      throw new Error(
        `Your limit of ${bytesToGB(
          BYTES_LIMIT,
        )}GB across all your projects has been reached. Please upgrade your account.`,
      );
    }
  } else {
    // Organization tier
  }
};

/**
 * Increments the specified field
 * @param param0
 * @returns Single Paywall
 */
export const putIncrementFieldByProjectIdHelper = async ({
  mongooseConnection,
  field,
  incrementValue,
  project,
}: {
  mongooseConnection: Connection;
  field: PaywallFields;
  incrementValue: number;
  project: Interfaces.Project;
}): Promise<Interfaces.Paywall> => {
  const projectId = project.id;
  await determinePaywallLimitByProjectIdHelper({ mongooseConnection, project });
  const paywall = await getPaywallByProjectIdHelper({ mongooseConnection, projectId });

  paywall[field] += incrementValue;
  return paywall.save();
};

/**
 * Decrements the specified field
 * @param param0
 * @returns Single Paywall
 */
export const putDecrementFieldByProjectIdHelper = async ({
  mongooseConnection,
  field,
  decrementValue,
  project,
}: {
  mongooseConnection: Connection;
  field: PaywallFields;
  decrementValue: number;
  project: Interfaces.Project;
}): Promise<Interfaces.Paywall> => {
  const projectId = project.id;
  const paywall = await getPaywallByProjectIdHelper({ mongooseConnection, projectId });

  paywall[field] -= decrementValue;
  return paywall.save();
};

/**
 * Clears all stats for Paywall
 * @param param0
 * @returns Updated Paywall
 */
export const putClearPaywallByProjectIdHelper = async ({
  mongooseConnection,
  projectId,
}: {
  mongooseConnection: Connection;
  projectId: string;
}): Promise<Interfaces.Paywall> => {
  const paywall = await getPaywallByProjectIdHelper({ mongooseConnection, projectId });
  paywall.totalExampleSuggestions = 0;
  paywall.totalExamples = 0;
  paywall.totalAudioPronunciations = 0;
  paywall.totalBytes = 0;

  return paywall.save();
};

/**
 * Deletes a specified Paywall object
 * @param param0
 * @returns Delete result
 */
export const deletePaywallByProjectIdHelper = async ({
  mongooseConnection,
  projectId,
}: {
  mongooseConnection: Connection;
  projectId: string;
}): Promise<mongoose.mongo.DeleteResult> => {
  const Paywall = mongooseConnection.model<Interfaces.Paywall>('Paywall', paywallSchema);

  return Paywall.deleteOne({ projectId });
};
