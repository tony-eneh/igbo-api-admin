import { PrismaClient } from '@prisma/client';
import { NextFunction, Response } from 'express';
// import { getObjectDataSourceByProjectId } from 'src/backend/controllers/objectDataSources';
// import { getRelationalDataSourceByProjectId } from 'src/backend/controllers/relationalDataSources';
import { EditorRequest } from 'src/backend/controllers/utils/interfaces';

export default async (req: EditorRequest, res: Response, next: NextFunction): Promise<void> => {
  // const { mongooseConnection, project } = req;
  // const projectId = project.id.toString();

  try {
    // if (project.isSelfHosted) {
    // if (false) {
    //   const relationalDataSource = await getRelationalDataSourceByProjectId({
    //     mongooseConnection,
    //     projectId,
    //   });
    //   const objectDataSource = await getObjectDataSourceByProjectId({
    //     mongooseConnection,
    //     projectId,
    //   });

    //   if (relationalDataSource) {
    //     const prisma = new PrismaClient({
    //       datasources: { db: { url: relationalDataSource.uri } },
    //     });
    //     req.prismaClient = prisma;
    //   }

    //   if (objectDataSource) {
    //     req.objectDataSource = objectDataSource;
    //   }
    // }
    const prisma = new PrismaClient({
      // datasources: {
      //   db: {
      //     url: <INSERT URL HERE> OR USE .ENV
      //   },
      // },
    });
    req.prismaClient = prisma;
  } catch (err) {
    throw new Error('Unable to inject Prisma client and object data source.');
  }
  return next();
};
