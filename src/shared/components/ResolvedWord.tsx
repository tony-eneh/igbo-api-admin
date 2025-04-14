import { Box, Spinner, Text, Tooltip } from '@chakra-ui/react';
import React, { ReactElement, useEffect, useState } from 'react';
import { LuFileWarning } from 'react-icons/lu';
import { getWord, getWordSuggestion } from '../API';
import Collections from '../constants/Collection';

const ResolvedWord = ({ wordId, isSuggestion }: { wordId: string; isSuggestion?: boolean }): ReactElement => {
  const [resolvedWord, setResolvedWord] = useState(null);
  const [isLinked, setIsLinked] = useState(true);

  useEffect(() => {
    (async () => {
      let word = { word: wordId };

      if (isSuggestion) {
        word = await getWordSuggestion(wordId, { dialects: true })
          .catch(() => getWord(wordId, { dialects: true }))
          .catch(() => {
            setIsLinked(false);
            return { word: wordId };
          });
      } else {
        word = await getWord(wordId, { dialects: true }).catch(() => {
          setIsLinked(false);
          return { word: wordId };
        });
      }
      setResolvedWord(word);
    })();
  }, []);

  return resolvedWord ? (
    isLinked ? (
      <a className="text-blue-400 underline" href={`#/${Collections.WORDS}/${wordId}/show`}>
        {resolvedWord.word}
      </a>
    ) : (
      <Tooltip
        label={`This word metadata is not linked. To properly link this 
        metadata to the word, edit this word and link this metadata.`}
        backgroundColor="orange.300"
        color="black"
      >
        <Box display="flex" alignItems="center" fontFamily="monospace" className="space-x-2">
          <Text color="orange.600" fontWeight="bold" cursor="default">
            {resolvedWord.word}
          </Text>
          <LuFileWarning color="orange.600" boxSize={3} className="ml-2" />
        </Box>
      </Tooltip>
    )
  ) : (
    <Spinner />
  );
};

export default ResolvedWord;
