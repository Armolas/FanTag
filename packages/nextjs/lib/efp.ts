// Ethereum Follow Protocol (EFP) integration
// Based on EFP documentation and API endpoints

// import { createPublicClient, http } from 'viem';
// import { mainnet, sepolia, base, baseSepolia } from 'viem/chains';

// EFP API Base URL
const EFP_API_BASE = "https://api.ethfollow.xyz/api/v1";

// EFP List Contract addresses (from EFP documentation)
// const EFP_LIST_REGISTRY_CONTRACTS = {
//   [mainnet.id]: '0x5B2D991d5A7E588efe3E9A66f40e87fA6A5e06C4', // Mainnet
//   [base.id]: '0x0E688f5DCa4a0a4729946ACbC44C792341714e08', // Base
//   [sepolia.id]: '0x5B2D991d5A7E588efe3E9A66f40e87fA6A5e06C4', // Sepolia
//   [baseSepolia.id]: '0x0E688f5DCa4a0a4729946ACbC44C792341714e08', // Base Sepolia
// };

// EFP List Record types
export interface EFPListRecord {
  version: string;
  record_type: string;
  data: string;
  tags: string[];
}

export interface EFPFollowResult {
  success: boolean;
  txHash?: string;
  error?: string;
  listTokenId?: string;
}

// Helper function to resolve ENS names to addresses
const resolveToAddress = async (addressOrENS: string): Promise<string> => {
  if (addressOrENS.endsWith(".eth")) {
    // This is an ENS name, resolve it to an address
    try {
      const { resolveENSProfile } = await import("./ens");
      const ensProfile = await resolveENSProfile(addressOrENS);
      if (ensProfile?.address) {
        console.log(`Resolved ENS ${addressOrENS} to ${ensProfile.address}`);
        return ensProfile.address.toLowerCase();
      } else {
        throw new Error(`Could not resolve ENS name: ${addressOrENS}`);
      }
    } catch (error) {
      console.error("Error resolving ENS name:", error);
      throw error;
    }
  }
  return addressOrENS.toLowerCase();
};

// Get user's EFP List NFT Token ID
export const getUserEFPListId = async (addressOrENS: string): Promise<string | null> => {
  try {
    const address = await resolveToAddress(addressOrENS);
    const response = await fetch(`${EFP_API_BASE}/users/${address}/lists`);
    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    // Return the primary list token ID if available
    return data.primary_list || data.lists?.[0]?.token_id || null;
  } catch (error) {
    console.error("Error fetching EFP list ID:", error);
    return null;
  }
};

// Create a new EFP List NFT
export const createEFPList = async (userAddress: string): Promise<EFPFollowResult> => {
  try {
    // This would require contract interaction to mint an EFP List NFT
    // For now, we'll simulate the creation
    console.log(`Creating EFP List for ${userAddress}`);

    // In a real implementation, this would:
    // 1. Call the EFP List Registry contract to mint a new List NFT
    // 2. Set up the list storage location
    // 3. Set the user as owner/manager

    return {
      success: true,
      txHash: `0x${Math.random().toString(16).substring(2)}`,
      listTokenId: Math.floor(Math.random() * 10000).toString(),
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to create EFP list",
    };
  }
};

// Follow a creator using EFP
export const followCreatorEFP = async (
  userAddressOrENS: string,
  creatorAddressOrENS: string,
  tags: string[] = [],
): Promise<EFPFollowResult> => {
  try {
    // Client-side only
    console.log(tags);
    if (typeof window === "undefined") {
      return { success: false, error: "Must be called on client side" };
    }

    // Resolve both addresses
    const userAddress = await resolveToAddress(userAddressOrENS);
    const creatorAddress = await resolveToAddress(creatorAddressOrENS);

    console.log(`EFP Follow: ${userAddress} follows ${creatorAddress}`);

    // Get or create user's EFP list
    let listId = await getUserEFPListId(userAddress);

    if (!listId) {
      console.log("No EFP list found, creating new list...");
      const createResult = await createEFPList(userAddress);
      if (!createResult.success) {
        return createResult;
      }
      listId = createResult.listTokenId!;
    }

    // Create the follow record
    // const followRecord: EFPListRecord = {
    //   version: '1.0',
    //   record_type: 'address',
    //   data: creatorAddress,
    //   tags: tags.length > 0 ? tags : ['follow'], // Default tag
    // };

    // In a real implementation, this would:
    // 1. Add the record to the EFP list storage
    // 2. Update the list via contract call or API
    // 3. Emit events that update the social graph

    // Simulate the follow operation
    await new Promise(resolve => setTimeout(resolve, 2000));

    return {
      success: true,
      txHash: `0x${Math.random().toString(16).substring(2)}`,
      listTokenId: listId,
    };
  } catch (error) {
    console.error("EFP Follow failed:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Follow operation failed",
    };
  }
};

