import { Control, UseFieldArrayRemove, UseFormGetValues, UseFormSetValue } from 'react-hook-form';
import { Example } from 'src/backend/controllers/utils/interfaces';

interface ExamplesFormInterface {
  example: Example;
  index: number;
  remove: UseFieldArrayRemove;
  control: Control;
  setValue: UseFormSetValue<any>;
  getValues: UseFormGetValues<any>;
}

export default ExamplesFormInterface;
