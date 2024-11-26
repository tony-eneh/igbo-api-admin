import { Hide } from '@chakra-ui/react';
import queryString from 'query-string';
import React, { ReactElement, useEffect, useState } from 'react';
import ProjectType from 'src/backend/shared/constants/ProjectType';
import RecordFreeAudio from 'src/Core/Collections/IgboSoundbox/views/audioToText/RecordFreeAudio';
import TranscribeAudio from 'src/Core/Collections/IgboSoundbox/views/audioToText/TranscribeAudio';
import VerifyTranscribedAudio from 'src/Core/Collections/IgboSoundbox/views/audioToText/VerifyTranscribedAudio';
import useBeforeWindowUnload from 'src/hooks/useBeforeWindowUnload';
import useProject from 'src/hooks/useProject';
import IgboSoundboxViews from 'src/shared/constants/IgboSoundboxViews';
import IgboSoundboxNavbar from './components/Navbar';
import RecordSentenceAudio from './views/textToAudio/RecordSentenceAudio';
import VerifySentenceAudio from './views/textToAudio/VerifySentenceAudio';
import TranslateSentences from './views/translation/TranslateSentences';
import VerifyTranslateSentences from './views/translation/VerifyTranslateSentences';

const redirectHome = () => {
  window.location.href = '#/';
};

const IgboSoundboxRoute = ({
  view,
  currentView,
  projectTypes,
  projectType,
  children,
}: {
  view: IgboSoundboxViews;
  currentView: IgboSoundboxViews;
  projectTypes: ProjectType[];
  projectType: ProjectType;
  children: React.ReactElement;
}): ReactElement => {
  if (view !== currentView) {
    return null;
  }

  if (!projectTypes.includes(projectType)) {
    redirectHome();
    return <></>;
  }

  return React.cloneElement(children, {});
};

const routes = [
  // Text-to-Audio
  {
    Component: RecordSentenceAudio,
    view: IgboSoundboxViews.RECORD,
    projectType: ProjectType.TEXT_AUDIO_ANNOTATION,
  },
  {
    Component: VerifySentenceAudio,
    view: IgboSoundboxViews.VERIFY,
    projectType: ProjectType.TEXT_AUDIO_ANNOTATION,
  },
  // Translation
  {
    Component: TranslateSentences,
    view: IgboSoundboxViews.TRANSLATE,
    projectType: ProjectType.TRANSLATION,
  },
  {
    Component: VerifyTranslateSentences,
    view: IgboSoundboxViews.TRANSLATE_VERIFY,
    projectType: ProjectType.TRANSLATION,
  },
  // Audio-to-Text
  {
    Component: RecordFreeAudio,
    view: IgboSoundboxViews.TRANSCRIBE_AUDIO,
    projectType: ProjectType.AUDIO_TRANSCRIPTION,
  },
  {
    Component: TranscribeAudio,
    view: IgboSoundboxViews.TRANSCRIBE_TEXT,
    projectType: ProjectType.AUDIO_TRANSCRIPTION,
  },
  {
    Component: VerifyTranscribedAudio,
    view: IgboSoundboxViews.TRANSCRIBE_VERIFY,
    projectType: ProjectType.AUDIO_TRANSCRIPTION,
  },
];

const IgboSoundboxRouteManager = ({
  currentView,
  projectTypes,
  children,
}: {
  currentView: IgboSoundboxViews;
  projectTypes: ProjectType[];
  children: React.ReactElement[];
}) => React.Children.map(children, (child) => React.cloneElement(child, { currentView, projectTypes }));

const IgboSoundbox = (): ReactElement => {
  const [currentView, setCurrentView] = useState<IgboSoundboxViews>();
  const [isDirty, setIsDirty] = useState(false);
  const project = useProject();

  useEffect(() => {
    setIsDirty(false);

    if (currentView === IgboSoundboxViews.HOME) {
      redirectHome();
    }
  }, [currentView]);

  useEffect(() => {
    const queries = window.location.href.split('?')[1];
    const { soundboxView } = queryString.parse(queries) || {};
    if (typeof soundboxView === 'string') {
      setCurrentView(soundboxView as IgboSoundboxViews);
    }
  }, []);

  useBeforeWindowUnload();

  return (
    <>
      <Hide below="md">
        <IgboSoundboxNavbar currentView={currentView} setCurrentView={setCurrentView} isDirty={isDirty} />
      </Hide>
      <IgboSoundboxRouteManager currentView={currentView} projectTypes={project.types}>
        {routes.map(({ Component, view, projectType }) => (
          <IgboSoundboxRoute key={view} view={view} projectType={projectType}>
            <Component setIsDirty={setIsDirty} />
          </IgboSoundboxRoute>
        ))}
      </IgboSoundboxRouteManager>
    </>
  );
};

export default IgboSoundbox;
