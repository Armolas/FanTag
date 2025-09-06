"use client";

import { useEffect, useState } from "react";
import { Button } from "./ui/button";
import { Check, Heart, Loader2, Plus } from "lucide-react";
import { useAccount } from "wagmi";
import { checkFollowStatus } from "~~/lib/eik";
import { followCreator, unfollowCreator } from "~~/lib/follow";
import { notification } from "~~/utils/scaffold-eth";

interface EFPFollowButtonProps {
  creatorAddress: string;
  creatorName?: string;
  variant?: "default" | "outline" | "ghost";
  size?: "sm" | "default" | "lg";
  className?: string;
  showText?: boolean;
}

export const EFPFollowButton = ({
  creatorAddress,
  creatorName,
  variant = "default",
  size = "default",
  className = "",
  showText = true,
}: EFPFollowButtonProps) => {
  const { address: userAddress } = useAccount();
  const [isFollowing, setIsFollowing] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState(true);

  // Debug logging
  console.log("EFPFollowButton rendered:", {
    creatorAddress,
    creatorName,
    userAddress,
    isFollowing,
    isCheckingStatus,
    isLoading,
  });

  // Check follow status on mount and address change
  useEffect(() => {
    const checkStatus = async () => {
      if (!userAddress || !creatorAddress) {
        setIsFollowing(null);
        setIsCheckingStatus(false);
        return;
      }

      // Don't follow yourself
      if (userAddress.toLowerCase() === creatorAddress.toLowerCase()) {
        setIsFollowing(null);
        setIsCheckingStatus(false);
        return;
      }

      try {
        setIsCheckingStatus(true);
        const status = await checkFollowStatus(userAddress, creatorAddress);
        setIsFollowing(status);
      } catch (error) {
        console.error("Error checking follow status:", error);
        setIsFollowing(false);
      } finally {
        setIsCheckingStatus(false);
      }
    };

    checkStatus();
  }, [userAddress, creatorAddress]);

  const handleFollow = async () => {
    if (!userAddress) {
      notification.error("Please connect your wallet to follow creators");
      return;
    }

    setIsLoading(true);
    try {
      const result = await followCreator(creatorAddress, userAddress);

      if (result.success) {
        setIsFollowing(true);
        const creatorDisplay = creatorName || `${creatorAddress.slice(0, 6)}...${creatorAddress.slice(-4)}`;
        notification.success(
          `Successfully followed ${creatorDisplay}!` + (result.listTokenId ? ` EFP List: #${result.listTokenId}` : ""),
        );
      } else {
        notification.error(result.error || "Failed to follow creator");
      }
    } catch (error) {
      console.error("Follow error:", error);
      notification.error("Failed to follow creator");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUnfollow = async () => {
    if (!userAddress) {
      notification.error("Please connect your wallet");
      return;
    }

    setIsLoading(true);
    try {
      const result = await unfollowCreator(creatorAddress, userAddress);

      if (result.success) {
        setIsFollowing(false);
        const creatorDisplay = creatorName || `${creatorAddress.slice(0, 6)}...${creatorAddress.slice(-4)}`;
        notification.success(`Unfollowed ${creatorDisplay}`);
      } else {
        notification.error(result.error || "Failed to unfollow creator");
      }
    } catch (error) {
      console.error("Unfollow error:", error);
      notification.error("Failed to unfollow creator");
    } finally {
      setIsLoading(false);
    }
  };

  // Don't render if user is trying to follow themselves
  if (userAddress && userAddress.toLowerCase() === creatorAddress.toLowerCase()) {
    return null;
  }

  // Show connecting state if no wallet connected
  if (!userAddress) {
    return (
      <Button variant="outline" size={size} className={className} disabled>
        <Heart className="w-4 h-4 mr-2" />
        {showText && "Connect Wallet"}
      </Button>
    );
  }

  // Show loading state while checking status
  if (isCheckingStatus) {
    return (
      <Button variant="ghost" size={size} className={className} disabled>
        <Loader2 className="w-4 h-4 animate-spin mr-2" />
        {showText && "Checking..."}
      </Button>
    );
  }

  // Show follow/unfollow button
  return (
    <Button
      variant={isFollowing ? "outline" : variant}
      size={size}
      className={className}
      onClick={isFollowing ? handleUnfollow : handleFollow}
      disabled={isLoading}
    >
      {isLoading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin mr-2" />
          {showText && (isFollowing ? "Unfollowing..." : "Following...")}
        </>
      ) : isFollowing ? (
        <>
          <Check className="w-4 h-4 mr-2 text-green-600" />
          {showText && "Following"}
        </>
      ) : (
        <>
          <Plus className="w-4 h-4 mr-2" />
          {showText && "Follow"}
        </>
      )}
    </Button>
  );
};

// Compact version without text
export const EFPFollowButtonCompact = (props: Omit<EFPFollowButtonProps, "showText">) => (
  <EFPFollowButton {...props} showText={false} size="sm" />
);

// Large version with enhanced styling
export const EFPFollowButtonLarge = (props: EFPFollowButtonProps) => (
  <EFPFollowButton {...props} size="lg" className={`font-semibold ${props.className || ""}`} />
);
