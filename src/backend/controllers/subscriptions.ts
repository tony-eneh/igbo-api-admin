import { Connection } from 'mongoose';
import * as Interfaces from 'src/backend/controllers/utils/interfaces';
import { subscriptionSchema } from 'src/backend/models/Subscription';

/**
 * Gets a Subscription by the user's Billing account
 * @param param0
 * @returns Subscription associated with the Billing account
 */
export const getSubscriptionByBillingAccountHelper = async ({
  mongooseConnection,
  billingAccountId,
}: {
  mongooseConnection: Connection;
  billingAccountId: string;
}): Promise<Interfaces.Subscription> => {
  const Subscription = mongooseConnection.model('Subscription', subscriptionSchema);

  return Subscription.findOne({ billingAccountId });
};

/**
 * Creates a new Subscription
 * @param param0
 * @returns Subscription associated with the Billing account
 */
export const postSubscriptionHelper = async ({
  mongooseConnection,
  body,
}: {
  mongooseConnection: Connection;
  body: Omit<Interfaces.SubscriptionData, 'id'>;
}): Promise<Interfaces.Subscription> => {
  const Subscription = mongooseConnection.model('Subscription', subscriptionSchema);

  const subscription = new Subscription(body);

  return subscription.save();
};

/**
 * Deletes specified Subscription
 * @param param0
 * @returns Success message after deleting Subscription
 */
export const deleteSubscriptionHelper = async ({
  mongooseConnection,
  subscriptionId,
}: {
  mongooseConnection: Connection;
  subscriptionId: string;
}): Promise<{ success: boolean }> => {
  const Subscription = mongooseConnection.model('Subscription', subscriptionSchema);

  await Subscription.deleteOne({ subscriptionId });

  return { success: true };
};

/**
 * Updates specified Subscription
 * @param param0
 * @returns Updated Subscription
 */
export const putSubscriptionHelper = async ({
  mongooseConnection,
  subscriptionId,
  body,
}: {
  mongooseConnection: Connection;
  subscriptionId: string;
  body: Partial<Omit<Interfaces.SubscriptionData, 'id'>>;
}): Promise<Interfaces.Subscription> => {
  const Subscription = mongooseConnection.model('Subscription', subscriptionSchema);

  const subscription = await Subscription.findOne({ subscriptionId });

  Object.entries(body).forEach(([key, value]) => {
    subscription[key] = value;
  });

  return subscription.save();
};
