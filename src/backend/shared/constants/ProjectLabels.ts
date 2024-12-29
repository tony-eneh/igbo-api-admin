/* eslint-disable max-len */
import ProjectType from 'src/backend/shared/constants/ProjectType';

const ProjectLabels = {
  [ProjectType.UNSPECIFIED]: {
    value: ProjectType.UNSPECIFIED,
    label: 'Unspecified',
    title: 'Unspecified',
    description: 'Unspecified',
    isNew: false,
    color: 'gray.50',
  },
  [ProjectType.AUDIO_TRANSCRIPTION]: {
    value: ProjectType.AUDIO_TRANSCRIPTION,
    label: 'Audio-to-Text Transcription',
    title: 'Transcribe Audio',
    description:
      'Build audio-first datasets by allowing your teammates to record audio and later transcribe to build audio-text pairing datasets.',
    isNew: true,
    color: 'blue.50',
  },
  [ProjectType.TEXT_AUDIO_ANNOTATION]: {
    value: ProjectType.TEXT_AUDIO_ANNOTATION,
    label: 'Text-to-Audio Recording',
    title: 'Record Audio',
    description:
      'Build text-first datasets by allowing your teammates to record audio for pre-existing text prompts to build audio-text pairing datasets.',
    isNew: false,
    color: 'green.50',
  },
  // [ProjectType.FREE_SPEECH]: {
  //   value: ProjectType.FREE_SPEECH,
  //   label: 'Freeform Audio Recording',
  // },
  [ProjectType.TRANSLATION]: {
    value: ProjectType.TRANSLATION,
    label: 'Text Translation',
    title: 'Translate Text',
    description:
      'Build machine translation datasets by allowing your teammates to translate source text into any other language they speak.',
    isNew: false,
    color: 'orange.50',
  },
  // [ProjectType.IMAGE_TRANSCRIPTION]: {
  //   value: ProjectType.IMAGE_TRANSCRIPTION,
  //   label: 'Image Transcription',
  // },
  // [ProjectType.CAPTION_GENERATION]: {
  //   value: ProjectType.CAPTION_GENERATION,
  //   label: 'Image Captioning',
  // },
  // [ProjectType.SENTIMENT_ANALYSIS]: {
  //   value: ProjectType.SENTIMENT_ANALYSIS,
  //   label: 'Sentiment Analysis',
  // },
  // [ProjectType.NAMED_ENTITY_RECOGNITION]: {
  //   value: ProjectType.NAMED_ENTITY_RECOGNITION,
  //   label: 'Named Entity Recognition',
  // },
  [ProjectType.LEXICAL]: {
    value: ProjectType.LEXICAL,
    label: 'Lexical Dictionary',
    title: 'Build Dictionaries',
    description: 'Build classic dictionary datasets with word-definition pairings.',
    isNew: false,
    color: 'pink.50',
  },
};

export default ProjectLabels;
