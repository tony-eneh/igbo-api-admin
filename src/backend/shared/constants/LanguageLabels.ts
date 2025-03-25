import LanguageEnum from 'src/backend/shared/constants/LanguageEnum';

const LanguageLabels: {
  [key in LanguageEnum]: {
    value: LanguageEnum;
    label: string;
  };
} = {
  [LanguageEnum.UNSPECIFIED]: {
    value: LanguageEnum.UNSPECIFIED,
    label: 'Unspecified',
  },
  [LanguageEnum.ENGLISH]: {
    value: LanguageEnum.ENGLISH,
    label: 'English',
  },
  [LanguageEnum.EZAA]: {
    value: LanguageEnum.EZAA,
    label: 'Ezaa',
  },
  [LanguageEnum.LIBERIA_KPELLE]: {
    value: LanguageEnum.LIBERIA_KPELLE,
    label: 'Liberia Kpelle',
  },
  [LanguageEnum.FRENCH]: {
    value: LanguageEnum.FRENCH,
    label: 'French',
  },
  [LanguageEnum.HAUSA]: {
    value: LanguageEnum.HAUSA,
    label: 'Hausa',
  },
  [LanguageEnum.IBIBIO]: {
    value: LanguageEnum.IBIBIO,
    label: 'Ibibio',
  },
  [LanguageEnum.IDOMA]: {
    value: LanguageEnum.IDOMA,
    label: 'Idoma',
  },
  [LanguageEnum.IGBO]: {
    value: LanguageEnum.IGBO,
    label: 'Igbo',
  },
  [LanguageEnum.IGEDE]: {
    value: LanguageEnum.IGEDE,
    label: 'Igede',
  },
  [LanguageEnum.SWAHILI]: {
    value: LanguageEnum.SWAHILI,
    label: 'Swahili',
  },
  [LanguageEnum.YORUBA]: {
    value: LanguageEnum.YORUBA,
    label: 'Yoruba',
  },
  [LanguageEnum.ZULU]: {
    value: LanguageEnum.ZULU,
    label: 'Zulu',
  },
};

export default LanguageLabels;
