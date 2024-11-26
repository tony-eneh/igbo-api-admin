import { compact } from 'lodash';
import React from 'react';
import { LuBookOpenCheck, LuCheckCircle2, LuMessageCircle, LuMic, LuPencilLine } from 'react-icons/lu';
import { RiTranslate } from 'react-icons/ri';
import ProjectLabels from 'src/backend/shared/constants/ProjectLabels';
import ProjectType from 'src/backend/shared/constants/ProjectType';
import {
  DataEntryFlowGroup,
  DataEntryFlowOption,
  DataEntryFlowOptionGroup,
} from 'src/Core/Dashboard/components/utils/DataEntryFlowOptionInterface';
import Collection from 'src/shared/constants/Collection';
import IgboSoundboxViews from 'src/shared/constants/IgboSoundboxViews';

const ProjectTypeCardMap: { [key in ProjectType]: DataEntryFlowOption[] } = {
  [ProjectType.UNSPECIFIED]: [],
  [ProjectType.TEXT_AUDIO_ANNOTATION]: [
    {
      key: Collection.EXAMPLE_SUGGESTIONS,
      icon: (props) => <LuMic {...props} />,
      title: 'Record sentence audio',
      subtitle: 'Read and record audio for randomly provided sentences.',
      hash: '#/soundbox',
      state: IgboSoundboxViews.RECORD,
      buttonLabel: 'Record audio',
      group: DataEntryFlowGroup.EDIT_DATA,
    },
    {
      key: Collection.EXAMPLE_SUGGESTIONS,
      icon: (props) => <LuBookOpenCheck {...props} />,
      title: 'Verify sentence audio',
      subtitle: 'Listen to recordings from other contributors and verify the recordings are correct',
      hash: '#/soundbox',
      state: IgboSoundboxViews.VERIFY,
      buttonLabel: 'Verify audio',
      group: DataEntryFlowGroup.EDIT_DATA,
    },
  ],
  [ProjectType.TRANSLATION]: [
    {
      key: Collection.EXAMPLE_SUGGESTIONS,
      icon: (props) => <RiTranslate {...props} />,
      title: 'Translate sentences',
      subtitle: 'Translate sentences to languages you speak to improve translation technology',
      hash: '#/soundbox',
      state: IgboSoundboxViews.TRANSLATE,
      buttonLabel: 'Translate sentences',
      group: DataEntryFlowGroup.EDIT_DATA,
    },
    {
      key: Collection.EXAMPLE_SUGGESTIONS,
      icon: (props) => <LuCheckCircle2 {...props} />,
      title: 'Verify translations',
      subtitle: 'Approve or deny sentence translations for machine translation',
      hash: '#/soundbox',
      state: IgboSoundboxViews.TRANSLATE_VERIFY,
      buttonLabel: 'Verify translations',
      group: DataEntryFlowGroup.EDIT_DATA,
    },
  ],
  [ProjectType.AUDIO_TRANSCRIPTION]: [
    {
      key: Collection.EXAMPLE_SUGGESTIONS,
      icon: (props) => <LuMessageCircle {...props} />,
      title: 'Record speech audio',
      subtitle: 'Upload or record free speech',
      hash: '#/soundbox',
      state: IgboSoundboxViews.TRANSCRIBE_AUDIO,
      buttonLabel: 'Record audio',
      group: DataEntryFlowGroup.EDIT_DATA,
    },
    {
      key: Collection.EXAMPLE_SUGGESTIONS,
      icon: (props) => <LuPencilLine {...props} />,
      title: 'Transcribe audio',
      subtitle: 'Transcribe speech audio into text',
      hash: '#/soundbox',
      state: IgboSoundboxViews.TRANSCRIBE_TEXT,
      buttonLabel: 'Transcribe audio',
      group: DataEntryFlowGroup.EDIT_DATA,
    },
    {
      key: Collection.EXAMPLE_SUGGESTIONS,
      icon: (props) => <LuCheckCircle2 {...props} />,
      title: 'Verify transcriptions',
      subtitle: 'Approve or deny audio transcriptions',
      hash: '#/soundbox',
      state: IgboSoundboxViews.TRANSCRIBE_VERIFY,
      buttonLabel: 'Verify transcriptions',
      group: DataEntryFlowGroup.EDIT_DATA,
    },
  ],
  [ProjectType.LEXICAL]: [],
};

export const getCrowdsourcingOptions = ({
  types,
  showSelfIdentify,
}: {
  types: ProjectType[];
  showSelfIdentify: boolean;
}): DataEntryFlowOptionGroup[] => {
  if (!types.length || showSelfIdentify) return [];

  return types.reduce(
    (totalOptions, type) =>
      compact([
        ...totalOptions,
        ProjectTypeCardMap[type].length
          ? {
              title: ProjectLabels[type].title,
              description: ProjectLabels[type].description,
              options: ProjectTypeCardMap[type],
            }
          : null,
      ]),
    [] as DataEntryFlowOptionGroup[],
  );
};
