import { compact } from 'lodash';
import React from 'react';
import { LuFocus, LuScrollText, LuTags } from 'react-icons/lu';
import FilterConfigType from 'src/backend/shared/constants/FilterConfigType';
import LanguageEnum from 'src/backend/shared/constants/LanguageEnum';
import LanguageLabels from 'src/backend/shared/constants/LanguageLabels';
import SuggestionSourceLabels from 'src/backend/shared/constants/SuggestionSourceLabels';
import { FilterConfig } from 'src/shared/components/FiltersModal/configs/filterConfigInterfaces';
import { getViewableSection, getViewableSectionsByTitle } from 'src/shared/ProjectAPI';
import { getUserProfile, getUsersByName } from 'src/shared/UserAPI';

const fetchUsers = async (displayName: string): Promise<{ value: string; label: string }[]> => {
  const users = await getUsersByName(displayName);
  return users
    .map(({ displayName, firebaseId }) => ({ value: firebaseId, label: displayName }))
    .filter(({ value, label }) => value && label);
};

const fetchViewableSections = async (viewableSectionTitle: string): Promise<{ value: string; label: string }[]> => {
  const viewableSections = await getViewableSectionsByTitle(viewableSectionTitle);
  return viewableSections
    .map(({ id, title }) => ({ value: id, label: title }))
    .filter(({ value, label }) => value && label);
};

const ExampleSuggestionFilterConfig = (isIgboAPIProject: boolean): FilterConfig[] =>
  compact([
    {
      title: 'Assigned groups',
      subtitle: 'Groups that are assigned to collection documents.',
      icon: <LuTags />,
      sections: [
        {
          title: 'Assigned groups',
          key: 'viewableSectionIds',
          type: FilterConfigType.ASYNC_MULTI_SELECT,
          fetch: fetchViewableSections,
          optionsFormatter: (rawValues) =>
            Promise.all(
              rawValues.map(async (value) => {
                if (value?.value) return value;

                const viewableSection = await getViewableSection(value);
                return { value: viewableSection.id.toString(), label: viewableSection.title };
              }),
            ),
          emptyMessage: 'No assigned group found',
        },
      ],
    },
    {
      title: 'Source',
      subtitle: 'Original source for sentence text',
      icon: <LuScrollText />,
      sections: [
        {
          title: 'Text',
          key: 'source.text',
          type: FilterConfigType.FREE_TEXT,
          placeholder: 'Source text',
        },
        {
          title: 'Languages',
          key: 'source.language',
          type: FilterConfigType.MULTI_SELECT,
          options: Object.values(LanguageLabels).filter(({ value }) => value !== LanguageEnum.UNSPECIFIED),
          optionsFormatter: (rawValues) =>
            rawValues
              .map((rawValue) => (rawValue?.value ? rawValue : LanguageLabels[rawValue]))
              .filter((option) => option),
        },
        {
          title: 'Speakers',
          key: 'source.pronunciations.speaker',
          type: FilterConfigType.ASYNC_MULTI_SELECT,
          fetch: fetchUsers,
          optionsFormatter: (rawValues) =>
            Promise.all(
              rawValues.map(async (value) => {
                if (value?.value) return value;

                const user = await getUserProfile(value);
                return { value: user.firebaseId, label: user.displayName };
              }),
            ),
        },
      ],
    },
    {
      title: 'Destination',
      subtitle: 'Translations for source sentence text',
      icon: <LuScrollText />,
      sections: [
        {
          title: 'Text',
          key: 'translations.text',
          type: FilterConfigType.FREE_TEXT,
          placeholder: 'Destination text',
        },
        {
          title: 'Languages',
          key: 'translations.language',
          type: FilterConfigType.MULTI_SELECT,
          options: Object.values(LanguageLabels).filter(({ value }) => value !== LanguageEnum.UNSPECIFIED),
          optionsFormatter: (rawValues) =>
            rawValues
              .map((rawValue) => (rawValue?.value ? rawValue : LanguageLabels[rawValue]))
              .filter((option) => option),
        },
        {
          title: 'Speakers',
          key: 'translations.pronunciations.speaker',
          type: FilterConfigType.ASYNC_MULTI_SELECT,
          fetch: fetchUsers,
          optionsFormatter: (rawValues) =>
            Promise.all(
              rawValues.map(async (value) => {
                if (value?.value) return value;

                const user = await getUserProfile(value);
                return { value: user.firebaseId, label: user.displayName };
              }),
            ),
        },
      ],
    },
    isIgboAPIProject
      ? {
          title: 'Origin',
          subtitle: 'Original location where sentence is from',
          icon: <LuFocus />,
          sections: [
            {
              title: 'Origin',
              key: 'origin',
              type: FilterConfigType.MULTI_SELECT,
              options: Object.values(SuggestionSourceLabels),
              optionsFormatter: (rawValues) =>
                rawValues
                  .map((rawValue) => (rawValue?.value ? rawValue : SuggestionSourceLabels[rawValue]))
                  .filter((option) => option),
            },
          ],
        }
      : null,
  ]);

export default ExampleSuggestionFilterConfig;
