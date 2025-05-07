import express from 'express';
import authentication from 'src/backend/middleware/authentication';
import injectBillingAccount from 'src/backend/middleware/injectBillingAccount';
import injectProject from 'src/backend/middleware/injectProject';
import injectSelfHostedDataSource from 'src/backend/middleware/injectSelfHostedDataSource';
import injectUserProjectPermission from 'src/backend/middleware/injectUserProjectPermission';
import adminRouter from 'src/backend/routers/adminRouter';
import apiRouter from 'src/backend/routers/apiRouter';
import billingAccountRouter from 'src/backend/routers/billingAccountRouter';
import crowdsourcerRouter from 'src/backend/routers/crowdsourcerRouter';
import editorRouter from 'src/backend/routers/editorRouter';
import invitesRouter from 'src/backend/routers/invitesRouter';
import mergerRouter from 'src/backend/routers/mergerRouter';
import platformAdminRouter from 'src/backend/routers/platformAdminRouter';
import projectsRouter from 'src/backend/routers/projectsRouter';
import transcriberRouter from 'src/backend/routers/transcriberRouter';

const platformRouters = express.Router();

// Before authentication middleware to openly accept invites
platformRouters.use(invitesRouter);
platformRouters.use(authentication);

// Before injecting project or user project permission to request projects first
platformRouters.use(projectsRouter);
platformRouters.use(billingAccountRouter);

platformRouters.use(injectProject, injectUserProjectPermission, injectSelfHostedDataSource, injectBillingAccount);
platformRouters.use(apiRouter);
platformRouters.use(crowdsourcerRouter);
platformRouters.use(transcriberRouter);
platformRouters.use(editorRouter);
platformRouters.use(mergerRouter);
platformRouters.use(adminRouter);
platformRouters.use(platformAdminRouter);

export default platformRouters;
