import React from 'react';
import EntityStatus from 'src/backend/shared/constants/EntityStatus';
import LicenseType from 'src/backend/shared/constants/LicenseType';
import VisibilityType from 'src/backend/shared/constants/VisibilityType';

export const DEFAULT_PROJECT = {
  id: '',
  title: '',
  description: '',
  status: EntityStatus.UNSPECIFIED,
  visibility: VisibilityType.UNSPECIFIED,
  license: LicenseType.UNSPECIFIED,
  languages: [],
  types: [],
  triggerRefetch: (): null => null,
  projects: [],
};

export const ProjectContext = React.createContext(DEFAULT_PROJECT);
