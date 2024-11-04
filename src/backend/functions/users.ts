import * as admin from 'firebase-admin';
import * as functions from 'firebase-functions/v1';
import { compact } from 'lodash';
import { IGBO_API_PROJECT_ID, isProduction } from 'src/backend/config';
import { postBillingAccountHelper } from 'src/backend/controllers/billingAccounts';
import { postUserProjectPermissionHelper } from 'src/backend/controllers/userProjectPermissions';
import Author from 'src/backend/shared/constants/Author';
import EntityStatus from 'src/backend/shared/constants/EntityStatus';
import Collections from 'src/shared/constants/Collection';
import { UpdatePermissions } from 'src/shared/constants/firestore-types';
import { errorResponse, successResponse } from 'src/shared/server-validation';
import { sendNewUserNotification } from '../controllers/email';
import { decrementTotalUserStat, incrementTotalUserStat } from '../controllers/stats';
import { findUsers } from '../controllers/users';
import * as Interfaces from '../controllers/utils/interfaces';
import { crowdsourcerSchema } from '../models/Crowdsourcer';
import { connectDatabase } from '../utils/database';
import { assignUserRole, generateId } from './utils';

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const db = admin.firestore();

/**
 *
 * @param param0
 * @returns Creates a UserProjectPermission for the Igbo API default project
 */
const handleCreateDefaultUserProjectPermission = async ({
  firebaseId,
  email,
}: {
  firebaseId: string;
  email: string;
}): Promise<void> => {
  if (isProduction) {
    return;
  }

  try {
    const mongooseConnection = await connectDatabase();
    // Create a UserProjectPermission on the fly based on user role
    await postUserProjectPermissionHelper({
      mongooseConnection,
      projectId: IGBO_API_PROJECT_ID,
      body: {
        firebaseId,
        email,
        role: assignUserRole({ email }).role,
        grantingAdmin: Author.SYSTEM,
        status: EntityStatus.ACTIVE,
      },
    });
  } catch (err) {
    console.log('Unable to create user project permission for the default project');
  }
};

/* Creates a user account and assigns the role to 'user' */
export const onCreateUserAccount = functions.auth.user().onCreate(async (user) => {
  try {
    const mongooseConnection = await connectDatabase();
    const role = assignUserRole(user);

    await admin.auth().setCustomUserClaims(user.uid, role);
    await sendNewUserNotification({ newUserEmail: user.email });
    await postBillingAccountHelper({
      mongooseConnection,
      uid: user.uid,
      displayName: user.displayName,
      email: user.email,
    });
    await incrementTotalUserStat();
    await handleCreateDefaultUserProjectPermission({ firebaseId: user.uid, email: user.email });

    return successResponse({ uid: user.uid });
  } catch (err) {
    return errorResponse(err);
  }
});

/* Helper function to delete nested collection data */
const deleteQueryBatch = async (query, resolve) => {
  const snapshot = await query.get();

  const batchSize = snapshot.size;
  if (batchSize === 0) {
    // When there are no documents left, we are done
    resolve();
    return;
  }

  // Delete documents in a batch
  const batch = db.batch();
  snapshot.docs.forEach((doc) => {
    batch.delete(doc.ref);
  });
  await batch.commit();

  // Recurse on the next process tick, to avoid
  // exploding the stack.
  process.nextTick(() => {
    deleteQueryBatch(query, resolve);
  });
};

const deleteCollection = (collectionPath, batchSize = 100000) => {
  const collectionRef = db.collection(collectionPath);
  const query = collectionRef.limit(batchSize);

  return new Promise((resolve, reject) => {
    deleteQueryBatch(query, resolve).catch(reject);
  });
};

/* Deletes the specified user */
export const onDeleteUser = functions.https.onCall(async (user: UpdatePermissions) => {
  try {
    // Delete all associated user data
    await deleteCollection(`${Collections.USERS}/${user.uid}/${Collections.NOTIFICATIONS}`);
    // Delete top-level user data
    await db.collection(`${Collections.USERS}`).doc(user.uid).delete();
    // Delete user
    await admin.auth().deleteUser(user.uid);
    // Update total user stat
    await decrementTotalUserStat();
    return `Successfully deleted user ${user.displayName} with uid of ${user.uid}`;
  } catch (err) {
    return errorResponse(err);
  }
});

/**
 * Copies existing firebase users to MongoDB
 *
 * @returns {Promise<string>}
 */
export const onCopyFirebaseUsers = async (): Promise<string> => {
  const connection = await connectDatabase();
  const Crowdsourcer = connection.model<Interfaces.Crowdsourcer>('Crowdsourcer', crowdsourcerSchema);

  const firebaseUsers = await findUsers();
  const existingMongoUsers = await Crowdsourcer.find({ firebaseId: { $in: firebaseUsers.map(({ id }) => id) } });

  const newUsers = compact(
    firebaseUsers.map((user) => {
      if (!existingMongoUsers.some(({ id }) => id === user.id)) {
        const characters = `${alphabet}${new Date().valueOf()}`;
        return { firebaseId: user.id, referralCode: generateId(characters) };
      }
      return null;
    }),
  );

  await Crowdsourcer.insertMany(newUsers);
  return Promise.resolve('Successfully copied firebase users');
};
