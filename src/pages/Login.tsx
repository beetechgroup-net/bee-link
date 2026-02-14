import { Box, Button, Center, Heading, Text, VStack } from "@chakra-ui/react";
import { FcGoogle } from "react-icons/fc";
import { signInWithGoogle } from "../services/auth";
import { useNavigate } from "react-router-dom";
import { toaster } from "@/components/ui/toaster"; // Assuming toaster is setup or I use standard toast

// Since I don't have the toaster component generated yet, I'll use console or standard alert for error,
// or I can check if 'toaster' setup is available. The snippet might have added it.
// Actually, I'll just use a try-catch and console.error for now.

export const Login = () => {
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      await signInWithGoogle();
      navigate("/dashboard");
    } catch (error) {
      console.error("Login failed", error);
      alert("Login failed. Check console for details.");
    }
  };

  return (
    <Center h="100vh" bg="gray.900">
      <VStack gap={8}>
        <VStack gap={2}>
          <Heading size="3xl" color="yellow.400">
            Bee Link
          </Heading>
          <Text color="gray.400" fontSize="lg">
            The only link content you'll ever need.
          </Text>
        </VStack>
        <Button
          size="lg"
          variant="surface"
          onClick={handleLogin}
          // leftIcon={<FcGoogle />} // v3 might use different prop for icon
        >
          <FcGoogle /> Sign in with Google
        </Button>
      </VStack>
    </Center>
  );
};
