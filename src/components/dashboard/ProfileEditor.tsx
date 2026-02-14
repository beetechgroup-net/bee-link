import { useState } from "react";
import { Profile } from "@/types";
import { Box, Button, Input, Stack, Textarea } from "@chakra-ui/react";
import { Field } from "@/components/ui/field";
import { createOrUpdateProfile, getProfileById } from "@/services/firestore";
import { useAuth } from "@/services/auth";
import { toaster } from "@/components/ui/toaster"; // Make sure toaster exists or use console

interface ProfileEditorProps {
  profile: Profile;
}

export const ProfileEditor = ({ profile }: ProfileEditorProps) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState(profile.title);
  const [description, setDescription] = useState(profile.description);
  const [slug, setSlug] = useState(profile.slug);
  const [photoUrl, setPhotoUrl] = useState(profile.photoUrl);

  const handleSave = async () => {
    if (!user) return;
    setLoading(true);
    try {
      await createOrUpdateProfile(user.uid, {
        title,
        description,
        slug,
        photoUrl,
      });
      // Ideally we should update the local state or trigger a refetch in parent
      alert("Profile updated!");
    } catch (error) {
      console.error("Error updating profile", error);
      alert("Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box p={4} borderWidth="1px" borderRadius="lg" bg="gray.800">
      <Stack gap={4}>
        <Field label="Title" required>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} />
        </Field>

        <Field label="Description">
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </Field>

        <Field label="URL Slug">
          <Input value={slug} onChange={(e) => setSlug(e.target.value)} />
        </Field>

        <Field label="Photo URL">
          <Input
            value={photoUrl}
            onChange={(e) => setPhotoUrl(e.target.value)}
          />
        </Field>

        <Button
          onClick={handleSave}
          loading={loading}
          alignSelf="flex-start"
          colorPalette="yellow"
        >
          Save Changes
        </Button>
      </Stack>
    </Box>
  );
};
