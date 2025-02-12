import React from 'react';
import Collection from 'src/shared/constants/Collection';

export const DEFAULT_VIEWABLE_SECTION = {
  _id: '',
  id: '',
  title: '',
  description: '',
  collectionType: Collection.UNSPECIFIED,
  collectionId: '',
  creatorId: '',
  projectId: '',
};

export const ViewableSectionContext = React.createContext({
  viewableSections: [DEFAULT_VIEWABLE_SECTION],
  triggerRefetch: () => null,
});
