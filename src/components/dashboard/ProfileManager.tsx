import { Profile } from "@/types";
import { Box, Button, Heading, Tabs, VStack } from "@chakra-ui/react";
import { SocialsManager } from "./SocialsManager";
import { ShopsManager } from "./ShopsManager";
import { ProductsManager } from "./ProductsManager";
import { ProfileEditor } from "./ProfileEditor";

interface ProfileManagerProps {
  profile: Profile;
  onBack: () => void;
}

export const ProfileManager = ({ profile, onBack }: ProfileManagerProps) => {
  return (
    <Box>
      <Button variant="ghost" onClick={onBack} mb={4}>
        &larr; Back to Profiles
      </Button>
      <Heading mb={2}>{profile.title}</Heading>

      <Tabs.Root defaultValue="details">
        <Tabs.List>
          <Tabs.Trigger value="details">Details</Tabs.Trigger>
          <Tabs.Trigger value="socials">Social Links</Tabs.Trigger>
          <Tabs.Trigger value="shops">Shops</Tabs.Trigger>
          <Tabs.Trigger value="products">Products</Tabs.Trigger>
        </Tabs.List>

        <Tabs.Content value="details">
          <ProfileEditor profile={profile} />
        </Tabs.Content>
        <Tabs.Content value="socials">
          <SocialsManager profileId={profile.id} />
        </Tabs.Content>
        <Tabs.Content value="shops">
          <ShopsManager profileId={profile.id} />
        </Tabs.Content>
        <Tabs.Content value="products">
          <ProductsManager profileId={profile.id} />
        </Tabs.Content>
      </Tabs.Root>
    </Box>
  );
};
