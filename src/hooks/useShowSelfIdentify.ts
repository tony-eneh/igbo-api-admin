import useUserProjectPermission from 'src/hooks/useUserProjectPermission';
import GenderEnum from 'src/backend/shared/constants/GenderEnum';

const useShowSelfIdentify = (): boolean => {
  const userProjectPermission = useUserProjectPermission();

  return (
    !userProjectPermission.languages ||
    !userProjectPermission.languages.length ||
    userProjectPermission.gender === null ||
    userProjectPermission.gender === GenderEnum.UNSPECIFIED
  );
};

export default useShowSelfIdentify;