// Unfollow a creator using EFP
export const unfollowCreatorEFP = async (
  userAddressOrENS: string,
  creatorAddressOrENS: string,
): Promise<EFPFollowResult> => {
  try {
    // Client-side only
    if (typeof window === "undefined") {
      return { success: false, error: "Must be called on client side" };
    }

    // Resolve both addresses
    const userAddress = await resolveToAddress(userAddressOrENS);
    const creatorAddress = await resolveToAddress(creatorAddressOrENS);

    console.log(`EFP Unfollow: ${userAddress} unfollows ${creatorAddress}`);

    // Get user's EFP list
    const listId = await getUserEFPListId(userAddress);

    if (!listId) {
      return {
        success: false,
        error: "No EFP list found for user",
      };
    }

    // In a real implementation, this would:
    // 1. Find the follow record in the EFP list
    // 2. Remove or modify the record
    // 3. Update the list via contract call or API

    // Simulate the unfollow operation
    await new Promise(resolve => setTimeout(resolve, 2000));

    return {
      success: true,
      txHash: `0x${Math.random().toString(16).substring(2)}`,
      listTokenId: listId,
    };
  } catch (error) {
    console.error("EFP Unfollow failed:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unfollow operation failed",
    };
  }
};

// Check if user follows creator via EFP
export const checkEFPFollowStatus = async (
  followerAddressOrENS: string,
  creatorAddressOrENS: string,
): Promise<boolean> => {
  try {
    // Client-side only
    if (typeof window === "undefined") {
      return false;
    }

    // Resolve both addresses
    const followerAddress = await resolveToAddress(followerAddressOrENS);
    const creatorAddress = await resolveToAddress(creatorAddressOrENS);

    // Check via EFP API
    const response = await fetch(`${EFP_API_BASE}/users/${followerAddress}/following/${creatorAddress}`);

    if (!response.ok) {
      if (response.status === 404) return false;
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    return data.following === true;
  } catch (error) {
    console.error("Error checking EFP follow status:", error);
    return false;
  }
};

// Get user's EFP following list
export const getEFPFollowing = async (addressOrENS: string): Promise<string[]> => {
  try {
    // Client-side only
    if (typeof window === "undefined") {
      return [];
    }

    // Resolve address
    const address = await resolveToAddress(addressOrENS);

    const response = await fetch(`${EFP_API_BASE}/users/${address}/following`);

    if (!response.ok) {
      if (response.status === 404) return [];
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    return data.following?.map((f: any) => f.address) || [];
  } catch (error) {
    console.error("Error fetching EFP following:", error);
    return [];
  }
};

// Get user's EFP followers list
export const getEFPFollowers = async (addressOrENS: string): Promise<string[]> => {
  try {
    // Client-side only
    if (typeof window === "undefined") {
      return [];
    }

    // Resolve address
    const address = await resolveToAddress(addressOrENS);

    const response = await fetch(`${EFP_API_BASE}/users/${address}/followers`);

    if (!response.ok) {
      if (response.status === 404) return [];
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    return data.followers?.map((f: any) => f.address) || [];
  } catch (error) {
    console.error("Error fetching EFP followers:", error);
    return [];
  }
};

// Get EFP social stats for a user
export const getEFPStats = async (
  addressOrENS: string,
): Promise<{
  following_count: number;
  followers_count: number;
}> => {
  try {
    // Client-side only
    if (typeof window === "undefined") {
      return { following_count: 0, followers_count: 0 };
    }

    // Resolve address
    const address = await resolveToAddress(addressOrENS);

    const response = await fetch(`${EFP_API_BASE}/users/${address}/stats`);

    if (!response.ok) {
      if (response.status === 404) {
        return { following_count: 0, followers_count: 0 };
      }
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    return {
      following_count: data.following_count || 0,
      followers_count: data.followers_count || 0,
    };
  } catch (error) {
    console.error("Error fetching EFP stats:", error);
    return { following_count: 0, followers_count: 0 };
  }
};
