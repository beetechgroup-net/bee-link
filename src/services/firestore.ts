import {
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  collection,
  addDoc,
  getDocs,
  query,
  where,
  Timestamp,
} from "firebase/firestore";
import { db } from "../firebase";
import { Profile, SocialLink, Shop, Product, FullProfileData } from "../types";

// Collection structure:
// users/{userId}/profiles/{profileId}
// users/{userId}/profiles/{profileId}/socials/{socialId}
// users/{userId}/profiles/{profileId}/shops/{shopId}
// users/{userId}/profiles/{profileId}/products/{productId}

const USERS_COLLECTION = "users";
const PROFILES_COLLECTION = "profiles";

// Profile Management
export const createProfile = async (
  userId: string,
  profileData: Omit<Profile, "id" | "userId" | "createdAt">,
) => {
  const profilesRef = collection(
    db,
    USERS_COLLECTION,
    userId,
    PROFILES_COLLECTION,
  );
  const newProfile = {
    ...profileData,
    userId,
    createdAt: Date.now(),
  };
  const docRef = await addDoc(profilesRef, newProfile);
  await setDoc(docRef, { id: docRef.id }, { merge: true }); // Save ID in doc
  return { id: docRef.id, ...newProfile };
};

export const getProfiles = async (userId: string): Promise<Profile[]> => {
  const profilesRef = collection(
    db,
    USERS_COLLECTION,
    userId,
    PROFILES_COLLECTION,
  );
  const snapshot = await getDocs(profilesRef);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Profile);
};

export const getProfileById = async (
  userId: string,
  profileId: string,
): Promise<Profile | null> => {
  const docRef = doc(
    db,
    USERS_COLLECTION,
    userId,
    PROFILES_COLLECTION,
    profileId,
  );
  const snapshot = await getDoc(docRef);
  return snapshot.exists() ? (snapshot.data() as Profile) : null;
};

// Socials
export const addSocialLink = async (
  userId: string,
  profileId: string,
  social: Omit<SocialLink, "id">,
) => {
  const colRef = collection(
    db,
    USERS_COLLECTION,
    userId,
    PROFILES_COLLECTION,
    profileId,
    "socials",
  );
  const docRef = await addDoc(colRef, social);
  await setDoc(docRef, { id: docRef.id }, { merge: true });
  return { id: docRef.id, ...social };
};

export const getSocialLinks = async (
  userId: string,
  profileId: string,
): Promise<SocialLink[]> => {
  const colRef = collection(
    db,
    USERS_COLLECTION,
    userId,
    PROFILES_COLLECTION,
    profileId,
    "socials",
  );
  const snapshot = await getDocs(colRef);
  return snapshot.docs.map(
    (doc) => ({ id: doc.id, ...doc.data() }) as SocialLink,
  );
};

export const deleteSocialLink = async (
  userId: string,
  profileId: string,
  socialId: string,
) => {
  await deleteDoc(
    doc(
      db,
      USERS_COLLECTION,
      userId,
      PROFILES_COLLECTION,
      profileId,
      "socials",
      socialId,
    ),
  );
};

// Shops
export const addShop = async (
  userId: string,
  profileId: string,
  shop: Omit<Shop, "id">,
) => {
  const colRef = collection(
    db,
    USERS_COLLECTION,
    userId,
    PROFILES_COLLECTION,
    profileId,
    "shops",
  );
  const docRef = await addDoc(colRef, shop);
  await setDoc(docRef, { id: docRef.id }, { merge: true });
  return { id: docRef.id, ...shop };
};

export const getShops = async (
  userId: string,
  profileId: string,
): Promise<Shop[]> => {
  const colRef = collection(
    db,
    USERS_COLLECTION,
    userId,
    PROFILES_COLLECTION,
    profileId,
    "shops",
  );
  const snapshot = await getDocs(colRef);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Shop);
};

export const deleteShop = async (
  userId: string,
  profileId: string,
  shopId: string,
) => {
  await deleteDoc(
    doc(
      db,
      USERS_COLLECTION,
      userId,
      PROFILES_COLLECTION,
      profileId,
      "shops",
      shopId,
    ),
  );
};

// Products
export const addProduct = async (
  userId: string,
  profileId: string,
  product: Omit<Product, "id">,
) => {
  const colRef = collection(
    db,
    USERS_COLLECTION,
    userId,
    PROFILES_COLLECTION,
    profileId,
    "products",
  );
  const docRef = await addDoc(colRef, product);
  await setDoc(docRef, { id: docRef.id }, { merge: true });
  return { id: docRef.id, ...product };
};

export const getProducts = async (
  userId: string,
  profileId: string,
): Promise<Product[]> => {
  const colRef = collection(
    db,
    USERS_COLLECTION,
    userId,
    PROFILES_COLLECTION,
    profileId,
    "products",
  );
  const snapshot = await getDocs(colRef);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Product);
};

export const deleteProduct = async (
  userId: string,
  profileId: string,
  productId: string,
) => {
  await deleteDoc(
    doc(
      db,
      USERS_COLLECTION,
      userId,
      PROFILES_COLLECTION,
      profileId,
      "products",
      productId,
    ),
  );
};

// Full Profile Data
export const getFullProfileData = async (
  userId: string,
  profileId: string,
): Promise<FullProfileData | null> => {
  const profile = await getProfileById(userId, profileId);
  if (!profile) return null;

  const socials = await getSocialLinks(userId, profileId);
  const shops = await getShops(userId, profileId);
  const products = await getProducts(userId, profileId);

  return { profile, socials, shops, products };
};

// IMPORTANT: Finding public profile by SLUG requires a global collection or a collection group query.
// Since we nested profiles under users, we can't easily find a profile by slug without knowing the userId.
// To fix this, we should maintain a global 'slugs' collection that maps slug -> { userId, profileId }.
// Or use a Collection Group Query if we index 'slug'.

export const getProfileBySlug = async (
  slug: string,
): Promise<{ userId: string; profileId: string } | null> => {
  // This is a simplified approach. In production, use a separate collection "public_profiles"
  // where docId = slug, containing { userId, profileId }.

  // For now, let's assume we use a specialized collection for slug mapping
  const slugDocRef = doc(db, "slugs", slug);
  const slugDoc = await getDoc(slugDocRef);

  if (slugDoc.exists()) {
    return slugDoc.data() as { userId: string; profileId: string };
  }
  return null;
};

export const createSlugMapping = async (
  slug: string,
  userId: string,
  profileId: string,
) => {
  const slugDocRef = doc(db, "slugs", slug);
  await setDoc(slugDocRef, { userId, profileId });
};
