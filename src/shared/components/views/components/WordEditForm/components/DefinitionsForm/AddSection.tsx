import { Box, Button } from '@chakra-ui/react';
import React, { ReactElement } from 'react';
import { LuPlus } from 'react-icons/lu';

const AddSection = ({ label, onClick }: { label: string; onClick: () => void }): ReactElement => (
  <Box className="flex justify-center items-center bg-gray-200 py-6 px-4rounded mb-4 rounded-lg">
    <Button variant="primary" aria-label="Add Definition" onClick={onClick} leftIcon={<LuPlus />}>
      {label}
    </Button>
  </Box>
);

export default AddSection;
