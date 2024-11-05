/* eslint-disable max-len */
import UserRoles from 'src/backend/shared/constants/UserRoles';

const UserRoleLabels: { [key in UserRoles]: { label: string; value: UserRoles; description: string } } = {
  [UserRoles.PLATFORM_ADMIN]: {
    label: 'Platform Admin',
    value: UserRoles.PLATFORM_ADMIN,
    description: 'Platform admins are able to oversee all projects on Sabbi.',
  },
  [UserRoles.ADMIN]: {
    label: 'Admin',
    value: UserRoles.ADMIN,
    description:
      'Admins are owners and high-level managers of projects. They are able to see all project data, invite members, and export data.',
  },
  [UserRoles.MERGER]: {
    label: 'Manager',
    value: UserRoles.MERGER,
    description:
      'Managers are similar to admins: they can oversee all project data. They are unable to invite members and export data.',
  },
  [UserRoles.NSIBIDI_MERGER]: {
    label: 'Nsịbịdị Merger',
    value: UserRoles.NSIBIDI_MERGER,
    description:
      'Nsịbịdị Mergers are able to publicly release new or existing Nsịbịdị characters made accessible via the Igbo API.',
  },
  [UserRoles.EDITOR]: {
    label: 'Editor',
    value: UserRoles.EDITOR,
    description:
      'Editors are able to make direct edits to individual resources. They are unable to finalize or publish data.',
  },
  [UserRoles.CROWDSOURCER]: {
    label: 'Contributor',
    value: UserRoles.CROWDSOURCER,
    description: 'Contributors are able to contribute or add data to projects.',
  },
  [UserRoles.TRANSCRIBER]: {
    label: 'Transcriber',
    value: UserRoles.TRANSCRIBER,
    description: 'Transcribes are able to transcribe large bodies of audio or video.',
  },
  [UserRoles.USER]: {
    label: 'User',
    value: UserRoles.USER,
    description: 'Default role that has no access.',
  },
};

export default UserRoleLabels;
