import { PrismaClient } from '@prisma/client';
import ReviewActions from 'src/backend/shared/constants/ReviewActions';

export enum ResourceType {
  TRANSLATION = 'translation',
  SOURCE_TEXT = 'source',
  AUDIO_PRONUNCIATION = 'audio',
}

const handleReviewingResources = ({
  uid,
  resource,
  review,
  documentId,
}: {
  uid: string;
  resource: { approvals: string[]; denials: string[] };
  review: ReviewActions;
  documentId: string;
}): void => {
  // Handle approving the Example Suggestion audio pronunciations
  if (review === ReviewActions.APPROVE) {
    const approvals = new Set(resource.approvals || []);
    approvals.add(uid);
    resource.approvals = Array.from(approvals);
    resource.denials = (resource.denials || []).filter((denial) => denial !== uid);
  }
  // Handle denying the Example Suggestion audio pronunciations
  if (review === ReviewActions.DENY) {
    const denials = new Set(resource.denials || []);
    denials.add(uid);
    resource.denials = Array.from(denials);
    resource.approvals = (resource.approvals || []).filter((approval) => approval !== uid);
  }
  if (review === ReviewActions.SKIP) {
    console.log(`The user ${uid} skipped reviewing suggestion ${documentId}`);
  }
};

export const prismaHandleReviewingResources = async (
  prismaClient: PrismaClient,
  uid: string,
  resource: { approvals: string[]; denials: string[]; pronunciations?: { approvals: string[]; denials: string[] } },
  review: ReviewActions,
  documentId: string,
  projectId: string,
  resourceType: ResourceType,
  resourceIdx?: number,
) => {
  let updatedResource = resource;
  if (resourceType === ResourceType.AUDIO_PRONUNCIATION) {
    updatedResource = resource.pronunciations[resourceIdx];
  } else if (resourceType === ResourceType.TRANSLATION) {
    updatedResource = resource[resourceIdx];
  }
  if (review === ReviewActions.APPROVE) {
    const approvals = new Set(updatedResource.approvals || []);
    approvals.add(uid);
    updatedResource.approvals = Array.from(approvals);
    updatedResource.denials = (updatedResource.denials || []).filter((denial) => denial !== uid);
  }
  // Handle denying the Example Suggestion audio pronunciations
  if (review === ReviewActions.DENY) {
    const denials = new Set(updatedResource.denials || []);
    denials.add(uid);
    updatedResource.denials = Array.from(denials);
    updatedResource.approvals = (updatedResource.approvals || []).filter((approval) => approval !== uid);
  }
  if (review === ReviewActions.SKIP) {
    console.log(`The user ${uid} skipped reviewing suggestion ${documentId}`);
  }
  let dataUpdate = {};
  switch (resourceType) {
    case ResourceType.SOURCE_TEXT:
      dataUpdate = {
        source: updatedResource,
      };
      break;
    case ResourceType.TRANSLATION:
      resource[resourceIdx] = updatedResource;
      dataUpdate = {
        translations: resource,
      };
      break;
    case ResourceType.AUDIO_PRONUNCIATION:
      resource.pronunciations[resourceIdx] = updatedResource;
      dataUpdate = {
        source: {
          pronunciations: resource.pronunciations,
          ...resource,
        },
      };
      break;
    default:
      throw new Error(`Resource type ${resourceType} is not supported`);
  }

  await prismaClient.examplesuggestions.update({
    where: {
      projectId,
      id: documentId,
    },
    data: dataUpdate,
  });
};

export default handleReviewingResources;
