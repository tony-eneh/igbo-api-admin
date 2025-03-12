import { Box, Input as ChakraInput, InputProps } from '@chakra-ui/react';
import { debounce, noop, omit } from 'lodash';
import React, { ReactElement, useCallback, useEffect, useRef, useState } from 'react';
import { isMobile } from 'react-device-detect';
import useEventListener from 'src/hooks/useEventListener';
import SearchResults from 'src/shared/primitives/SearchResults';
import { getExamples, getExampleSuggestions, getNsibidiCharacters, getWords } from '../API';
import Collections from '../constants/Collection';
import DiacriticsBankPopup from './DiacriticsBankPopup';
import { handleIsEditing, handlePosition } from './utils/positions';

const Input = React.forwardRef(
  (
    {
      value,
      onChange,
      width,
      className,
      wrapperClassName,
      type,
      onSelect,
      searchApi,
      collection,
      hideDiacritics,
      flex,
      ...rest
    }: {
      value?: string;
      onChange: (value: any) => void;
      width?: string;
      className?: string;
      wrapperClassName?: string;
      placeholder?: string;
      type?: string;
      onBlur?: () => void;
      defaultValue?: string;
      onSelect?: (e: any) => void;
      searchApi?: boolean;
      collection?: Collections;
      isDisabled?: boolean;
      hideDiacritics?: boolean;
    } & InputProps,
    ref,
  ): ReactElement => {
    const [isVisible, _setIsVisible] = useState(false);
    const [positionRect, setPositionRect] = useState({});
    const [autoCompleteResults, setAutoCompleteResults] = useState([]);
    const [isSearchingAutoCompleteResults, setIsSearchingAutoCompleteResults] = useState(false);
    const [isAutoCompleteVisible, setIsAutoCompleteVisible] = useState(false);
    const accentedLetterPopupRef = useRef(null);
    const inputRef = useRef(ref);

    const setIsVisible = hideDiacritics ? noop : _setIsVisible;

    const eventListenerData = {
      anchorRef: inputRef,
      setPositionRect,
      isMobile,
      setIsVisible,
    };

    const handleSelectAutocomplete = (word) => {
      onSelect(word);
    };

    const debounceInput = useCallback(
      debounce(async (search) => {
        setIsSearchingAutoCompleteResults(true);
        const fetchMethod =
          collection === Collections.NSIBIDI_CHARACTERS
            ? getNsibidiCharacters
            : collection === Collections.EXAMPLES
            ? getExamples
            : collection === Collections.EXAMPLE_SUGGESTIONS
            ? getExampleSuggestions
            : getWords;
        if (!search) {
          setIsSearchingAutoCompleteResults(false);
          return;
        }
        try {
          const results = await fetchMethod(search);
          setAutoCompleteResults(results);
          setIsAutoCompleteVisible(!!results.length);
        } finally {
          setIsSearchingAutoCompleteResults(false);
        }
      }, 300),
      [],
    );

    const handleDismissAutocomplete = (e) => {
      if (
        !e.target.closest('[data-test="search-bar-form"]') &&
        !e.target.closest('[data-test="accented-letter-popup"]')
      ) {
        setAutoCompleteResults([]);
      }
    };

    useEventListener('click', (e) => handleIsEditing({ e, ...eventListenerData, accentedLetterPopupRef }));
    useEventListener('scroll', (e) => handlePosition({ e, ...eventListenerData }));
    useEventListener('resize', (e) => handlePosition({ e, ...eventListenerData }));
    useEventListener('click', handleDismissAutocomplete);

    useEffect(() => {
      if (isSearchingAutoCompleteResults) {
        setIsVisible(false);
      }
    }, [isSearchingAutoCompleteResults]);

    const handleTextInput = useCallback((e) => {
      onChange(e);
      if (searchApi) {
        debounceInput(e.target.value);
      }
    }, []);

    useEffect(() => {
      if (inputRef.current) {
        inputRef.current.addEventListener('insertDiacritic', handleTextInput);
      }
    }, []);

    return (
      <Box className={wrapperClassName || 'relative w-full'} flex={flex}>
        <ChakraInput
          ref={inputRef}
          value={value}
          className={`${className} ${width}`}
          onChange={(e) => {
            onChange(e);
            if (searchApi) {
              debounceInput(e.target.value);
            }
          }}
          {...omit(rest, ['enableSearch', 'nsibidiFormName'])}
        />
        {searchApi && (isAutoCompleteVisible || isSearchingAutoCompleteResults) ? (
          <SearchResults
            inputRef={inputRef}
            isSearchingAutoCompleteResults={isSearchingAutoCompleteResults}
            autoCompleteResults={autoCompleteResults}
            onClick={handleSelectAutocomplete}
            collection={collection}
          />
        ) : null}
        <DiacriticsBankPopup
          ref={accentedLetterPopupRef}
          inputRef={inputRef}
          positionRect={positionRect}
          isVisible={type !== 'file' && !isSearchingAutoCompleteResults && isVisible}
        />
      </Box>
    );
  },
);

Input.defaultProps = {
  width: '100%',
  onSelect: () => {},
  searchApi: false,
  type: null,
};

export default Input;
