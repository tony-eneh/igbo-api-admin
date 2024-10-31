import { Button, Hide, HStack, Image, Link } from '@chakra-ui/react';
import React, { ReactElement } from 'react';
import { REQUEST_DEMO_URL, SABBI_HOME } from 'src/Core/constants';
import getAWSAsset from 'src/utils/getAWSAsset';

const SabbiImage = getAWSAsset('/images/igboAPIEditorPlatform/sabbi.svg');

const NavBar = ({ hideButtons }: { hideButtons?: boolean }): ReactElement => {
  const handleLogin = () => {
    window.location.href = '#/login';
  };

  return (
    <HStack
      p={4}
      borderBottomWidth={hideButtons ? '0px' : '1px'}
      borderBottomColor="gray.300"
      width="100vw"
      backgroundColor="white"
      position="fixed"
      justifyContent="center"
      top={0}
      zIndex={1}
    >
      <HStack className="w-10/12" justifyContent="space-between">
        <Link href={SABBI_HOME}>
          <Image src={SabbiImage} alt="logo" width="125px" height="40px" />
        </Link>
        {hideButtons ? null : (
          <HStack gap={4}>
            <Button variant="ghost" onClick={handleLogin}>
              Log in
            </Button>
            <Hide below="md">
              <Button
                variant="primary"
                onClick={() => {
                  window.location.href = REQUEST_DEMO_URL;
                }}
              >
                Request demo
              </Button>
            </Hide>
          </HStack>
        )}
      </HStack>
    </HStack>
  );
};

export default NavBar;
