"use client";

import type { NextPage } from "next";
import { useAccount } from "wagmi";
import { Creator } from "~~/components/Creator";
import { CreatorProfile } from "~~/components/CreatorProfile";
import { Fan } from "~~/components/Fan";
import { Profile } from "~~/components/Profile";
import { Subnames } from "~~/components/Subnames";

const Home: NextPage = () => {
  const { address: connectedAddress } = useAccount();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-4">
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">FanTag</span>
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Create and claim ENS subdomains for creators and their communities. Connect with your favorite creators
            through decentralized identity.
          </p>
        </div>

        {/* Main Content */}
        <div className="max-w-6xl mx-auto">
          {!connectedAddress ? (
            <div className="text-center">
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 max-w-md mx-auto">
                <h2 className="text-2xl font-semibold mb-4">Welcome to FanTag</h2>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Connect your wallet to start creating and claiming ENS subdomains
                </p>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  <p>🎯 Register as a creator</p>
                  <p>🎪 Claim fan subdomains</p>
                  <p>🔗 Build your Web3 identity</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-12">
              {/* Full-width stacked sections */}
              <div className="space-y-8 w-screen max-w-3xl mx-auto">
                <Profile />
                <Subnames />
                <CreatorProfile />
              </div>

              {/* Actions Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex justify-center">
                  <Creator />
                </div>
                <div className="flex justify-center">
                  <Fan />
                </div>
              </div>

              {/* Info Section */}
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold mb-4 text-center">How FanTag Works</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                  <div className="space-y-2">
                    <div className="text-2xl">🎨</div>
                    <h4 className="font-medium">Creators Register</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Artists, musicians, and creators claim their .fantoken.eth domain
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div className="text-2xl">🎪</div>
                    <h4 className="font-medium">Fans Follow</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Fans who follow creators can claim subdomains like alice.creator.fantoken.eth
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div className="text-2xl">🌐</div>
                    <h4 className="font-medium">Web3 Identity</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Build your decentralized identity with ENS and social connections
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
