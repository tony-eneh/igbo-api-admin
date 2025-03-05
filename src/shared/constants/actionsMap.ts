import { Record } from 'react-admin';
import LanguageEnum from 'src/backend/shared/constants/LanguageEnum';
import UserRoles from 'src/backend/shared/constants/UserRoles';
import { useCallable } from 'src/hooks/useCallable';
import {
  approveDocument,
  bulkDeleteDocuments,
  combineDocument,
  deleteDocument,
  denyDocument,
  mergeDocument,
} from 'src/shared/API';
import { bulkUploadExampleSuggestions } from 'src/shared/DataCollectionAPI';
import { bulkSentencesSchema } from 'src/shared/schemas/bulkSentencesSchema';
import { EmptyResponse } from 'src/shared/server-validation';
import { putUserRole, putUserViewableSections } from 'src/shared/UserAPI';
import ActionTypes from './ActionTypes';
import Collections from './Collection';

const prepareRecord = (record) => {
  const approvals = record?.approvals || [];
  const denials = record?.denials || [];
  return {
    ...record,
    approvals: approvals.some((approval) => typeof approval === 'string')
      ? approvals.map((approval) => (approval?.uid ? approval.uid : approval))
      : approvals,
    denials: denials.some((denial) => typeof denial === 'string')
      ? denials.map((denial) => (denial?.uid ? denial.uid : denial))
      : denials,
  };
};

const handleRequestDeleteDocument = useCallable<any, EmptyResponse>('requestDeleteDocument');
const handleDeleteConstructedTermPoll = useCallable<any, EmptyResponse>('deleteConstructedTermPoll');
const handleDeleteUser = useCallable<any, EmptyResponse>('deleteUser');
export const handleUpdateDocument = useCallable<
  {
    type: string;
    resource: Collections;
    record: Record;
  },
  EmptyResponse
>('updateDocument');
export const handleMigrateAudioPronunciations = useCallable<any, EmptyResponse>('migrateAudioPronunciations');

