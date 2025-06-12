import DialectEnum from 'src/backend/shared/constants/DialectEnum';
import GenderEnum from 'src/backend/shared/constants/GenderEnum';

export const getUserByFirebaseId = jest.fn();

export const getUsersByName = jest.fn();

export const getUserProfile = jest.fn(async (uid: string) => ({
  displayName: uid.includes('merger') ? 'Merger Account' : uid.includes('editor') ? 'Editor Account' : 'Admin Account',
  uid,
  id: uid,
  email: `${uid.split('-')[0]}@example.com`,
  photoURL: '',
  role: uid.split('-'[0]),
  age: 18,
  dialects: [DialectEnum.ABI],
  gender: GenderEnum.FEMALE,
}));

export const updateUserProfile = jest.fn();

export const putUserRole = jest.fn(async () => null);

export const getUserStats = jest.fn();

export const getUserBillingAccount = jest.fn();

export const getUserBillingHistory = jest.fn();

export const createCheckoutSession = jest.fn();

export const createPortalSession = jest.fn();

export const postDocumentReport = jest.fn();

export const getUserExampleSuggestionRecordings = jest.fn();

export const getUserExampleSuggestionTranslations = jest.fn();

export const getUserMergedExampleSuggestions = jest.fn();

export const putUserViewableSections = jest.fn();
