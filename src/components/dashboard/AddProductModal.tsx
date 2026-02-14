```
import { useState, useEffect } from "react";
import {
  Button,
  Input,
  Stack,
  Textarea,
  HStack,
  VStack,
  Text,
  IconButton,
  Box,
} from "@chakra-ui/react";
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
import {
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectRoot,
  SelectTrigger,
  SelectValueText,
} from "@/components/ui/select";
import { Field } from "@/components/ui/field";
import { createListCollection } from "@chakra-ui/react";
import type { Product, ProductShopLink, Shop } from "@/types";
import { addProduct, getShops } from "@/services/firestore";
import { useAuth } from "@/services/auth";
import { FaTrash, FaPlus } from "react-icons/fa";

interface AddProductModalProps {
  profileId: string;
  onProductAdded: () => void;
}

export const AddProductModal = ({
  profileId,
  onProductAdded,
}: AddProductModalProps) => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [shops, setShops] = useState<Shop[]>([]);

  // Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [shopLinks, setShopLinks] = useState<ProductShopLink[]>([]);

  // Temporary state for adding a shop link
  const [selectedShopId, setSelectedShopId] = useState<string[]>([]);
  const [linkUrl, setLinkUrl] = useState("");
  const [price, setPrice] = useState("");

  const shopsCollection = createListCollection({
    items: shops.map((shop) => ({ label: shop.name, value: shop.id })),
  });

  useEffect(() => {
    if (user && open) {
      getShops(user.uid, profileId).then(setShops);
    }
  }, [user, profileId, open]);

  const handleAddLink = () => {
    if (!selectedShopId[0] || !linkUrl) return;
    setShopLinks([
      ...shopLinks,
      {
        shopId: selectedShopId[0],
        url: linkUrl,
        price: price ? parseFloat(price) : undefined,
      },
    ]);
    setLinkUrl("");
    setPrice("");
    setSelectedShopId([]);
  };

  const removeLink = (index: number) => {
    const newLinks = [...shopLinks];
    newLinks.splice(index, 1);
    setShopLinks(newLinks);
  };

  const handleSubmit = async () => {
    if (!user) return;
    setLoading(true);
    try {
      await addProduct(user.uid, profileId, {
        title,
        description,
        photoUrl: photoUrl || "https://placehold.co/200",
        shopLinks,
      });
      setOpen(false);
      onProductAdded();
      setTitle("");
      setDescription("");
      setPhotoUrl("");
      setShopLinks([]);
    } catch (error) {
      console.error("Error adding product", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DialogRoot open={open} onOpenChange={(e) => setOpen(e.open)} size="lg">
      <DialogTrigger asChild>
        <Button variant="surface">+ Add Product</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Product</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <Stack gap="4">
            <Field label="Product Title" required>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} />
            </Field>
            <Field label="Description">
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </Field>
            <Field label="Photo URL">
              <Input
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
              />
            </Field>

            <Box borderWidth="1px" p={3} borderRadius="md" bg="gray.800">
              <Text fontWeight="bold" mb={2}>
                Product Shop Links
              </Text>

              <VStack align="stretch" mb={3}>
                {shopLinks.map((link, idx) => {
                  const shopName =
                    shops.find((s) => s.id === link.shopId)?.name ||
                    "Unknown Shop";
                  return (
                    <HStack
                      key={idx}
                      justifyContent="space-between"
                      bg="gray.700"
                      p={2}
                      borderRadius="md"
                    >
                      <Text fontSize="sm">
                        {shopName}: {link.url}
                      </Text>
                      <IconButton
                        size="xs"
                        colorPalette="red"
                        variant="ghost"
                        onClick={() => removeLink(idx)}
                      >
                        <FaTrash />
                      </IconButton>
                    </HStack>
                  );
                })}
              </VStack>

              <Stack gap={2}>
                <SelectRoot
                  collection={shopsCollection}
                  value={selectedShopId}
                  onValueChange={(e) => setSelectedShopId(e.value)}
                >
                  <SelectTrigger>
                    <SelectValueText placeholder="Select Shop" />
                  </SelectTrigger>
                  <SelectContent>
                    {shopsCollection.items.map((item) => (
                      <SelectItem item={item} key={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </SelectRoot>
                <HStack>
                  <Input
                    placeholder="URL"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                  />
                  <Input
                    placeholder="Price (opt)"
                    width="100px"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                  <Button onClick={handleAddLink} size="sm">
                    <FaPlus />
                  </Button>
                </HStack>
              </Stack>
            </Box>
          </Stack>
        </DialogBody>
        <DialogFooter>
          <DialogActionTrigger asChild>
            <Button variant="outline">Cancel</Button>
          </DialogActionTrigger>
          <Button loading={loading} onClick={handleSubmit}>
            Save Product
          </Button>
        </DialogFooter>
        <DialogCloseTrigger />
      </DialogContent>
    </DialogRoot>
  );
};
