import { useDisclosure } from '@chakra-ui/react';
import React, { ReactElement, useEffect } from 'react';
import OnboardingModal from 'src/App/managers/components/OnboardingModal';
import AdminOnboardingConfig from 'src/App/managers/components/OnboardingModal/configs/AdminOnboardingConfig';
import ContributorOnboardingConfig from 'src/App/managers/components/OnboardingModal/configs/ContributorOnboardingConfig';
import ManagerOnboardingConfig from 'src/App/managers/components/OnboardingModal/configs/ManagerOnboardingConfig';
import UserRoles from 'src/backend/shared/constants/UserRoles';
import useUserProjectPermission from 'src/hooks/useUserProjectPermission';
import LocalStorageKeys from 'src/shared/constants/LocalStorageKeys';

const OnboardingConfigMap = {
  [UserRoles.ADMIN]: AdminOnboardingConfig,
  [UserRoles.MERGER]: ManagerOnboardingConfig,
  [UserRoles.CROWDSOURCER]: ContributorOnboardingConfig,
};

const OnboardingManager = ({ children }: React.PropsWithChildren): ReactElement => {
  const userProjectPermission = useUserProjectPermission();
  const { isOpen, onOpen, onClose } = useDisclosure();

  const handleOnClose = () => {
    const onboardingStatus = JSON.parse(window.localStorage.getItem(LocalStorageKeys.ONBOARDING) || '{}');

    onboardingStatus[userProjectPermission.role] = true;
    const updatedOnboardingStatus = JSON.stringify(onboardingStatus);
    window.localStorage.setItem(LocalStorageKeys.ONBOARDING, updatedOnboardingStatus);
    onClose();
  };

  useEffect(() => {
    const onboardingStatus = JSON.parse(window.localStorage.getItem(LocalStorageKeys.ONBOARDING) || '{}');
    if (!onboardingStatus[userProjectPermission.role]) {
      onOpen();
    }
  }, [userProjectPermission]);

  return (
    <>
      {OnboardingConfigMap[userProjectPermission.role] ? (
        <OnboardingModal
          isOpen={isOpen}
          onClose={handleOnClose}
          onboardingConfig={OnboardingConfigMap[userProjectPermission.role]}
        />
      ) : null}
      {children}
    </>
  );
};

export default OnboardingManager;
