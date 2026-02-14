import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import {
  Box,
  Container,
  Heading,
  Text,
  VStack,
  HStack,
  Image,
  Button,
  Spinner,
} from "@chakra-ui/react";
import type { Product, Shop } from "@/types";
import { getShops } from "@/services/firestore";
import { FaShoppingBag } from "react-icons/fa";

import { doc, getDoc } from "firebase/firestore";
import { db } from "@/firebase";

const getProductById = async (
  userId: string,
  profileId: string,
  productId: string,
) => {
  const docRef = doc(
    db,
    "users",
    userId,
    "profiles",
    profileId,
    "products",
    productId,
  );
  const snap = await getDoc(docRef);
  return snap.exists() ? ({ id: snap.id, ...snap.data() } as Product) : null;
};

export const ProductDetail = () => {
  const { productId } = useParams<{ productId: string }>();
  const [searchParams] = useSearchParams();
  const userId = searchParams.get("uid");
  const profileId = searchParams.get("pid");

  const [product, setProduct] = useState<Product | null>(null);
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!userId || !profileId || !productId) return;
      try {
        const [productData, shopsData] = await Promise.all([
          getProductById(userId, profileId, productId),
          getShops(userId, profileId),
        ]);
        setProduct(productData);
        setShops(shopsData);
      } catch (error) {
        console.error("Error fetching product details", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [userId, profileId, productId]);

  if (loading)
    return (
      <Box p={10}>
        <Spinner />
      </Box>
    );
  if (!product)
    return (
      <Box p={10}>
        <Text>Product not found.</Text>
      </Box>
    );

  return (
    <Box minH="100vh" bg="gray.900" color="white" py={10}>
      <Container maxW="container.md">
        <VStack gap={8} align="stretch">
          {/* Header */}
          <VStack>
            <Image
              src={product.photoUrl}
              alt={product.title}
              maxH="300px"
              objectFit="contain"
              borderRadius="lg"
              bg="gray.800"
              p={4}
            />
            <Heading size="2xl" textAlign="center" mt={4}>
              {product.title}
            </Heading>
            <Text color="gray.400" textAlign="center" fontSize="lg">
              {product.description}
            </Text>
          </VStack>

          {/* Shop Links */}
          <Box>
            <Heading
              size="md"
              mb={4}
              borderBottomWidth="1px"
              pb={2}
              borderColor="gray.700"
            >
              Available at
            </Heading>
            {product.shopLinks.length === 0 ? (
              <Text color="gray.500">No store links available.</Text>
            ) : (
              <VStack gap={3}>
                {product.shopLinks.map((link, idx) => {
                  const shop = shops.find((s) => s.id === link.shopId);
                  return (
                    <Button
                      key={idx}
                      asChild
                      w="full"
                      size="xl"
                      variant="surface"
                      colorPalette="yellow"
                      justifyContent="space-between"
                      h="auto"
                      py={4}
                    >
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <HStack>
                          {shop?.photoUrl ? (
                            <Image
                              src={shop.photoUrl}
                              boxSize="40px"
                              borderRadius="md"
                            />
                          ) : (
                            <FaShoppingBag size="24px" />
                          )}
                          <VStack align="start" gap={0}>
                            <Text fontWeight="bold" fontSize="lg">
                              {shop?.name || "Store"}
                            </Text>
                            <Text fontSize="sm" fontWeight="normal">
                              {shop?.type}
                            </Text>
                          </VStack>
                        </HStack>
                        {link.price && (
                          <Text fontSize="xl" fontWeight="bold">
                            R$ {link.price.toFixed(2)}
                          </Text>
                        )}
                      </a>
                    </Button>
                  );
                })}
              </VStack>
            )}
          </Box>

          <Button variant="ghost" onClick={() => window.history.back()}>
            &larr; Back to Profile
          </Button>
        </VStack>
      </Container>
    </Box>
  );
};
