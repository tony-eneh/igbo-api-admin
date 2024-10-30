import { NextFunction, Response } from 'express';
import { Connection } from 'mongoose';
import { onSendDocumentReportNotification } from 'src/backend/controllers/email';
import { getUserProjectPermissionsByRoleHelper } from 'src/backend/controllers/userProjectPermissions';
import { reportSchema } from 'src/backend/models/Report';
import UserRoles from 'src/backend/shared/constants/UserRoles';
import * as Interfaces from './utils/interfaces';

/**
 *
 * @param param0
 * @returns Newly created Report
 */
const postReportHelper = ({
  mongooseConnection,
  reason,
  url,
  uid,
  projectId,
}: {
  mongooseConnection: Connection;
  reason: string;
  url?: string;
  uid: string;
  projectId: string;
}): Promise<Interfaces.Report> => {
  const Report = mongooseConnection.model('Report', reportSchema);

  const report = new Report({
    reason,
    reporter: uid,
    url,
    projectId,
  });

  return report.save();
};

/**
 *
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns Newly created report
 */
export const postReport = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response | void> => {
  try {
    const { mongooseConnection, user, body, project } = req;
    const projectId = project.id.toString();
    const { reason, url } = body;

    const report = await postReportHelper({ mongooseConnection, uid: user.uid, reason, url, projectId });

    const projectAdmins = await getUserProjectPermissionsByRoleHelper({
      mongooseConnection,
      role: UserRoles.ADMIN,
      projectId,
    });

    const projectAdminEmails = projectAdmins.map((projectAdmin) => projectAdmin.toJSON().email);
    await onSendDocumentReportNotification({
      to: projectAdminEmails,
      url,
      reportedUserName: user.displayName || user.email,
      reason,
    });

    return res.send({ report });
  } catch (err) {
    return next(err);
  }
};
