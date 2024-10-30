import { Document } from 'mongoose';

export interface ReportData {
  reason: string;
  reporter: string;
  url: string;
  projectId: string;
}

export interface Report extends Document<ReportData, any, ReportData> {}
