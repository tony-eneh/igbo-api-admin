import { Box, Heading, Skeleton, useToast } from '@chakra-ui/react';
import { BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Title, Tooltip } from 'chart.js';
import React, { ReactElement, useEffect, useState } from 'react';
import { UserProfile } from 'src/backend/controllers/utils/interfaces';
import ProjectType from 'src/backend/shared/constants/ProjectType';
import { editorRoles } from 'src/backend/shared/constants/RolePermissions';
import UserRoles from 'src/backend/shared/constants/UserRoles';
import { FetchedStats } from 'src/Core/Dashboard/components/UserStat/UserStatInterfaces';
import useProject from 'src/hooks/useProject';
import UserCard from 'src/shared/components/UserCard';
import {
  getUserExampleSuggestionRecordings,
  getUserExampleSuggestionTranslations,
  getUserMergedExampleSuggestions,
} from 'src/shared/UserAPI';
import IgboSoundboxStats from '../IgboSoundboxStats';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const UserStat = ({ user }: { user: UserProfile }): ReactElement => {
  const [stats, setStats] = useState<FetchedStats>({});
  const [isLoading, setIsLoading] = useState(true);
  const project = useProject();
  const toast = useToast();

  useEffect(() => {
    (async () => {
      try {
        const { uid } = user;
        const fetchedStats: FetchedStats = {};

        await Promise.all(
          project.types.map(async (type) => {
            switch (type) {
              case ProjectType.TEXT_AUDIO_ANNOTATION:
                fetchedStats.recordings = {
                  stats: await getUserExampleSuggestionRecordings(uid),
                };
                if (editorRoles.includes(user.role as UserRoles)) {
                  fetchedStats.merged_example_suggestions = {
                    stats: await getUserMergedExampleSuggestions(uid),
                  };
                }

                break;
              case ProjectType.TRANSLATION:
                fetchedStats.translations = {
                  stats: await getUserExampleSuggestionTranslations(uid),
                };
                if (editorRoles.includes(user.role as UserRoles)) {
                  fetchedStats.merged_example_suggestions = {
                    stats: await getUserMergedExampleSuggestions(uid),
                  };
                }

                break;
              default:
                break;
            }
          }),
        );

        setStats(fetchedStats);
        setIsLoading(false);
      } catch (err) {
        toast({
          title: 'An error occurred',
          description: 'Unable to load profile stats.',
          status: 'error',
          duration: 4000,
          isClosable: true,
        });
      }
    })();
  }, []);

  return (
    <Box m={4}>
      <Skeleton isLoaded={Boolean(user?.firebaseId || user?.uid)}>
        <UserCard user={user} />
      </Skeleton>
      <Box className="flex flex-col lg:flex-row space-x-0 lg:space-x-4 space-y-4 lg:space-y-0">
        <Box className="w-full">
          <Heading as="h2" mb={4}>
            Contributions
          </Heading>
          <Box className="flex flex-col lg:flex-row justify-between items-start space-y-3 lg:space-y-0">
            <Box className="space-y-3 w-full">
              <Skeleton isLoaded={!isLoading}>
                <IgboSoundboxStats stats={stats} />
              </Skeleton>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default UserStat;
