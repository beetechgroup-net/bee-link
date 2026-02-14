export interface Profile {
  id: string;
  userId: string;
  photoUrl: string;
  title: string;
  description: string;
  slug: string; // Unique identifier for the public URL (e.g. bee-link.com/u/my-profile)
  createdAt: number;
}

export type SocialPlatform =
  | "LINKEDIN"
  | "INSTAGRAM"
  | "TIKTOK"
  | "FACEBOOK"
  | "TWITTER"
  | "YOUTUBE"
  | "GITHUB"
  | "OTHER";

export interface SocialLink {
  id: string;
  platform: SocialPlatform;
  url: string;
  label?: string;
}

export type ShopType =
  | "OLX"
  | "SHOPEE"
  | "MERCADO_LIVRE"
  | "ALIEXPRESS"
  | "AMAZON"
  | "MAGALU"
  | "AMERICANAS"
  | "OTHER";

export interface Shop {
  id: string;
  name: string;
  photoUrl: string;
  link: string;
  type: ShopType;
}

export interface ProductShopLink {
  shopId: string;
  url: string;
  price?: number;
}

export interface Product {
  id: string;
  title: string;
  description: string;
  photoUrl: string;
  shopLinks: ProductShopLink[];
}

// Helper to structure the full profile data for the frontend
export interface FullProfileData {
  profile: Profile;
  socials: SocialLink[];
  shops: Shop[];
  products: Product[];
}
