import express from 'express';
import { createReferral } from 'src/backend/controllers/crowdsourcer';
import {
  getUserExampleSuggestionRecordings,
  getUserExampleSuggestionTranslations,
  getUserMergedExampleSuggestions,
  getUserReviews,
} from 'src/backend/controllers/exampleSuggestions';
import { getLeaderboard } from 'src/backend/controllers/leaderboard';
import { postReport } from 'src/backend/controllers/reports';
import { getUserStats } from 'src/backend/controllers/stats';
import { getUserProfile } from 'src/backend/controllers/users';
import authorization from 'src/backend/middleware/authorization';
import cacheControl from 'src/backend/middleware/cacheControl';
import resourcePermission from 'src/backend/middleware/resourcePermission';
import soundboxRouter from 'src/backend/routers/crowdsourcerRouter/soundboxRouter';
import { crowdsourcerRoles } from 'src/backend/shared/constants/RolePermissions';
import Collection from 'src/shared/constants/Collection';

const crowdsourcerRouter = express.Router();
crowdsourcerRouter.use(authorization(crowdsourcerRoles));
crowdsourcerRouter.use(soundboxRouter);

// User Stats
// TODO: use the new resourcePermission middleware to only grant
// access to stats to the user who owns the stats or the admin
crowdsourcerRouter.get(`/${Collection.STATS}/user`, cacheControl, getUserStats);
crowdsourcerRouter.get(`/${Collection.STATS}/users/:uid`, cacheControl, getUserStats);
crowdsourcerRouter.get(
  `/${Collection.STATS}/users/:uid/${Collection.EXAMPLE_SUGGESTIONS}/recorded`,
  resourcePermission,
  getUserExampleSuggestionRecordings,
);
crowdsourcerRouter.get(
  `/${Collection.STATS}/users/:uid/${Collection.EXAMPLE_SUGGESTIONS}/translated`,
  resourcePermission,
  getUserExampleSuggestionTranslations,
);
crowdsourcerRouter.get(
  `/${Collection.STATS}/users/:uid/${Collection.EXAMPLE_SUGGESTIONS}/merged`,
  resourcePermission,
  getUserMergedExampleSuggestions,
);
crowdsourcerRouter.get(`/${Collection.STATS}/users/:uid/reviews`, resourcePermission, getUserReviews);

// Leaderboard
crowdsourcerRouter.get('/leaderboard', getLeaderboard);

// Crowdsourcer
crowdsourcerRouter.post(`/${Collection.USERS}/referral`, createReferral);
crowdsourcerRouter.get(`/${Collection.USERS}/:uid`, getUserProfile);

// Reporting
crowdsourcerRouter.post(`/${Collection.REPORTS}`, postReport);

export default crowdsourcerRouter;
