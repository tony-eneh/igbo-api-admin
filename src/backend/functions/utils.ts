import { customAlphabet } from 'nanoid';
import { adminEmailList } from 'src/shared/constants/emailList';
import UserRoles from '../shared/constants/UserRoles';

/**
 * Determines the desired user role while developing based on the email
 * @param email
 * @returns { role: UserRole }
 */
export const assignUserRole = (user: { email?: string }): { role: UserRoles } => {
  const { email } = user;
  if (process.env.NODE_ENV === 'production') {
    return {
      role: UserRoles.CROWDSOURCER,
    };
  }

  // Creates admin, merger, nsibidi merger, editor, and crowdsourcer accounts while using auth emulator
  return {
    role:
      adminEmailList.includes(email) || email.startsWith(UserRoles.ADMIN)
        ? UserRoles.ADMIN
        : email.startsWith(UserRoles.MERGER)
        ? UserRoles.MERGER
        : email.startsWith(UserRoles.NSIBIDI_MERGER)
        ? UserRoles.NSIBIDI_MERGER
        : email.startsWith(UserRoles.EDITOR)
        ? UserRoles.EDITOR
        : email.startsWith(UserRoles.TRANSCRIBER)
        ? UserRoles.TRANSCRIBER
        : email.startsWith(UserRoles.CROWDSOURCER)
        ? UserRoles.CROWDSOURCER
        : email.startsWith(UserRoles.USER)
        ? UserRoles.USER
        : UserRoles.CROWDSOURCER,
  };
};

/**
 * Generates a unique id
 * @param {string} characters string used to generate random id
 * @param {number} size generated id length
 *
 * @returns {string} unique id
 */
type GenerateId = (characters: string, size?: number) => string;

export const generateId: GenerateId = (characters: string, size = 6) => customAlphabet(characters, size)();
