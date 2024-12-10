import express from 'express';
import { postExport } from 'src/backend/controllers/exports';
import { cancelMemberInvite, inviteMembers } from 'src/backend/controllers/invites';
import { putUserProjectPermissionAsAdmin } from 'src/backend/controllers/userProjectPermissions';
import authorization from 'src/backend/middleware/authorization';
import validId from 'src/backend/middleware/validId';
import validateMemberInviteBody from 'src/backend/middleware/validateMemberInviteBody';
import validateProjectBody from 'src/backend/middleware/validateProjectBody';
import validatePutUserRoleBody from 'src/backend/middleware/validatePutUserRoleBody';
import { adminRoles } from 'src/backend/shared/constants/RolePermissions';
import Collection from 'src/shared/constants/Collection';
import { onSubmitConstructedTermPoll } from '../controllers/polls';
import { deleteProject, deleteProjectData, putProject } from '../controllers/projects';
import { getUsers, testGetUsers } from '../controllers/users';

const adminRouter = express.Router();
adminRouter.use(authorization(adminRoles));

const userController = process.env.NODE_ENV === 'test' ? testGetUsers : getUsers;
adminRouter.get('/users', userController);
adminRouter.put('/users/:uid/roles', validatePutUserRoleBody, putUserProjectPermissionAsAdmin);
adminRouter.post('/twitter_poll', onSubmitConstructedTermPoll);

// Projects
adminRouter.put(`/${Collection.PROJECTS}/:id`, validId, validateProjectBody, putProject);

// Invite Members
adminRouter.post(`/${Collection.INVITES}`, validateMemberInviteBody, inviteMembers);
adminRouter.delete(`/${Collection.INVITES}/cancel`, validateMemberInviteBody, cancelMemberInvite);

// Project Data
adminRouter.post(`/exports`, postExport);
adminRouter.delete(`/${Collection.PROJECTS}/data`, deleteProjectData);
adminRouter.delete(`/${Collection.PROJECTS}`, deleteProject);

export default adminRouter;
