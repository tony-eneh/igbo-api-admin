import { Control, FieldErrors, FieldValues, UseFormGetValues, UseFormSetValue } from 'react-hook-form';

interface ExamplesFormInterface {
  control: Control;
  getValues: UseFormGetValues<any>;
  setValue: UseFormSetValue<any>;
  errors: FieldErrors<FieldValues>;
}

export default ExamplesFormInterface;
