import { PrismaClient } from '@prisma/client';
import { Request } from 'express';
import { UserRecord } from 'firebase-functions/v1/auth';
import { Connection } from 'mongoose';
import { OutgoingBillingAccount } from 'src/backend/controllers/utils/interfaces/billingAccountInterfaces';
import { ProjectData } from 'src/backend/controllers/utils/interfaces/projectInterfaces';
import { Suggestion } from 'src/backend/controllers/utils/interfaces/suggestionInterfaces';
import { UserProjectPermission } from 'src/backend/controllers/utils/interfaces/userProjectPermissionInterfaces';
import { Word } from 'src/backend/controllers/utils/interfaces/wordInterfaces';
import LeaderboardTimeRange from 'src/backend/shared/constants/LeaderboardTimeRange';
import LeaderboardType from 'src/backend/shared/constants/LeaderboardType';
import UserRoles from 'src/backend/shared/constants/UserRoles';
import { ObjectDataSource } from './objectDataSourceInterfaces';

export interface HandleQueries {
  searchWord: string;
  regexKeyword: SearchRegExp;
  page: number;
  sort: { key: string; direction: string };
  skip: number;
  limit: number;
  filters: { [key: string]: string };
  user: EditorRequest['user'];
  strict: boolean;
  body: EditorRequest['body'];
  mongooseConnection: EditorRequest['mongooseConnection'];
  leaderboard?: LeaderboardType;
  timeRange?: LeaderboardTimeRange;
  uidQuery?: string;
  error?: any;
  response?: any;
  referralCode: string;
  params: Request['params'];
}

// @ts-expect-error EditorRequest
export interface EditorRequest extends Request {
  user: UserRecord & { role: UserRoles };
  query: {
    keyword?: string;
    page?: number | string;
    range?: string;
    sort?: string;
    filter?: string;
    strict?: string;
    uid?: string;
    leaderboard?: LeaderboardType;
    timeRange?: LeaderboardTimeRange;
    referralCode?: string;
    projectId?: string;
    permissionId?: string;
    invitingProjectId?: string;
    languages?: string;
  };
  suggestionDoc?: Suggestion;
  body: any;
  word?: Word;
  response?: any;
  error?: Error;
  mongooseConnection: Connection;
  project: ProjectData;
  userProjectPermission: UserProjectPermission;
  prismaClient: PrismaClient;
  objectDataSource: ObjectDataSource;
  billingAccount: OutgoingBillingAccount;
}

export interface SearchRegExp {
  wordReg: RegExp;
  definitionsReg: RegExp;
}
