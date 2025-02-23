import React from 'react';
import { ViewableSectionContext } from 'src/App/contexts/ViewableSectionContext';
import { ViewableSectionData } from 'src/backend/controllers/utils/interfaces';

const useViewableSections = (): { viewableSections: ViewableSectionData[]; triggerRefetch: () => void } =>
  React.useContext<{ viewableSections: ViewableSectionData[]; triggerRefetch: () => void }>(ViewableSectionContext);

export default useViewableSections;
