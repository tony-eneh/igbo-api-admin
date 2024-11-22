import {
  Code,
  Divider,
  HStack,
  Heading,
  ListItem,
  Show,
  UnorderedList,
  VStack,
  chakra,
  useBreakpointValue,
} from '@chakra-ui/react';
import ChakraUIRenderer from 'chakra-ui-markdown-renderer';
import { noop } from 'lodash';
import React, { ReactElement, useState } from 'react';
import { LuChevronDown, LuChevronUp } from 'react-icons/lu';
import Markdown from 'react-markdown';

const markdownTheme = {
  h2: (props) => {
    const { children } = props;
    return (
      <Heading as="h2" mb={2} fontSize="3xl">
        {children}
      </Heading>
    );
  },
  h3: (props) => {
    const { children } = props;
    return (
      <Heading as="h3" mb={2} fontSize="2xl">
        {children}
      </Heading>
    );
  },
  h4: (props) => {
    const { children } = props;
    return (
      <Heading as="h4" mb={2} fontSize="xl">
        {children}
      </Heading>
    );
  },
  ul: (props) => {
    const { children } = props;
    return <UnorderedList>{children}</UnorderedList>;
  },
  li: (props) => {
    const { children } = props;
    return <ListItem listStyleType="unset">{children}</ListItem>;
  },
  pre: ({ children }) => (
    <chakra.pre
      display="block"
      borderColor="blue.300"
      borderWidth="1px"
      borderRadius="md"
      mb={4}
      p={3}
      bg="blue.50"
      overflow="visible"
      width="full"
    >
      {children}
    </chakra.pre>
  ),
  code: (props) => {
    const { children } = props;
    const inline = !children.includes('\n');

    return (
      <Code
        display={inline ? 'inline' : 'block'}
        whiteSpace="pre"
        p={inline ? 1 : 2}
        rounded="md"
        bg="blue.50"
        color="blue.600"
        width={inline ? 'fit-content' : 'full'}
        overflow="scroll"
        children={children}
      />
    );
  },
};

const SideInstructions = ({ markdown }: { markdown: string }): ReactElement => {
  const [isExpanded, setIsExpanded] = useState(false);
  const toggle = useBreakpointValue({ base: () => setIsExpanded(!isExpanded), lg: noop });
  const Chevron = isExpanded ? LuChevronDown : LuChevronUp;
  const { innerHeight } = window;

  return (
    <VStack
      height="full"
      alignItems="start"
      width={{ base: 'full', xl: '6xl' }}
      boxShadow="lg"
      borderTopLeftRadius="md"
      borderBottomLeftRadius={{ base: '0px', lg: 'md' }}
      borderTopRightRadius={{ base: 'md', lg: '0px' }}
      borderWidth="2px"
      borderColor={{ base: 'gray.300', lg: 'white' }}
      p={6}
      gap={4}
      overflowY={{ base: isExpanded ? 'scroll' : 'hidden', lg: 'scroll' }}
      backgroundColor="white"
      position={{ base: 'absolute', md: 'relative' }}
      bottom={{ base: isExpanded ? '0px' : `calc(74px - ${innerHeight}px)`, md: 'auto' }}
      transition="all .2s ease"
    >
      <HStack justifyContent="space-between" width="full" onClick={toggle}>
        <Heading fontSize="2xl">Setup guide</Heading>
        <Show below="md">
          <Chevron size="18px" />
        </Show>
      </HStack>
      <Divider />
      <Markdown components={ChakraUIRenderer(markdownTheme)} skipHtml children={markdown} />
    </VStack>
  );
};

export default SideInstructions;
