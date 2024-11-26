import { assign } from 'lodash';
import GenderEnum from 'src/backend/shared/constants/GenderEnum';
import LanguageEnum from 'src/backend/shared/constants/LanguageEnum';

export const transformGender = <T extends { gender: { value: GenderEnum } }>(data: T): T & { gender: GenderEnum } =>
  assign(data, { gender: data.gender?.value || GenderEnum.UNSPECIFIED });

export const transformLanguage = (language: { value: LanguageEnum }): LanguageEnum =>
  language.value || LanguageEnum.UNSPECIFIED;

export const transformLanguages = <T extends { languages: { value: LanguageEnum }[] }>(
  data: T,
): T & { languages: LanguageEnum[] } => assign(data, { languages: (data?.languages || []).map(transformLanguage) });
