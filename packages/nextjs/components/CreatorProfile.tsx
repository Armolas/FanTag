"use client";

import { useState } from "react";
import { EFPFollowButton } from "./EFPFollowButton";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { ChevronUp, Loader2, Search, UserPlus, Users } from "lucide-react";
import { isAddress } from "viem";
import { Address } from "~~/components/scaffold-eth";
import { getEIKProfile } from "~~/lib/eik";
import { resolveENSProfile } from "~~/lib/ens";
import { notification } from "~~/utils/scaffold-eth";

interface CreatorProfileData {
  address: string;
  ensName?: string;
  avatar?: string;
  description?: string;
  followerCount: number;
  followingCount: number;
  followers: Array<{ address: string; ens?: string }>;
  following: Array<{ address: string; ens?: string }>;
}

export const CreatorProfile = () => {
  const [searchInput, setSearchInput] = useState("");
  const [creatorProfile, setCreatorProfile] = useState<CreatorProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showFollowers, setShowFollowers] = useState(false);
  const [showFollowing, setShowFollowing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const searchCreator = async (creatorInput: string) => {
    if (!creatorInput.trim()) {
      notification.error("Please enter a creator address or ENS name");
      return;
    }

    const trimmedInput: string = creatorInput.trim();
    if (!isAddress(trimmedInput as `0x${string}`) && !trimmedInput.endsWith(".eth")) {
      notification.error("Please enter a valid Ethereum address or ENS name");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      console.log("Searching for creator:", trimmedInput);

      // Get ENS profile and EIK data in parallel
      const [ensProfile, eikProfile] = await Promise.all([
        resolveENSProfile(trimmedInput),
        getEIKProfile(trimmedInput),
      ]);

      if (!ensProfile) {
        setError("Could not resolve creator profile");
        return;
      }

      const profileData: CreatorProfileData = {
        address: ensProfile.address,
        ensName: ensProfile.name,
        avatar: ensProfile.avatar,
        description: ensProfile.description,
        followerCount: eikProfile?.stats.followers_count || 0,
        followingCount: eikProfile?.stats.following_count || 0,
        followers: eikProfile?.followers || [],
        following: eikProfile?.following || [],
      };

      setCreatorProfile(profileData);
      console.log("Creator profile loaded:", profileData);
    } catch (error) {
      console.error("Error searching creator:", error);
      setError("Failed to load creator profile");
      notification.error("Failed to load creator profile");
    } finally {
      setIsLoading(false);
    }
  };

  const UserCard = ({ user }: { user: { address: string; ens?: string } }) => (
    <div className="flex items-center space-x-3 p-2 rounded-lg bg-muted/50">
      <img
        src={`https://api.dicebear.com/7.x/identicon/svg?seed=${user.address}`}
        alt={user.ens || user.address}
        className="w-8 h-8 rounded-full"
      />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">
          {user.ens || `${user.address.slice(0, 6)}...${user.address.slice(-4)}`}
        </p>
        <p className="text-xs text-muted-foreground truncate">{user.address}</p>
      </div>
    </div>
  );

  return (
    <Card className="w-full">
      <CardHeader className="text-center">
        <CardTitle>Discover Creators</CardTitle>
        <CardDescription>Search and follow your favorite creators</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search Input */}
        <div className="flex space-x-2">
          <Input
            placeholder="Enter creator address or ENS"
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            disabled={isLoading}
            onKeyDown={e => e.key === "Enter" && searchCreator(searchInput)}
          />
          <Button onClick={() => searchCreator(searchInput)} disabled={isLoading} size="icon">
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          </Button>
        </div>

        {/* Error State */}
        {error && (
          <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        {/* Creator Profile Display */}
        {creatorProfile && (
          <div className="space-y-4">
            {/* Avatar and Basic Info */}
            <div className="text-center">
              <img
                src={
                  creatorProfile.avatar || `https://api.dicebear.com/7.x/identicon/svg?seed=${creatorProfile.address}`
                }
                alt="Creator Avatar"
                className="w-16 h-16 rounded-full border-2 border-primary mx-auto"
                onError={e => {
                  e.currentTarget.src = `https://api.dicebear.com/7.x/identicon/svg?seed=${creatorProfile.address}`;
                }}
              />
              <div className="mt-2">
                {creatorProfile.ensName ? (
                  <p className="text-lg font-semibold text-primary">{creatorProfile.ensName}</p>
                ) : (
                  <p className="text-sm text-muted-foreground">No ENS name</p>
                )}
                {isAddress(creatorProfile.address) ? (
                  <Address address={creatorProfile.address as `0x${string}`} size="sm" />
                ) : (
                  <p className="text-sm text-muted-foreground font-mono">{creatorProfile.address}</p>
                )}
              </div>
            </div>

            {/* Description */}
            {creatorProfile.description && (
              <div className="text-center">
                <p className="text-sm text-muted-foreground">{creatorProfile.description}</p>
              </div>
            )}

            {/* Follow Stats */}
            <div className="flex justify-center space-x-8">
              <button
                onClick={() => setShowFollowers(!showFollowers)}
                className="text-center hover:bg-muted/50 p-2 rounded-lg transition-colors"
              >
                <div className="flex items-center justify-center space-x-1">
                  <Users className="w-4 h-4" />
                  <p className="text-lg font-semibold">{creatorProfile.followerCount}</p>
                </div>
                <p className="text-xs text-muted-foreground">Followers</p>
              </button>
              <button
                onClick={() => setShowFollowing(!showFollowing)}
                className="text-center hover:bg-muted/50 p-2 rounded-lg transition-colors"
              >
                <div className="flex items-center justify-center space-x-1">
                  <UserPlus className="w-4 h-4" />
                  <p className="text-lg font-semibold">{creatorProfile.followingCount}</p>
                </div>
                <p className="text-xs text-muted-foreground">Following</p>
              </button>
            </div>

            {/* EFP Follow Button */}
            <div className="flex justify-center">
              <EFPFollowButton
                creatorAddress={creatorProfile.address}
                creatorName={creatorProfile.ensName}
                size="lg"
                className="w-full max-w-xs"
              />
            </div>

            {/* Debug Info */}
            <div className="text-xs text-center text-muted-foreground">
              <p>Creator Address: {creatorProfile.address}</p>
              <p>EFP Button should be above</p>
            </div>

            {/* Followers List */}
            {showFollowers && creatorProfile.followers.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-medium">Followers</h4>
                  <ChevronUp className="w-4 h-4 cursor-pointer" onClick={() => setShowFollowers(false)} />
                </div>
                <div className="space-y-1 max-h-40 overflow-y-auto">
                  {creatorProfile.followers.map((follower, index) => (
                    <UserCard key={`${follower.address}-${index}`} user={follower} />
                  ))}
                </div>
              </div>
            )}

            {/* Following List */}
            {showFollowing && creatorProfile.following.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-medium">Following</h4>
                  <ChevronUp className="w-4 h-4 cursor-pointer" onClick={() => setShowFollowing(false)} />
                </div>
                <div className="space-y-1 max-h-40 overflow-y-auto">
                  {creatorProfile.following.map((following, index) => (
                    <UserCard key={`${following.address}-${index}`} user={following} />
                  ))}
                </div>
              </div>
            )}

            {/* Data Source Info */}
            <div className="text-xs text-muted-foreground text-center p-2 bg-muted rounded-md">
              <p>🔗 Social data powered by EIK (Ethereum Identity Kit)</p>
            </div>
          </div>
        )}

        {/* Instructions when no creator loaded */}
        {!creatorProfile && !isLoading && !error && (
          <div className="text-center text-muted-foreground py-6">
            <Search className="w-12 h-12 mx-auto text-muted-foreground/50 mb-3" />
            <p>Search for creators to follow</p>
            <p className="text-xs mt-2">Enter an ENS name (alice.eth) or Ethereum address</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
