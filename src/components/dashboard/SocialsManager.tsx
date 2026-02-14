import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Heading,
  Input,
  Stack,
  Text,
  VStack,
  HStack,
  IconButton,
  createListCollection,
} from "@chakra-ui/react";
import {
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectRoot,
  SelectTrigger,
  SelectValueText,
} from "@/components/ui/select";
import { Field } from "@/components/ui/field";
import { SocialLink, SocialPlatform } from "@/types";
import {
  addSocialLink,
  deleteSocialLink,
  getSocialLinks,
} from "@/services/firestore";
import { useAuth } from "@/services/auth";
import {
  FaTrash,
  FaLinkedin,
  FaInstagram,
  FaTiktok,
  FaFacebook,
  FaTwitter,
  FaYoutube,
  FaGithub,
  FaLink,
} from "react-icons/fa";

interface SocialsManagerProps {
  profileId: string;
}

const platforms = createListCollection({
  items: [
    { label: "LinkedIn", value: "LINKEDIN" },
    { label: "Instagram", value: "INSTAGRAM" },
    { label: "TikTok", value: "TIKTOK" },
    { label: "Facebook", value: "FACEBOOK" },
    { label: "Twitter", value: "TWITTER" },
    { label: "YouTube", value: "YOUTUBE" },
    { label: "GitHub", value: "GITHUB" },
    { label: "Other", value: "OTHER" },
  ],
});

const getIcon = (platform: string) => {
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

export const SocialsManager = ({ profileId }: SocialsManagerProps) => {
  const { user } = useAuth();
  const [socials, setSocials] = useState<SocialLink[]>([]);
  const [loading, setLoading] = useState(false);

  // New Social Form
  const [platform, setPlatform] = useState<string[]>(["OTHER"]);
  const [url, setUrl] = useState("");
  const [label, setLabel] = useState("");

  const fetchSocials = async () => {
    if (!user) return;
    const data = await getSocialLinks(user.uid, profileId);
    setSocials(data);
  };

  useEffect(() => {
    fetchSocials();
  }, [user, profileId]);

  const handleAdd = async () => {
    if (!user || !url) return;
    setLoading(true);
    try {
      await addSocialLink(user.uid, profileId, {
        platform: platform[0] as SocialPlatform,
        url,
        label,
      });
      setUrl("");
      setLabel("");
      fetchSocials();
    } catch (error) {
      console.error("Error adding social", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!user) return;
    if (!confirm("Delete this link?")) return;
    try {
      await deleteSocialLink(user.uid, profileId, id);
      fetchSocials();
    } catch (error) {
      console.error("Error deleting social", error);
    }
  };

  return (
    <Box>
      <VStack align="stretch" gap={6}>
        {/* Add Form */}
        <Box p={4} borderWidth="1px" borderRadius="lg" bg="gray.800">
          <Heading size="sm" mb={4}>
            Add New Social Link
          </Heading>
          <Stack gap={4}>
            <SelectRoot
              collection={platforms}
              value={platform}
              onValueChange={(e) => setPlatform(e.value)}
            >
              <SelectLabel>Platform</SelectLabel>
              <SelectTrigger>
                <SelectValueText placeholder="Select platform" />
              </SelectTrigger>
              <SelectContent>
                {platforms.items.map((item) => (
                  <SelectItem item={item} key={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </SelectRoot>

            <Field label="URL" required>
              <Input
                placeholder="https://..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
            </Field>

            <Field label="Label (Optional)">
              <Input
                placeholder="Follow me"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
              />
            </Field>

            <Button
              onClick={handleAdd}
              loading={loading}
              alignSelf="flex-start"
            >
              Add Link
            </Button>
          </Stack>
        </Box>

        {/* List */}
        <VStack align="stretch" gap={2}>
          {socials.map((social) => (
            <HStack
              key={social.id}
              p={3}
              borderWidth="1px"
              borderRadius="md"
              justifyContent="space-between"
              bg="gray.800"
            >
              <HStack>
                <Box fontSize="xl" color="yellow.400">
                  {getIcon(social.platform)}
                </Box>
                <VStack align="start" gap={0}>
                  <Text fontWeight="bold">{social.platform}</Text>
                  <Text fontSize="xs" color="gray.400">
                    {social.url}
                  </Text>
                </VStack>
              </HStack>
              <IconButton
                size="sm"
                variant="ghost"
                colorPalette="red"
                onClick={() => handleDelete(social.id)}
              >
                <FaTrash />
              </IconButton>
            </HStack>
          ))}
        </VStack>
      </VStack>
    </Box>
  );
};
