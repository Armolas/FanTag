"use client";

import { useScaffoldEventHistory } from "~~/hooks/scaffold-eth";

// Simple test component to check if event fetching works at all
export const EventTest = () => {
  // Test fetching ALL CreatorRegistered events (no filters)
  const {
    data: allCreatorEvents,
    isLoading,
    error,
  } = useScaffoldEventHistory({
    contractName: "ENSSubnameRegistrar",
    eventName: "CreatorRegistered",
    fromBlock: 30662207n,
    watch: false, // Don't watch for now, just get historical
    enabled: true,
    blocksBatchSize: 1000,
  });

  console.log("Event Test Results:", {
    totalEvents: allCreatorEvents?.length || 0,
    isLoading,
    hasError: !!error,
    sampleEvent: allCreatorEvents?.[0]
      ? {
          owner: allCreatorEvents[0].args?.owner,
          label: allCreatorEvents[0].args?.label,
          blockNumber: allCreatorEvents[0].blockNumber,
          transactionHash: allCreatorEvents[0].transactionHash,
        }
      : "No events",
  });

  return (
    <div className="p-4 border rounded-lg bg-gray-50 dark:bg-gray-800">
      <h3 className="font-medium mb-2">Event Test Results</h3>
      <p>Total Creator Events: {allCreatorEvents?.length || 0}</p>
      <p>Loading: {isLoading ? "Yes" : "No"}</p>
      <p>Error: {error ? "Yes" : "No"}</p>
      {allCreatorEvents?.length > 0 && (
        <div className="mt-2">
          <p className="text-sm">Sample event details:</p>
          <div className="text-xs bg-white dark:bg-gray-900 p-2 rounded">
            <p>Owner: {allCreatorEvents[0].args?.owner}</p>
            <p>Label: {allCreatorEvents[0].args?.label}</p>
            <p>Block: {allCreatorEvents[0].blockNumber?.toString()}</p>
            <p>Tx: {allCreatorEvents[0].transactionHash}</p>
          </div>
        </div>
      )}
    </div>
  );
};
