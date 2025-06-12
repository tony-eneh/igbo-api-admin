import { getAuth, updateProfile, User } from 'firebase/auth';
import { camelCase, pick } from 'lodash';
import network from 'src/Core/Dashboard/network';
import {
  BillingAccountData,
  BillingHistory,
  ReportData,
  UserProfile,
  UserProjectPermission,
} from 'src/backend/controllers/utils/interfaces';
import DialectEnum from 'src/backend/shared/constants/DialectEnum';
import StatTypes from 'src/backend/shared/constants/StatTypes';
import UserRoles from 'src/backend/shared/constants/UserRoles';
import Collection from './constants/Collection';
import { request } from './utils/request';

// Admin-only function
export const getUserByFirebaseId = async (uid: string): Promise<UserProfile> => {
  const { data: result } = await request<{ userProjectPermission: UserProfile }>({
    method: 'GET',
    url: `${Collection.USER_PROJECT_PERMISSIONS}/${uid}`,
    params: {
      uid,
    },
  });
  return result.userProjectPermission;
};

export const getUsersByName = async (displayName: string): Promise<UserProfile[]> => {
  const { data: result } = await request<UserProfile[]>({
    method: 'GET',
    url: `${Collection.USERS}`,
    params: {
      filter: { displayName },
    },
  });

  return result;
};

export const getUserProfile = async (userId: string): Promise<UserProfile> => {
  const { data: result } = await request({
    method: 'GET',
    url: `${Collection.USERS}/${userId}`,
  });
  return result;
};

export const updateUserProfile = async ({
  userProfile,
}: {
  userProfile: Partial<{
    displayName: string;
    age: Date;
    dialects: DialectEnum[];
  }>;
}): Promise<User> => {
  const auth = getAuth();
  const firebaseProfile = pick(userProfile, ['displayName']);
  await updateProfile(auth.currentUser, firebaseProfile);

  return auth.currentUser;
};

export const putUserRole = async ({
  data,
  uid,
}: {
  data: { role: UserRoles };
  uid: string;
}): Promise<UserProjectPermission> => {
  const { data: result } = await request<{ userProjectPermission: UserProjectPermission }>({
    method: 'PUT',
    url: `${Collection.USERS}/${uid}/roles`,
    data,
  });
  return result.userProjectPermission;
};

export const getUserStats = async (): Promise<{ [key: string]: number }> => {
  const { body } = await network('/stats/full');
  const parsedBody: { [key in StatTypes]: { value: number } } = JSON.parse(body);

  const stats = Object.entries(parsedBody).reduce(
    (finalStats, [key, value]) => ({
      ...finalStats,
      [camelCase(key)]: value.value,
    }),
    {} as { [key: string]: number },
  );
  return stats;
};

// Billing Account

export const getUserBillingAccount = async (): Promise<BillingAccountData> => {
  const { data: result } = await request<{ billingAccount: BillingAccountData }>({
    method: 'GET',
    url: `${Collection.BILLING_ACCOUNTS}`,
  });
  return result.billingAccount;
};

export const getUserBillingHistory = async (): Promise<BillingHistory[]> => {
  const { data: result } = await request<{ billingHistory: BillingHistory[] }>({
    method: 'GET',
    url: `${Collection.BILLING_ACCOUNTS}/history`,
  });

  return result.billingHistory;
};

export const createCheckoutSession = async (productId: string): Promise<void> => {
  const { data: result } = await request<{ url: string }>({
    method: 'POST',
    url: 'create-checkout-session',
    data: {
      productId,
    },
  });
  window.location.replace(result.url);
};

export const createPortalSession = async (): Promise<void> => {
  const { data: result } = await request<{ url: string }>({
    method: 'POST',
    url: 'create-portal-session',
  });
  window.location.replace(result.url);
};

// Reporting

export const postDocumentReport = async (data: { url: string; reason: string }): Promise<ReportData> => {
  const { data: result } = await request<{ report: ReportData }>({
    method: 'POST',
    url: `${Collection.REPORTS}`,
    data,
  });

  return result.report;
};

// User Stats on Profile

export const getUserExampleSuggestionRecordings = async (
  uid: string,
): Promise<{ [key: string]: { count: number; bytes: number } }> => {
  const { data: result } = await request<{
    timestampedExampleSuggestions: { [key: string]: { count: number; bytes: number } };
  }>({
    method: 'GET',
    url: `${Collection.STATS}/users/${uid}/${Collection.EXAMPLE_SUGGESTIONS}/recorded`,
    params: { uid },
  });
  return result.timestampedExampleSuggestions;
};

export const getUserExampleSuggestionTranslations = async (uid: string): Promise<{ [key: string]: number }> => {
  const { data: result } = await request<{ timestampedExampleSuggestions: { [key: string]: number } }>({
    method: 'GET',
    url: `${Collection.STATS}/users/${uid}/${Collection.EXAMPLE_SUGGESTIONS}/translated`,
    params: { uid },
  });
  return result.timestampedExampleSuggestions;
};

export const getUserMergedExampleSuggestions = async (uid: string): Promise<{ [key: string]: number }> => {
  const { data: result } = await request<{
    timestampedMergedExampleSuggestions: { [key: string]: number };
  }>({
    method: 'GET',
    url: `${Collection.STATS}/users/${uid}/${Collection.EXAMPLE_SUGGESTIONS}/merged`,
    params: { uid },
  });
  return result.timestampedMergedExampleSuggestions;
};

export const getUserReviews = async (
  uid: string,
): Promise<{ [key: string]: { approvals: number; denials: number } }> => {
  const { data: result } = await request<{
    timestampedExampleSuggestionReviews: { [key: string]: { approvals: number; denials: number } };
  }>({
    method: 'GET',
    url: `${Collection.STATS}/users/${uid}/reviews`,
    params: { uid },
  });
  return result.timestampedExampleSuggestionReviews;
};

// Viewable Sections

export const putUserViewableSections = async ({
  uid,
  viewableSectionIds,
}: {
  uid: string;
  viewableSectionIds: string[];
}): Promise<boolean> => {
  const { data: result } = await request<{ success: boolean }>({
    method: 'PUT',
    url: `${Collection.VIEWABLE_SECTIONS}/${Collection.USER_PROJECT_PERMISSIONS}/${uid}`,
    params: { uid },
    data: {
      viewableSectionIds,
    },
  });
  return result.success;
};
