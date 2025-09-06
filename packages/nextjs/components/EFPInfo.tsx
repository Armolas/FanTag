"use client";

import { Badge } from "./ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { ExternalLink, Heart, Users, Zap } from "lucide-react";

export const EFPInfo = () => {
  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center gap-2">
          <Heart className="w-5 h-5 text-red-500" />
          EFP Integration
        </CardTitle>
        <CardDescription>Powered by Ethereum Follow Protocol</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-center">
          <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
            <Zap className="w-3 h-3 mr-1" />
            Live EFP Integration
          </Badge>
        </div>

        <div className="space-y-3 text-sm">
          <div className="flex items-start gap-3">
            <Heart className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium">Real Following</p>
              <p className="text-muted-foreground">Follow creators using the Ethereum Follow Protocol</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Users className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium">Social Graph</p>
              <p className="text-muted-foreground">Your follows are stored on-chain as EFP List NFTs</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <ExternalLink className="w-4 h-4 text-purple-500 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium">Decentralized</p>
              <p className="text-muted-foreground">Compatible with other EFP-enabled applications</p>
            </div>
          </div>
        </div>

        <div className="text-xs text-muted-foreground text-center p-3 bg-muted/50 rounded-md">
          <p className="font-semibold mb-1">How it works:</p>
          <p>1. Click &ldquo;Follow&rdquo; to create/update your EFP List NFT</p>
          <p>2. Your follows are stored on-chain permanently</p>
          <p>3. Other EFP apps can read your social graph</p>
        </div>

        <div className="flex justify-center">
          <a
            href="https://efp.app"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-blue-500 hover:underline flex items-center gap-1"
          >
            <ExternalLink className="w-3 h-3" />
            Learn more about EFP
          </a>
        </div>
      </CardContent>
    </Card>
  );
};
