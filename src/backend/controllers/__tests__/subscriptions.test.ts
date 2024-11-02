import { mongooseConnectionFixture } from 'src/__tests__/shared/fixtures/requestFixtures';
import { subscriptionFixture } from 'src/__tests__/shared/fixtures/subscriptionFixtures';
import {
  deleteSubscriptionHelper,
  getSubscriptionByBillingAccountHelper,
  postSubscriptionHelper,
  putSubscriptionHelper,
} from 'src/backend/controllers/subscriptions';

describe('Subscriptions', () => {
  it('gets subscription by billing account', async () => {
    const mongooseConnection = mongooseConnectionFixture();
    const billingAccountId = 'billingAccountId';

    await getSubscriptionByBillingAccountHelper({ mongooseConnection, billingAccountId });

    expect(mongooseConnection.model).toHaveBeenCalled();
  });

  it('posts subscription', async () => {
    const mongooseConnection = mongooseConnectionFixture();
    const body = subscriptionFixture();
    await postSubscriptionHelper({ mongooseConnection, body });

    expect(mongooseConnection.model).toHaveBeenCalled();
  });

  it('deletes subscription', async () => {
    const mongooseConnection = mongooseConnectionFixture();
    const subscriptionId = 'subscriptionId';

    expect(await deleteSubscriptionHelper({ mongooseConnection, subscriptionId })).toEqual({ success: true });
    expect(mongooseConnection.model).toHaveBeenCalled();
  });

  it('puts subscription', async () => {
    const subscriptionId = 'subscriptionId';
    const body = subscriptionFixture();
    const mongooseConnection = mongooseConnectionFixture({ findOne: body });

    await putSubscriptionHelper({ mongooseConnection, subscriptionId, body });

    expect(mongooseConnection.model).toHaveBeenCalled();
  });
});
