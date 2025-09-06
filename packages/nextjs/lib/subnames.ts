// Fetch registered subnames from Durin registry and contract events
import { useEffect, useMemo, useState } from "react";
import { useScaffoldEventHistory } from "~~/hooks/scaffold-eth";

export interface RegisteredSubname {
  name: string;
  type: "creator" | "fan";
  txHash: string;
  blockNumber: number;
  timestamp?: number;
  creatorNode?: string;
  fanNode?: string;
}

// Hook to get user's registered subnames from contract events
export const useUserSubnames = (userAddress: string | undefined) => {
  const [forceRefreshKey, setForceRefreshKey] = useState(0);

  // Get CreatorRegistered events where the user is the owner
  const {
    data: creatorEvents,
    isLoading: creatorLoading,
    error: creatorError,
    refetch: refetchCreator,
  } = useScaffoldEventHistory({
    contractName: "ENSSubnameRegistrar",
    eventName: "CreatorRegistered",
    fromBlock: 30662207n, // Use actual deployed block
    filters: { owner: userAddress },
    watch: true,
    enabled: !!userAddress,
    blocksBatchSize: 1000, // Larger batch size for better performance
  });

  // Get FanRegistered events where the user is the owner
  const {
    data: fanEvents,
    isLoading: fanLoading,
    error: fanError,
    refetch: refetchFan,
  } = useScaffoldEventHistory({
    contractName: "ENSSubnameRegistrar",
    eventName: "FanRegistered",
    fromBlock: 30662207n, // Use actual deployed block
    filters: { owner: userAddress },
    watch: true,
    enabled: !!userAddress,
    blocksBatchSize: 1000,
  });

  // Manual refetch function with force refresh
  const refetchAll = () => {
    console.log("Manually refetching subnames...");
    setForceRefreshKey(prev => prev + 1);
    refetchCreator();
    refetchFan();
  };

  // Memoize the subnames processing to prevent infinite loops
  const subnames = useMemo(() => {
    const result: RegisteredSubname[] = [];

    // Process creator events
    if (creatorEvents) {
      creatorEvents.forEach(event => {
        if (event.args) {
          result.push({
            name: `${event.args.label}.fantoken.eth`,
            type: "creator",
            txHash: event.transactionHash || "",
            blockNumber: Number(event.blockNumber || 0),
            creatorNode: event.args.creatorNode || "",
          });
        }
      });
    }

    // Process fan events
    if (fanEvents) {
      fanEvents.forEach(event => {
        if (event.args) {
          console.log("Processing fan event:", event);
          result.push({
            name: `${event.args.label}.${event.args.creatorLabel || "fantoken.eth"}`, // This would need proper creator name resolution
            type: "fan",
            txHash: event.transactionHash || "",
            blockNumber: Number(event.blockNumber || 0),
            fanNode: event.args.fanNode || "",
          });
        }
      });
    }

    // Sort by block number (newest first)
    result.sort((a, b) => b.blockNumber - a.blockNumber);
    return result;
  }, [creatorEvents, fanEvents, forceRefreshKey]);

  const isLoading = creatorLoading || fanLoading;
  const hasErrors = creatorError || fanError;

  // Log any errors
  if (creatorError) console.error("Creator events error:", creatorError);
  if (fanError) console.error("Fan events error:", fanError);

  // Detailed debug logging
  console.log("Subnames Hook Debug:", {
    userAddress: userAddress?.slice(0, 8) + "...",
    creatorEvents: {
      count: creatorEvents?.length || 0,
      loading: creatorLoading,
      error: !!creatorError,
      rawData: creatorEvents?.[0] ? "has data" : "no data",
    },
    fanEvents: {
      count: fanEvents?.length || 0,
      loading: fanLoading,
      error: !!fanError,
      rawData: fanEvents?.[0] ? "has data" : "no data",
    },
    processedSubnames: subnames.length,
    contractConfig: {
      contract: "ENSSubnameRegistrar",
      fromBlock: "30662207",
      enabled: !!userAddress,
    },
  });

  return {
    subnames,
    isLoading,
    error: hasErrors,
    totalCount: subnames.length,
    creatorCount: subnames.filter(s => s.type === "creator").length,
    fanCount: subnames.filter(s => s.type === "fan").length,
    refetch: refetchAll,
  };
};

// Alternative hook using direct contract queries instead of event history
export const useUserSubnamesDirect = (userAddress: string | undefined) => {
  const [subnames, setSubnames] = useState<RegisteredSubname[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userAddress) {
      setSubnames([]);
      setIsLoading(false);
      return;
    }

    const fetchSubnames = async () => {
      try {
        setIsLoading(true);
        setError(null);
        console.log("Fetching subnames directly for:", userAddress);

        // For now, return empty array but with proper loading states
        // In a real implementation, this would query the contract directly
        // or use a more reliable event fetching method

        setSubnames([]);
        setIsLoading(false);
      } catch (err) {
        console.error("Error fetching subnames directly:", err);
        setError(err instanceof Error ? err.message : "Unknown error");
        setIsLoading(false);
      }
    };

    fetchSubnames();
  }, [userAddress]);

  return {
    subnames,
    isLoading,
    error,
    totalCount: subnames.length,
    creatorCount: subnames.filter(s => s.type === "creator").length,
    fanCount: subnames.filter(s => s.type === "fan").length,
  };
};

// Function to get all subnames for a user (alternative approach using direct contract calls)
export const fetchUserSubnamesDirect = async (_userAddress: string): Promise<RegisteredSubname[]> => {
  try {
    // This would require querying the blockchain for events
    // For now, we'll return a placeholder
    console.log("fetchUserSubnamesDirect called for:", _userAddress);
    return [];
  } catch (error) {
    console.error("Error fetching subnames:", error);
    return [];
  }
};
