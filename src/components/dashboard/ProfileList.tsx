import { useEffect, useState } from "react";
import { Profile } from "@/types";
import { getProfiles } from "@/services/firestore";
import { useAuth } from "@/services/auth";
import {
  Box,
  Heading,
  SimpleGrid,
  Spinner,
  Text,
  Button,
  VStack,
  Card,
} from "@chakra-ui/react";
import { CreateProfileModal } from "./CreateProfileModal";

interface ProfileListProps {
  onSelectProfile: (profile: Profile) => void;
}

export const ProfileList = ({ onSelectProfile }: ProfileListProps) => {
  const { user } = useAuth();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProfiles = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await getProfiles(user.uid);
      setProfiles(data);
    } catch (error) {
      console.error("Error fetching profiles", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfiles();
  }, [user]);

  if (loading) return <Spinner size="xl" />;

  return (
    <Box>
      <Heading mb={6}>Your Profiles</Heading>
      {profiles.length === 0 ? (
        <VStack
          gap={4}
          p={8}
          borderWidth="1px"
          borderRadius="lg"
          borderStyle="dashed"
        >
          <Text color="gray.500">You don't have any profiles yet.</Text>
          <CreateProfileModal onProfileCreated={fetchProfiles} />
        </VStack>
      ) : (
        <Box>
          <Box mb={4}>
            <CreateProfileModal onProfileCreated={fetchProfiles} />
          </Box>
          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap={6}>
            {profiles.map((profile) => (
              <Box
                key={profile.id}
                p={5}
                borderWidth="1px"
                borderRadius="lg"
                cursor="pointer"
                onClick={() => onSelectProfile(profile)}
                _hover={{ borderColor: "yellow.400", boxShadow: "md" }}
              >
                <Heading size="md" mb={2}>
                  {profile.title}
                </Heading>
                <Text fontSize="sm" color="gray.400" mb={4}>
                  {profile.description}
                </Text>
                <Text fontSize="xs" color="gray.500">
                  /{profile.slug}
                </Text>
              </Box>
            ))}
          </SimpleGrid>
        </Box>
      )}
    </Box>
  );
};