export default {
  [ActionTypes.EDIT]: (resource: string, id: string): string => `/${resource}/${id}/edit`,
  [ActionTypes.VIEW]: (resource: string, id: string): string => `/${resource}/${id}/show`,
  [ActionTypes.SUGGEST_EDIT]: (resource: string): string => `/${resource}/create`,
  [ActionTypes.APPROVE]: {
    type: 'Approve',
    title: 'Approve Document',
    content: 'Are you sure you want to approve this document?',
    executeAction: async ({ record, resource }: { record: Record; resource: Collections }): Promise<any> => {
      await approveDocument({ resource, record: prepareRecord(record) });
      return handleUpdateDocument({ type: ActionTypes.APPROVE, resource, record });
    },
    successMessage: 'Document has been approved 🙌🏾',
  },
  [ActionTypes.DENY]: {
    type: 'Deny',
    title: 'Deny Document',
    content: 'Are you sure you want to deny this document?',
    executeAction: async ({ record, resource }: { record: Record; resource: Collections }): Promise<any> => {
      await denyDocument({ resource, record: prepareRecord(record) });
      return handleUpdateDocument({ type: ActionTypes.DENY, resource, record });
    },
    successMessage: 'Document has been denied 🙅🏾‍♀️',
  },
  [ActionTypes.NOTIFY]: {
    type: 'Notify',
    title: 'Directly Notify Editors About Changes',
    content: 'Are you sure you want to notify editors?',
    executeAction: ({
      editorsNotes,
      record,
      resource,
    }: {
      editorsNotes: string;
      record: Record;
      resource: string;
    }): Promise<any> =>
      handleUpdateDocument({
        type: ActionTypes.NOTIFY,
        resource,
        record: prepareRecord({ ...record, editorsNotes }),
        includeEditors: true,
      }),
    successMessage: 'Notification has been sent 📬',
  },
  [ActionTypes.MERGE]: {
    type: 'Finalize',
    title: 'Finalize Document',
    content: 'Are you sure you want to finalize this document?',
    executeAction: async ({
      record,
      resource,
      collection,
    }: {
      record: Record | { id: string };
      resource: Collections;
      collection: Collections;
    }): Promise<any> => {
      const [, res] = await Promise.all([
        handleUpdateDocument({ type: ActionTypes.MERGE, resource, record }),
        mergeDocument({ resource: collection, record }),
      ]);
      return res;
    },
    successMessage: 'Document has been finalized 🎉',
    hasLink: true,
  },
  [ActionTypes.DELETE]: {
    type: 'Delete',
    title: 'Delete Document',
    content: `Are you sure you want to delete this document? 
    The original document creator will get a notification email.`,
    executeAction: ({ record, resource }: { record: Record | { id: string }; resource: Collections }): Promise<any> =>
      deleteDocument({ resource, record }),
    successMessage: 'Document has been deleted 🗑',
  },
  [ActionTypes.BULK_DELETE]: {
    type: 'Bulk Delete',
    title: 'Bulk Delete Documents',
    content: `Are you sure you want to delete these documents? 
    The original document creators will get a notification email.`,
    executeAction: ({ ids, resource }: { ids: string[]; resource: Collections }): Promise<any> =>
      bulkDeleteDocuments({ resource, ids }),
    successMessage: 'Documents have been deleted 🗑',
  },
  [ActionTypes.COMBINE]: {
    type: 'Combine',
    title: 'Combine Word into Another Word',
    content: `Are you sure you want to combine this word into another?
    The original document will be deleted.`,
    executeAction: ({
      primaryWordId,
      resource,
      record,
    }: {
      primaryWordId: string;
      resource: Collections;
      record: Record;
    }): Promise<any> => combineDocument({ primaryWordId, resource, record }),
    successMessage: 'Document has been combined into another ☄️',
    hasLink: true,
  },
  [ActionTypes.CONVERT]: {
    type: 'Convert',
    title: 'Change User Roles',
    content: "Are you sure you want to change this user's role?",
    executeAction: ({ record, value: role }: { record: Record; value: UserRoles }): Promise<any> => {
      // @ts-ignore
      if (!Object.values(UserRoles).includes(role)) {
        Promise.reject(new Error('Invalid user role'));
      }
      return putUserRole({ data: { role }, uid: record.uid });
    },
    successMessage: 'User role has been updated 👩🏾‍💻',
  },
  [ActionTypes.DOWNGRADE]: {
    type: 'Downgrade Document',
    title: 'Downgrade Document',
    content: `Are you sure you want to downgrade this document? 
    Downgrading a document will move it from Finalized data to Draft data. 
    This will not delete your document data.`,
    executeAction: ({ resource, record }: { resource: Collections; record: Record }): Promise<any> =>
      deleteDocument({ resource, record }),
    successMessage: 'Document has been downgraded.',
  },
  [ActionTypes.BULK_DOWNGRADE]: {
    type: 'Bulk Downgrade Documents',
    title: 'Bulk Downgrade Documents',
    content: `Are you sure you want to downgrade these documents? 
    Downgrading documents will move them from Finalized data to Draft data.
    This will not delete your document data.`,
    executeAction: ({ ids, resource }: { ids: string[]; resource: Collections }): Promise<any> =>
      bulkDeleteDocuments({ resource, ids }),
    successMessage: 'Documents have been downgraded.',
  },
  [ActionTypes.ASSIGNED_GROUPS]: {
    type: 'Assign groups',
    title: 'Edit Assigned Groups',
    content:
      "Are you sure you want to change this user's assigned groups? They will see different subsets of your data.",
    executeAction: ({ record, value: viewableSectionIds }: { record: Record; value: string[] }): Promise<any> =>
      putUserViewableSections({ uid: record.uid, viewableSectionIds }),
  },
  [ActionTypes.REQUEST_DELETE]: {
    type: 'Send Delete Request',
    title: 'Request to Delete Document',
    content: 'Please explain why this document should be deleted. This note will be sent project admins for review.',
    executeAction: ({ note, resource, record }: { note: string; resource: string; record: Record }): Promise<any> =>
      handleRequestDeleteDocument({ note, resource, record }),
    successMessage: 'Your deletion request has been sent to admins 📨',
  },
  [ActionTypes.DELETE_POLL]: {
    type: 'Delete Poll',
    title: 'Delete Poll',
    content:
      'Deleting a poll is an irreversible action that will delete the poll ' +
      'in the Sabbi along with associated tweets and Slack bot posts',
    executeAction: ({ record: { id } }: { record: Record }): Promise<any> =>
      handleDeleteConstructedTermPoll({ pollId: id }),
    successMessage: 'You have deleted the poll',
  },
  [ActionTypes.DELETE_USER]: {
    type: 'DeleteUser',
    title: 'Delete the User',
    content: 'Are you sure you want to delete this user?',
    executeAction: ({ record }: { record: Record; value: string }): Promise<any> => {
      handleDeleteUser(record);
      return Promise.resolve();
    },
    successMessage: 'User role has been deleted 🗑',
  },
  [ActionTypes.BULK_UPLOAD_EXAMPLES]: {
    type: 'BulkUploadExamples',
    title: 'Bulk Upload Example Sentences',
    content: 'Are you sure you want to upload multiple sentences at once? This will take a few minutes to complete.',
    executeAction: async ({
      data,
      onProgressSuccess,
      onProgressFailure,
    }: {
      data: {
        sentences: {
          source: { text: string; language: LanguageEnum; pronunciations?: { audio: string }[] };
          translations: { text: string; language: LanguageEnum; pronunciations?: { audio: string }[] }[];
        }[];
        viewableSectionIds: string[];
        isExample: boolean;
      };
      onProgressSuccess: (value: any) => any;
      onProgressFailure: (value: any) => any;
    }): Promise<any> => {
      const { sentences, viewableSectionIds, isExample } = data;

      if (
        !sentences.every(
          ({ source, translations }) =>
            Boolean(source.language) && translations.every(({ language }) => Boolean(language)),
        )
      ) {
        throw new Error('Language is required for each sentence');
      }

      bulkSentencesSchema.validate(sentences);
      await bulkUploadExampleSuggestions(
        { sentences, viewableSectionIds, isExample },
        onProgressSuccess,
        onProgressFailure,
      );
    },
  },
};
