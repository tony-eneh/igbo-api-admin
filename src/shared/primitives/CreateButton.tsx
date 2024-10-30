import { Button } from '@chakra-ui/react';
import React, { ReactElement } from 'react';
import { LuPlus } from 'react-icons/lu';

const CreateButton = ({ basePath }: { basePath: string }): ReactElement => (
  <Button
    leftIcon={<LuPlus />}
    onClick={() => {
      window.location.hash = `#${basePath}/create`;
    }}
    aria-label="Create"
    variant="primary"
  >
    Create
  </Button>
);

export default CreateButton;
