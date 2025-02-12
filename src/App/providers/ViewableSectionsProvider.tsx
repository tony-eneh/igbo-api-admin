import { getAuth, onAuthStateChanged } from '@firebase/auth';
import React, { useEffect, useState } from 'react';
import { DEFAULT_VIEWABLE_SECTION, ViewableSectionContext } from 'src/App/contexts/ViewableSectionContext';
import { ViewableSectionData } from 'src/backend/controllers/utils/interfaces';
import { getViewableSections } from 'src/shared/ProjectAPI';

const auth = getAuth();

export const ViewableSectionProvider = ({ children }: React.PropsWithChildren): React.ReactElement => {
  const [viewableSections, setViewableSections] = useState<ViewableSectionData[] | null>(null);

  const refetch = async () => {
    // Get project's viewable sections
    const fetchedViewableSections = await getViewableSections();

    setViewableSections(fetchedViewableSections);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        await refetch();
      } else {
        window.location.hash = '#/login';
      }
    });

    return unsubscribe;
  }, []);

  return (
    <ViewableSectionContext.Provider
      value={{ viewableSections: viewableSections ?? [DEFAULT_VIEWABLE_SECTION], triggerRefetch: refetch }}
    >
      {children}
    </ViewableSectionContext.Provider>
  );
};
