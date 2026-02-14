import { useState } from "react";
import {
  Box,
  Button,
  Center,
  Heading,
  VStack,
  Text,
  Container,
} from "@chakra-ui/react";
import { useAuth, signOut } from "@/services/auth";
import { ProfileList } from "@/components/dashboard/ProfileList";
import { ProfileManager } from "@/components/dashboard/ProfileManager";
import { Profile } from "@/types";
import { useNavigate } from "react-router-dom";

export const Dashboard = () => {
  const { user, loading } = useAuth();
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);
  const navigate = useNavigate();

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate("/");
    } catch (error) {
      console.error("Sign out error", error);
    }
  };

  if (loading) return <Center h="100vh">Loading...</Center>;

  if (!user) {
    // Redirect logic handled by protected route usually, but here for safety
    navigate("/login");
    return null;
  }

  return (
    <Box minH="100vh" bg="gray.900" color="white">
      {/* Header / Nav */}
      <Box
        as="nav"
        p={4}
        borderBottomWidth="1px"
        borderColor="gray.700"
        display="flex"
        justifyContent="space-between"
        alignItems="center"
      >
        <Heading size="md" color="yellow.400">
          Bee Link Dashboard
        </Heading>
        <Box display="flex" gap={4} alignItems="center">
          <Text fontSize="sm" color="gray.400">
            {user.email}
          </Text>
          <Button size="sm" variant="outline" onClick={handleSignOut}>
            Sign Out
          </Button>
        </Box>
      </Box>

      <Container maxW="container.lg" py={8}>
        {selectedProfile ? (
          <ProfileManager
            profile={selectedProfile}
            onBack={() => setSelectedProfile(null)}
          />
        ) : (
          <ProfileList onSelectProfile={setSelectedProfile} />
        )}
      </Container>
    </Box>
  );
};
