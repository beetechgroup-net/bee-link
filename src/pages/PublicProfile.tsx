import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Container,
  Heading,
  Text,
  VStack,
  HStack,
  Image,
  SimpleGrid,
  Link,
  Button,
} from "@chakra-ui/react";
import type { FullProfileData, SocialPlatform } from "@/types";
import { getFullUserProfile, getProfiles } from "@/services/firestore";
import {
  FaLinkedin,
  FaInstagram,
  FaTiktok,
  FaFacebook,
  FaTwitter,
  FaYoutube,
  FaGithub,
  FaLink,
} from "react-icons/fa";

const getIcon = (platform: SocialPlatform) => {
  switch (platform) {
    case "LINKEDIN":
      return <FaLinkedin />;
    case "INSTAGRAM":
      return <FaInstagram />;
    case "TIKTOK":
      return <FaTiktok />;
    case "FACEBOOK":
      return <FaFacebook />;
    case "TWITTER":
      return <FaTwitter />;
    case "YOUTUBE":
      return <FaYoutube />;
    case "GITHUB":
      return <FaGithub />;
    default:
      return <FaLink />;
  }
};

export const PublicProfile = () => {
  const { userId } = useParams<{ userId: string }>();
  const [data, setData] = useState<FullProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      if (!userId) return;
      try {
        const profiles = await getProfiles(userId);
        if (profiles.length > 0) {
          const profileId = profiles[0].id;
          const fullData = await getFullUserProfile(userId, profileId);
          setData(fullData);
        }
      } catch (error) {
        console.error("Error fetching public profile", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [userId]);

  if (loading)
    return (
      <Box p={10}>
        <Text>Loading...</Text>
      </Box>
    );
  if (!data)
    return (
      <Box p={10}>
        <Text>Profile not found or no profiles created.</Text>
      </Box>
    );

  const { profile, socials, shops, products } = data;

  return (
    <Box minH="100vh" bg="gray.900" color="white" py={10}>
      <Container maxW="container.sm">
        <VStack gap={6}>
          {/* Header */}
          <VStack>
            <Image
              src={profile.photoUrl}
              alt={profile.title}
              boxSize="120px"
              borderRadius="full"
              objectFit="cover"
              borderWidth="2px"
              borderColor="yellow.400"
            />
            <Heading size="2xl" textAlign="center">
              {profile.title}
            </Heading>
            <Text color="gray.400" textAlign="center">
              {profile.description}
            </Text>
          </VStack>

          {/* Socials */}
          {socials.length > 0 && (
            <HStack gap={4} wrap="wrap" justify="center">
              {socials.map((social) => (
                <Link
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  fontSize="2xl"
                  color="white"
                  _hover={{ color: "yellow.400" }}
                >
                  {getIcon(social.platform)}
                </Link>
              ))}
            </HStack>
          )}

          {/* Shops */}
          {shops.length > 0 && (
            <VStack w="full" gap={3}>
              <Heading size="md" alignSelf="flex-start">
                Shops
              </Heading>
              {shops.map((shop) => (
                <Button
                  key={shop.id}
                  asChild
                  w="full"
                  size="lg"
                  variant="surface"
                  h="auto"
                  py={3}
                  colorPalette="gray"
                  justifyContent="flex-start"
                >
                  <a href={shop.link} target="_blank" rel="noopener noreferrer">
                    <Image
                      src={shop.photoUrl}
                      boxSize="30px"
                      mr={3}
                      borderRadius="sm"
                    />
                    <Text>{shop.name}</Text>
                    <Text ml="auto" fontSize="xs" color="gray.500">
                      {shop.type}
                    </Text>
                  </a>
                </Button>
              ))}
            </VStack>
          )}

          {/* Products */}
          {products.length > 0 && (
            <VStack w="full" gap={3}>
              <Heading size="md" alignSelf="flex-start">
                Products
              </Heading>
              <SimpleGrid columns={shops.length > 0 ? 1 : 2} w="full" gap={4}>
                {products.map((product) => (
                  <Box
                    key={product.id}
                    borderWidth="1px"
                    borderRadius="lg"
                    overflow="hidden"
                    bg="gray.800"
                    cursor="pointer"
                    onClick={() =>
                      navigate(
                        `/p/${product.id}?uid=${userId}&pid=${profile.id}`,
                      )
                    }
                    _hover={{ borderColor: "yellow.400" }}
                  >
                    <Image
                      src={product.photoUrl}
                      h="150px"
                      w="full"
                      objectFit="cover"
                    />
                    <Box p={4}>
                      <Heading size="sm" mb={1}>
                        {product.title}
                      </Heading>
                      <Text fontSize="xs" color="gray.400" lineClamp={2}>
                        {product.description}
                      </Text>
                    </Box>
                  </Box>
                ))}
              </SimpleGrid>
            </VStack>
          )}
        </VStack>
      </Container>
    </Box>
  );
};
