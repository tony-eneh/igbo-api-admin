import * as functions from 'firebase-functions/v1';
import { onSendDocumentReportNotification } from 'src/backend/controllers/email';
import { getUserProjectPermissionsByRoleHelper } from 'src/backend/controllers/userProjectPermissions';
import UserRoles from 'src/backend/shared/constants/UserRoles';
import { connectDatabase } from 'src/backend/utils/database';

/**
 * Sends an email to all project admins that there is something potentially wrong with a document.
 */
export const onSendDocumentReport = functions.https.onCall(
  async ({ projectId, url, reason }: { projectId: string; url: string; reason: string }, context): Promise<any> => {
    try {
      const mongooseConnection = await connectDatabase();
      const projectAdmins = await getUserProjectPermissionsByRoleHelper({
        mongooseConnection,
        role: UserRoles.ADMIN,
        projectId,
      });
      const projectAdminEmails = projectAdmins.map((projectAdmin) => projectAdmin.toJSON().email);
      await onSendDocumentReportNotification({
        to: projectAdminEmails,
        url,
        reportedUserName: context.auth.token.name ?? (context.auth.token.email || 'User'),
        reason,
      });
      return null;
    } catch (err) {
      return err;
    }
  },
);
