import { Box } from '@chakra-ui/react';
import { get } from 'lodash';
import React, { ReactElement } from 'react';
import { Controller } from 'react-hook-form';
import Select from 'react-select';
import WordTags from 'src/backend/shared/constants/WordTags';
import FormHeader from '../FormHeader';
import TagsInterface from './TagsFormInterface';

const TagsForm = ({ errors, control, getValues }: TagsInterface): ReactElement => {
  const tags = get(getValues(), 'tags');

  return (
    <Box className="flex flex-col w-full">
      <Box className="flex flex-col my-2 space-y-2 justify-between items-between">
        <FormHeader title="Tags" tooltip="Select tags that are associated with the document." />
        <Box className="w-full" data-test="tags-input-container">
          <Controller
            render={({ field: props }) => <Select options={Object.values(WordTags)} value={tags} isMulti {...props} />}
            name="tags"
            control={control}
          />
        </Box>
      </Box>
      {errors.tags ? <p className="error relative">{errors.tags[0]?.message || errors.tags.message}</p> : null}
    </Box>
  );
};

export default TagsForm;
