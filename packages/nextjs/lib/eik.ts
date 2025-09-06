// Ethereum Identity Kit (EIK) API integration
// Now using real EFP (Ethereum Follow Protocol) data
import { checkEFPFollowStatus, getEFPFollowers, getEFPFollowing, getEFPStats } from "./efp";

// const EIK_API_BASE = 'https://api.ethfollow.xyz/api/v1';

export interface EIKUser {
  address: string;
  ens?: string;
  avatar?: string;
}

export interface EIKStats {
  following_count: number;
  followers_count: number;
}

export interface EIKFollowingResponse {
  following: EIKUser[];
  following_count: number;
}

export interface EIKFollowersResponse {
  followers: EIKUser[];
  followers_count: number;
}

export interface EIKStatsResponse {
  address: string;
  ens?: string;
  following_count: number;
  followers_count: number;
}

export interface FollowCheckResponse {
  follows: boolean;
}

// Get user stats (follower/following counts) using real EFP data
export const getEIKStats = async (addressOrENS: string): Promise<EIKStats | null> => {
  try {
    // Client-side only
    if (typeof window === "undefined") {
      return { following_count: 0, followers_count: 0 };
    }

    // Use real EFP implementation
    const stats = await getEFPStats(addressOrENS);
    return stats;
  } catch (error) {
    console.error("Error fetching EFP stats:", error);
    return {
      following_count: 0,
      followers_count: 0,
    };
  }
};

// Get list of accounts a user is following using real EFP data
export const getEIKFollowing = async (addressOrENS: string, limit = 20): Promise<EIKUser[]> => {
  try {
    // Client-side only
    if (typeof window === "undefined") {
      return [];
    }

    // Use real EFP implementation
    const followingAddresses = await getEFPFollowing(addressOrENS);

    // Convert addresses to EIKUser objects (limit to specified count)
    const limitedFollowing = followingAddresses.slice(0, limit);
    return limitedFollowing.map(address => ({
      address,
      ens: address.endsWith(".eth") ? address : undefined,
      avatar: `https://api.dicebear.com/7.x/identicon/svg?seed=${address}`,
    }));
  } catch (error) {
    console.error("Error fetching EFP following:", error);
    return [];
  }
};

// Get list of accounts that follow a user using real EFP data
export const getEIKFollowers = async (addressOrENS: string, limit = 20): Promise<EIKUser[]> => {
  try {
    // Client-side only
    if (typeof window === "undefined") {
      return [];
    }

    // Use real EFP implementation
    const followerAddresses = await getEFPFollowers(addressOrENS);

    // Convert addresses to EIKUser objects (limit to specified count)
    const limitedFollowers = followerAddresses.slice(0, limit);
    return limitedFollowers.map(address => ({
      address,
      ens: address.endsWith(".eth") ? address : undefined,
      avatar: `https://api.dicebear.com/7.x/identicon/svg?seed=${address}`,
    }));
  } catch (error) {
    console.error("Error fetching EFP followers:", error);
    return [];
  }
};

// Check if one user follows another using real EFP data
export const checkFollowStatus = async (follower: string, following: string): Promise<boolean> => {
  try {
    // Client-side only
    if (typeof window === "undefined") {
      return false;
    }

    // Use real EFP implementation
    const followStatus = await checkEFPFollowStatus(follower, following);
    return followStatus;
  } catch (error) {
    console.error("Error checking EFP follow status:", error);
    return false;
  }
};

// Get comprehensive user profile combining ENS and EIK data
export interface EIKProfile {
  address: string;
  ens?: string;
  avatar?: string;
  stats: EIKStats;
  following: EIKUser[];
  followers: EIKUser[];
}

export const getEIKProfile = async (addressOrENS: string): Promise<EIKProfile | null> => {
  try {
    // Client-side only
    if (typeof window === "undefined") {
      return null;
    }
    const cleanAddress = addressOrENS.toLowerCase();

    // Get all data in parallel
    const [stats, following, followers] = await Promise.all([
      getEIKStats(cleanAddress),
      getEIKFollowing(cleanAddress, 10), // Limit to first 10
      getEIKFollowers(cleanAddress, 10), // Limit to first 10
    ]);

    if (!stats) {
      return null;
    }

    return {
      address: cleanAddress,
      ens: addressOrENS.endsWith(".eth") ? addressOrENS : undefined,
      avatar: `https://api.dicebear.com/7.x/identicon/svg?seed=${cleanAddress}`,
      stats,
      following,
      followers,
    };
  } catch (error) {
    console.error("Error getting EIK profile:", error);
    return null;
  }
};
