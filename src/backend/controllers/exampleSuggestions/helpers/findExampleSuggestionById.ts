import { PrismaClient } from '@prisma/client';

export const prismaFindExampleSuggestionById = async (prismaClient: PrismaClient, id: string, projectId: string) =>
  prismaClient.examplesuggestions.findFirst({
    where: {
      id,
      projectId,
    },
  });
