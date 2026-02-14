import { Button, Input, Stack, Textarea } from "@chakra-ui/react";
import {
  DialogActionTrigger,
  DialogBody,
  DialogCloseTrigger,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { useState } from "react";
import { createProfile } from "@/services/firestore";
import { useAuth } from "@/services/auth";

interface CreateProfileModalProps {
  onProfileCreated: () => void;
}

export const CreateProfileModal = ({
  onProfileCreated,
}: CreateProfileModalProps) => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    slug: "",
    photoUrl: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async () => {
    if (!user) return;
    setLoading(true);
    try {
      // Basic slug generation if empty
      const slug =
        formData.slug || formData.title.toLowerCase().replace(/\s+/g, "-");

      await createProfile(user.uid, {
        ...formData,
        slug,
        photoUrl: formData.photoUrl || "https://bit.ly/dan-abramov", // Placeholder
      });
      setOpen(false);
      onProfileCreated();
      setFormData({ title: "", description: "", slug: "", photoUrl: "" });
    } catch (error) {
      console.error("Error creating profile", error);
      alert("Failed to create profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DialogRoot open={open} onOpenChange={(e) => setOpen(e.open)}>
      <DialogTrigger asChild>
        <Button variant="surface">Create New Profile</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Profile</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <Stack gap="4">
            <Field label="Title" required>
              <Input
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="My Awesome Link Page"
              />
            </Field>
            <Field label="Description">
              <Textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Tell us about yourself"
              />
            </Field>
            <Field label="Custom URL Slug">
              <Input
                name="slug"
                value={formData.slug}
                onChange={handleChange}
                placeholder="my-awesome-pgae"
              />
            </Field>
            {/* Photo URL input could be here or file upload later */}
          </Stack>
        </DialogBody>
        <DialogFooter>
          <DialogActionTrigger asChild>
            <Button variant="outline">Cancel</Button>
          </DialogActionTrigger>
          <Button loading={loading} onClick={handleSubmit}>
            Save Profile
          </Button>
        </DialogFooter>
        <DialogCloseTrigger />
      </DialogContent>
    </DialogRoot>
  );
};
