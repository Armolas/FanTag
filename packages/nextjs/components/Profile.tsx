"use client";

import { useEffect, useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { ExternalLink, UserPlus, Users } from "lucide-react";
import { useAccount } from "wagmi";
import { Address } from "~~/components/scaffold-eth";
import type { EIKProfile, EIKUser } from "~~/lib/eik";
// import { EFPFollowButton } from "./EFPFollowButton";
// Dynamic imports for client-side only modules
import type { ENSProfile } from "~~/lib/ens";

interface CombinedProfile {
  ens: ENSProfile;
  eik: EIKProfile | null;
}

export const Profile = () => {
  const { address } = useAccount();
  const [profile, setProfile] = useState<CombinedProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showFollowing, setShowFollowing] = useState(false);
  const [showFollowers, setShowFollowers] = useState(false);

  useEffect(() => {
    // Only run on client side
    if (typeof window !== "undefined" && address) {
      fetchProfile(address);
    } else if (!address) {
      setProfile(null);
      setError(null);
    }
  }, [address]);

  const fetchProfile = async (userAddress: string) => {
    // Additional client-side check
    if (typeof window === "undefined") {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Dynamic imports for client-side only
      const [{ resolveENSProfile }, { getEIKProfile }] = await Promise.all([
        import("~~/lib/ens"),
        import("~~/lib/eik"),
      ]);

      // Fetch ENS and EIK data in parallel
      const [ensProfile, eikProfile] = await Promise.all([resolveENSProfile(userAddress), getEIKProfile(userAddress)]);

      if (ensProfile) {
        setProfile({
          ens: ensProfile,
          eik: eikProfile,
        });
      } else {
        setError("Could not resolve profile data");
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
      setError("Failed to load profile");
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  const UserCard = ({ user }: { user: EIKUser }) => (
    <div className="flex items-center space-x-3 p-2 rounded-lg bg-muted/50">
      <img
        src={user.avatar || `https://api.dicebear.com/7.x/identicon/svg?seed=${user.address}`}
        alt={user.ens || user.address}
        className="w-8 h-8 rounded-full"
      />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">
          {user.ens || `${user.address.slice(0, 6)}...${user.address.slice(-4)}`}
        </p>
        <p className="text-xs text-muted-foreground truncate">{user.address}</p>
      </div>
      <ExternalLink className="w-4 h-4 text-muted-foreground" />
    </div>
  );

  if (!address) {
    return (
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle>Your Profile</CardTitle>
          <CardDescription>Connect your wallet to view profile</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (loading) {
    return (
      <Card className="w-full">
        <CardHeader className="text-center">
          <CardTitle>Your Profile</CardTitle>
          <CardDescription>Loading real ENS and EIK data...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="w-full">
        <CardHeader className="text-center">
          <CardTitle>Your Profile</CardTitle>
          <CardDescription>Error loading profile</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center space-y-4">
            <p className="text-sm text-destructive">{error}</p>
            <Button onClick={() => fetchProfile(address)} variant="outline">
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader className="text-center">
        <CardTitle>Your Profile</CardTitle>
        <CardDescription>Your Web3 identity powered by ENS & EIK</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {profile ? (
          <>
            {/* Avatar */}
            <div className="flex justify-center">
              <img
                src={profile.ens.avatar || `https://api.dicebear.com/7.x/identicon/svg?seed=${address}`}
                alt="Profile Avatar"
                className="w-16 h-16 rounded-full border-2 border-primary"
                onError={e => {
                  e.currentTarget.src = `https://api.dicebear.com/7.x/identicon/svg?seed=${address}`;
                }}
              />
            </div>

            {/* ENS Name */}
            <div className="text-center">
              {profile.ens.name ? (
                <p className="text-lg font-semibold text-primary">{profile.ens.name}</p>
              ) : (
                <p className="text-sm text-muted-foreground">No ENS name</p>
              )}
              <div className="mt-1 flex justify-center">
                <Address address={address} size="sm" />
              </div>
            </div>

            {/* ENS Description */}
            {profile.ens.description && (
              <div className="text-center">
                <p className="text-sm text-muted-foreground">{profile.ens.description}</p>
              </div>
            )}

            {/* EIK Social Stats */}
            {profile.eik && (
              <div className="flex justify-center space-x-8">
                <button
                  onClick={() => setShowFollowers(!showFollowers)}
                  className="text-center hover:bg-muted/50 p-2 rounded-lg transition-colors"
                >
                  <p className="text-lg font-semibold">{profile.eik.stats.followers_count}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Users className="w-3 h-3" /> Followers
                  </p>
                </button>
                <button
                  onClick={() => setShowFollowing(!showFollowing)}
                  className="text-center hover:bg-muted/50 p-2 rounded-lg transition-colors"
                >
                  <p className="text-lg font-semibold">{profile.eik.stats.following_count}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <UserPlus className="w-3 h-3" /> Following
                  </p>
                </button>
              </div>
            )}

            {/* Followers List */}
            {showFollowers && profile.eik && profile.eik.followers.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Recent Followers</h4>
                <div className="space-y-1 max-h-40 overflow-y-auto">
                  {profile.eik.followers.map((follower, index) => (
                    <UserCard key={`${follower.address}-${index}`} user={follower} />
                  ))}
                </div>
              </div>
            )}

            {/* Following List */}
            {showFollowing && profile.eik && profile.eik.following.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Recently Following</h4>
                <div className="space-y-1 max-h-40 overflow-y-auto">
                  {profile.eik.following.map((following, index) => (
                    <UserCard key={`${following.address}-${index}`} user={following} />
                  ))}
                </div>
              </div>
            )}

            {/* ENS Social Links */}
            {(profile.ens.twitter || profile.ens.github || profile.ens.website) && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-center">ENS Social Links</h4>
                <div className="flex justify-center space-x-4 text-sm">
                  {profile.ens.twitter && (
                    <a
                      href={
                        profile.ens.twitter.startsWith("http")
                          ? profile.ens.twitter
                          : `https://twitter.com/${profile.ens.twitter}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-500 hover:underline flex items-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3" /> Twitter
                    </a>
                  )}
                  {profile.ens.github && (
                    <a
                      href={
                        profile.ens.github.startsWith("http")
                          ? profile.ens.github
                          : `https://github.com/${profile.ens.github}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-700 dark:text-gray-300 hover:underline flex items-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3" /> GitHub
                    </a>
                  )}
                  {profile.ens.website && (
                    <a
                      href={profile.ens.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-green-600 hover:underline flex items-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3" /> Website
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Data Sources */}
            <div className="text-xs text-muted-foreground text-center p-2 bg-muted rounded-md space-y-1">
              <p>🌐 ENS data from Sepolia testnet</p>
              <p>🔗 Social graph via Ethereum Identity Kit (EIK)</p>
              {!profile.eik && <p className="text-amber-600">⚠️ No EIK profile found</p>}
            </div>
          </>
        ) : (
          <div className="text-center text-muted-foreground space-y-4">
            <p>No profile data available</p>
            <p className="text-xs">Register as a creator or fan to build your profile</p>
            <Button onClick={() => fetchProfile(address)} variant="outline">
              Refresh Profile
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
