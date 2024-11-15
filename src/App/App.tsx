import { ChakraProvider } from '@chakra-ui/react';
import BitStream from 'lamejs/src/js/BitStream';
import Lame from 'lamejs/src/js/Lame';
import MPEGMode from 'lamejs/src/js/MPEGMode';
import React, { ReactElement } from 'react';
import 'react-calendar/dist/Calendar.css';
import 'react-date-picker/dist/DatePicker.css';
import '../styles.css';
import ChakraTheme from './ChakraTheme';
import IgboAPIAdmin from './IgboAPIAdmin';

window.MPEGMode = MPEGMode;
window.Lame = Lame;
window.BitStream = BitStream;

export default (props: any): ReactElement => (
  <ChakraProvider theme={ChakraTheme}>
    <IgboAPIAdmin {...props} />
  </ChakraProvider>
);
