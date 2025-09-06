// Real EFP (Ethereum Follow Protocol) follow functionality
import { followCreatorEFP, unfollowCreatorEFP } from "./efp";

export interface FollowResult {
  success: boolean;
  txHash?: string;
  error?: string;
  listTokenId?: string;
}

// Follow a creator using the real EFP protocol
export const followCreator = async (creatorAddress: string, userAddress: string): Promise<FollowResult> => {
  try {
    console.log(`EFP Follow: ${userAddress} follows ${creatorAddress}`);

    // Use real EFP implementation with creator-specific tags
    const result = await followCreatorEFP(userAddress, creatorAddress, ["follow", "creator", "fantag"]);

    return result;
  } catch (error) {
    console.error("Follow failed:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Follow failed",
    };
  }
};

// Unfollow a creator using the real EFP protocol
export const unfollowCreator = async (creatorAddress: string, userAddress: string): Promise<FollowResult> => {
  try {
    console.log(`EFP Unfollow: ${userAddress} unfollows ${creatorAddress}`);

    // Use real EFP implementation
    const result = await unfollowCreatorEFP(userAddress, creatorAddress);

    return result;
  } catch (error) {
    console.error("Unfollow failed:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unfollow failed",
    };
  }
};
