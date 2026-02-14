import { useEffect, useState } from "react";
import {
  Box,
  Heading,
  VStack,
  HStack,
  Image,
  Text,
  IconButton,
} from "@chakra-ui/react";
import { Product } from "@/types";
import { deleteProduct, getProducts } from "@/services/firestore";
import { useAuth } from "@/services/auth";
import { FaTrash } from "react-icons/fa";
import { AddProductModal } from "./AddProductModal";

interface ProductsManagerProps {
  profileId: string;
}

export const ProductsManager = ({ profileId }: ProductsManagerProps) => {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchProducts = async () => {
    if (!user) return;
    const data = await getProducts(user.uid, profileId);
    setProducts(data);
  };

  useEffect(() => {
    fetchProducts();
  }, [user, profileId]);

  const handleDelete = async (id: string) => {
    if (!user) return;
    if (!confirm("Delete this product?")) return;
    try {
      await deleteProduct(user.uid, profileId, id);
      fetchProducts();
    } catch (error) {
      console.error("Error deleting product", error);
    }
  };

  return (
    <Box>
      <VStack align="stretch" gap={6}>
        <Box>
          <AddProductModal
            profileId={profileId}
            onProductAdded={fetchProducts}
          />
        </Box>

        {/* List */}
        <VStack align="stretch" gap={4}>
          {products.map((product) => (
            <HStack
              key={product.id}
              p={4}
              borderWidth="1px"
              borderRadius="md"
              justifyContent="space-between"
              bg="gray.800"
              alignItems="flex-start"
            >
              <HStack gap={4} alignItems="flex-start">
                <Image
                  src={product.photoUrl}
                  alt={product.title}
                  boxSize="80px"
                  borderRadius="md"
                  objectFit="cover"
                  fallbackSrc="https://placehold.co/80"
                />
                <VStack align="start" gap={1}>
                  <Heading size="md">{product.title}</Heading>
                  <Text fontSize="sm" color="gray.400" noOfLines={2}>
                    {product.description}
                  </Text>
                  <Text fontSize="xs" color="yellow.400">
                    {product.shopLinks.length} Links
                  </Text>
                </VStack>
              </HStack>
              <IconButton
                size="sm"
                variant="ghost"
                colorPalette="red"
                onClick={() => handleDelete(product.id)}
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
