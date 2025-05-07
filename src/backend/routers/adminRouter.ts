import express from 'express';
import { postExport } from 'src/backend/controllers/exports';
import { cancelMemberInvite, inviteMembers } from 'src/backend/controllers/invites';
import {
  deleteObjectDataSource,
  getObjectDataSources,
  postObjectDataSource,
  selectObjectDataSource,
} from 'src/backend/controllers/objectDataSources';
import {
  deleteRelationalDataSource,
  getRelationalDataSources,
  postRelationalDataSource,
  selectRelationalDataSource,
} from 'src/backend/controllers/relationalDataSources';
import {
  getUserProjectPermissionByFirebaseId,
  putUserProjectPermissionAsAdmin,
} from 'src/backend/controllers/userProjectPermissions';
import { getUsers, testGetUsers } from 'src/backend/controllers/users';
import { putViewableSectionsUserProjectPermissions } from 'src/backend/controllers/viewableSections';
import authorization from 'src/backend/middleware/authorization';
import billingAuthorization from 'src/backend/middleware/billingAuthorization';
import validId from 'src/backend/middleware/validId';
import validateMemberInviteBody from 'src/backend/middleware/validateMemberInviteBody';
import validateObjectDataSourceBody from 'src/backend/middleware/validateObjectDataSourceBody';
import validateProjectBody from 'src/backend/middleware/validateProjectBody';
import validatePutUserRoleBody from 'src/backend/middleware/validatePutUserRoleBody';
import validatePutUserViewableSectionBody from 'src/backend/middleware/validatePutUserViewableSectionBody';
import validateRelationalDataSourceBody from 'src/backend/middleware/validateRelationalDataSourceBody';
import { adminRoles } from 'src/backend/shared/constants/RolePermissions';
import StripeProductEnum from 'src/backend/shared/constants/StripeProductEnum';
import Collection from 'src/shared/constants/Collection';
import { onSubmitConstructedTermPoll } from '../controllers/polls';
import { deleteProject, deleteProjectData, putProject } from '../controllers/projects';

const adminRouter = express.Router();
adminRouter.use(authorization(adminRoles));

const userController = process.env.NODE_ENV === 'test' ? testGetUsers : getUsers;
adminRouter.get(`/${Collection.USERS}`, userController);
adminRouter.put(`/${Collection.USERS}/:uid/roles`, validatePutUserRoleBody, putUserProjectPermissionAsAdmin);
adminRouter.put(
  `/${Collection.VIEWABLE_SECTIONS}/${Collection.USER_PROJECT_PERMISSIONS}/:uid`,
  validatePutUserViewableSectionBody,
  putViewableSectionsUserProjectPermissions,
);
adminRouter.post('/twitter_poll', onSubmitConstructedTermPoll);

// Projects
adminRouter.put(`/${Collection.PROJECTS}/:id`, validId, validateProjectBody, putProject);

// Invite Members
adminRouter.post(`/${Collection.INVITES}`, validateMemberInviteBody, inviteMembers);
adminRouter.delete(`/${Collection.INVITES}/cancel`, validateMemberInviteBody, cancelMemberInvite);

// Members
adminRouter.get(`/${Collection.USER_PROJECT_PERMISSIONS}/:uid`, getUserProjectPermissionByFirebaseId);

// Export Data
adminRouter.post(`/exports`, postExport);
adminRouter.delete(`/${Collection.PROJECTS}/data`, deleteProjectData);
adminRouter.delete(`/${Collection.PROJECTS}`, deleteProject);

// Data Sources
const dataSourcesRouter = express.Router();
dataSourcesRouter.use(billingAuthorization([StripeProductEnum.ORGANIZATION]));

dataSourcesRouter.get(`/${Collection.RELATIONAL_DATA_SOURCES}`, getRelationalDataSources);
dataSourcesRouter.get(`/${Collection.OBJECT_DATA_SOURCES}`, getObjectDataSources);
dataSourcesRouter.post(
  `/${Collection.RELATIONAL_DATA_SOURCES}`,
  validateRelationalDataSourceBody,
  postRelationalDataSource,
);
dataSourcesRouter.post(`/${Collection.OBJECT_DATA_SOURCES}`, validateObjectDataSourceBody, postObjectDataSource);
dataSourcesRouter.put(`/${Collection.RELATIONAL_DATA_SOURCES}/:id`, selectRelationalDataSource);
dataSourcesRouter.put(`/${Collection.OBJECT_DATA_SOURCES}/:id`, selectObjectDataSource);
dataSourcesRouter.delete(`/${Collection.RELATIONAL_DATA_SOURCES}/:id`, deleteRelationalDataSource);
dataSourcesRouter.delete(`/${Collection.OBJECT_DATA_SOURCES}/:id`, deleteObjectDataSource);

adminRouter.use(dataSourcesRouter);

export default adminRouter;
