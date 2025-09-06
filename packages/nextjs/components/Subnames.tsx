"use client";

import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Crown, ExternalLink, Heart, Loader2, RefreshCw } from "lucide-react";
import { useAccount } from "wagmi";
import { useUserSubnames } from "~~/lib/subnames";

export const Subnames = () => {
  const { address } = useAccount();
  const { subnames, isLoading, error, totalCount, creatorCount, fanCount, refetch } = useUserSubnames(address);

  // Remove the infinite logging

  if (!address) {
    return (
      <Card className="w-full">
        <CardHeader className="text-center">
          <CardTitle>Your Subnames</CardTitle>
          <CardDescription>Connect your wallet to view registered subnames</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card className="w-full">
        <CardHeader className="text-center">
          <CardTitle>Your Subnames</CardTitle>
          <CardDescription>Loading from blockchain...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center items-center py-4">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="w-full">
        <CardHeader className="text-center">
          <CardTitle>Your Subnames</CardTitle>
          <CardDescription>Error loading subnames</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center space-y-4">
            <p className="text-sm text-destructive">Failed to load contract events</p>
            <Button onClick={() => window.location.reload()} variant="outline">
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader className="text-center">
        <div className="flex items-center justify-between mb-2">
          <div></div>
          <CardTitle>Your Subnames</CardTitle>
          <Button onClick={() => refetch()} variant="ghost" size="sm" className="p-2" title="Refresh subnames">
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
        <CardDescription>
          {totalCount > 0
            ? `${totalCount} registered subname${totalCount === 1 ? "" : "s"}`
            : "No registered subnames yet"}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {totalCount > 0 ? (
          <>
            {/* Stats */}
            <div className="flex justify-center space-x-8">
              <div className="text-center">
                <div className="flex items-center justify-center space-x-1">
                  <Crown className="w-4 h-4 text-yellow-600" />
                  <p className="text-lg font-semibold">{creatorCount}</p>
                </div>
                <p className="text-xs text-muted-foreground">Creator</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center space-x-1">
                  <Heart className="w-4 h-4 text-pink-600" />
                  <p className="text-lg font-semibold">{fanCount}</p>
                </div>
                <p className="text-xs text-muted-foreground">Fan</p>
              </div>
            </div>

            {/* Subname List */}
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Registered Subnames</h4>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {subnames.map((subname, index) => (
                  <div
                    key={`${subname.txHash}-${index}`}
                    className="flex items-center justify-between p-3 rounded-lg border bg-card/50"
                  >
                    <div className="flex items-center space-x-3">
                      {subname.type === "creator" ? (
                        <Crown className="w-5 h-5 text-yellow-600" />
                      ) : (
                        <Heart className="w-5 h-5 text-pink-600" />
                      )}
                      <div>
                        <p className="text-sm font-medium">{subname.name}</p>
                        <p className="text-xs text-muted-foreground capitalize">{subname.type} subname</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <a
                        href={`https://sepolia.basescan.org/tx/${subname.txHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground hover:text-primary"
                        title="View on Basescan"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Debug Info */}
            <div className="text-xs text-muted-foreground text-center p-2 bg-muted rounded-md space-y-1">
              <p>📡 Data fetched from Durin registry on Base Sepolia</p>
              <p className="font-mono">Debug: Events found: {subnames.length}</p>
            </div>
          </>
        ) : (
          <div className="text-center text-muted-foreground space-y-4">
            <div className="py-6">
              <Crown className="w-12 h-12 mx-auto text-muted-foreground/50 mb-3" />
              <p>No subnames registered yet</p>
              <p className="text-xs mt-2">Register as a creator or fan to get started</p>
              {/* Debug info when no subnames found */}
              <div className="text-xs text-muted-foreground p-2 bg-muted rounded-md mt-4">
                <p>🔍 Debug Info:</p>
                <p>Address: {address}</p>
                <p>Loading: {isLoading ? "Yes" : "No"}</p>
                <p>Error: {error ? "Yes" : "No"}</p>
                <p>Events checked: CreatorRegistered & FanRegistered</p>
                <p>Contract: ENSSubnameRegistrar</p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
