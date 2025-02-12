import { UserProjectPermission } from 'src/backend/controllers/utils/interfaces';
import UserRoles from 'src/backend/shared/constants/UserRoles';
import { IGBO_API_PROJECT_ID } from 'src/Core/constants';
import Collection from 'src/shared/constants/Collection';
import { request } from 'src/shared/utils/request';

export const postMemberInvites = async ({
  emails,
  role = UserRoles.CROWDSOURCER,
  viewableSectionIds = [],
}: {
  emails: string[];
  role: UserRoles;
  viewableSectionIds: string[];
}): Promise<{ success: boolean }> => {
  const { data: result } = await request<{ success: boolean }>({
    method: 'POST',
    url: `${Collection.INVITES}/`,
    data: { emails, role, viewableSectionIds },
  });
  return result;
};

export const deleteMemberInvite = async ({ email }: { email: string }): Promise<{ success: boolean }> => {
  const { data: result } = await request<{ success: boolean }>({
    method: 'DELETE',
    url: `${Collection.INVITES}/cancel`,
    data: { emails: [email], role: UserRoles.USER, viewableSectionIds: [] },
  });
  return result;
};

export const acceptIgboAPIRequest = async (): Promise<UserProjectPermission> => {
  const { data: result } = await request<{ userProjectPermission: UserProjectPermission }>({
    method: 'POST',
    url: `${Collection.INVITES}/igbo-api/accept?invitingProjectId=${IGBO_API_PROJECT_ID}`,
  });
  return result.userProjectPermission;
};
