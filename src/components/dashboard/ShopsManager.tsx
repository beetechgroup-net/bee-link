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
  Image,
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
import { Shop, ShopType } from "@/types";
import { addShop, deleteShop, getShops } from "@/services/firestore";
import { useAuth } from "@/services/auth";
import { FaTrash, FaShoppingBag } from "react-icons/fa";

interface ShopsManagerProps {
  profileId: string;
}

const shopTypes = createListCollection({
  items: [
    { label: "OLX", value: "OLX" },
    { label: "Shopee", value: "SHOPEE" },
    { label: "Mercado Livre", value: "MERCADO_LIVRE" },
    { label: "AliExpress", value: "ALIEXPRESS" },
    { label: "Amazon", value: "AMAZON" },
    { label: "Magalu", value: "MAGALU" },
    { label: "Americanas", value: "AMERICANAS" },
    { label: "Other", value: "OTHER" },
  ],
});

export const ShopsManager = ({ profileId }: ShopsManagerProps) => {
  const { user } = useAuth();
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(false);

  // New Shop Form
  const [type, setType] = useState<string[]>(["OTHER"]);
  const [name, setName] = useState("");
  const [link, setLink] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");

  const fetchShops = async () => {
    if (!user) return;
    const data = await getShops(user.uid, profileId);
    setShops(data);
  };

  useEffect(() => {
    fetchShops();
  }, [user, profileId]);

  const handleAdd = async () => {
    if (!user || !name || !link) return;
    setLoading(true);
    try {
      await addShop(user.uid, profileId, {
        type: type[0] as ShopType,
        name,
        link,
        photoUrl: photoUrl || "https://placehold.co/100", // Placeholder
      });
      setName("");
      setLink("");
      setPhotoUrl("");
      fetchShops();
    } catch (error) {
      console.error("Error adding shop", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!user) return;
    if (!confirm("Delete this shop?")) return;
    try {
      await deleteShop(user.uid, profileId, id);
      fetchShops();
    } catch (error) {
      console.error("Error deleting shop", error);
    }
  };

  return (
    <Box>
      <VStack align="stretch" gap={6}>
        {/* Add Form */}
        <Box p={4} borderWidth="1px" borderRadius="lg" bg="gray.800">
          <Heading size="sm" mb={4}>
            Add New Shop
          </Heading>
          <Stack gap={4}>
            <SelectRoot
              collection={shopTypes}
              value={type}
              onValueChange={(e) => setType(e.value)}
            >
              <SelectLabel>Shop Type</SelectLabel>
              <SelectTrigger>
                <SelectValueText placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                {shopTypes.items.map((item) => (
                  <SelectItem item={item} key={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </SelectRoot>

            <Field label="Shop Name" required>
              <Input
                placeholder="My Store"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </Field>

            <Field label="Link" required>
              <Input
                placeholder="https://..."
                value={link}
                onChange={(e) => setLink(e.target.value)}
              />
            </Field>

            <Field label="Photo URL">
              <Input
                placeholder="https://..."
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
              />
            </Field>

            <Button
              onClick={handleAdd}
              loading={loading}
              alignSelf="flex-start"
            >
              Add Shop
            </Button>
          </Stack>
        </Box>

        {/* List */}
        <VStack align="stretch" gap={4}>
          {shops.map((shop) => (
            <HStack
              key={shop.id}
              p={4}
              borderWidth="1px"
              borderRadius="md"
              justifyContent="space-between"
              bg="gray.800"
            >
              <HStack gap={4}>
                <Image
                  src={shop.photoUrl}
                  alt={shop.name}
                  boxSize="50px"
                  borderRadius="md"
                  objectFit="cover"
                  fallbackSrc="https://placehold.co/50"
                />
                <VStack align="start" gap={0}>
                  <Heading size="sm">{shop.name}</Heading>
                  <Text fontSize="xs" color="gray.400">
                    {shop.type} • {shop.link}
                  </Text>
                </VStack>
              </HStack>
              <IconButton
                size="sm"
                variant="ghost"
                colorPalette="red"
                onClick={() => handleDelete(shop.id)}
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
