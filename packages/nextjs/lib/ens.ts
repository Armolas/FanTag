import { addEnsContracts } from "@ensdomains/ensjs";
import { getAddressRecord, getName, getTextRecord } from "@ensdomains/ensjs/public";
import { createPublicClient, http } from "viem";
import { mainnet, sepolia } from "viem/chains";

// Lazy-loaded clients to avoid SSR issues
let sepoliaClient: any = null;
let mainnetClient: any = null;
let publicClient: any = null;

const getSepoliaClient = () => {
  if (!sepoliaClient) {
    sepoliaClient = createPublicClient({
      chain: addEnsContracts(sepolia),
      transport: http(),
    });
  }
  return sepoliaClient;
};

const getMainnetClient = () => {
  if (!mainnetClient) {
    mainnetClient = createPublicClient({
      chain: addEnsContracts(mainnet),
      transport: http(),
    });
  }
  return mainnetClient;
};

const getPublicClient = () => {
  if (!publicClient) {
    publicClient = getSepoliaClient();
  }
  return publicClient;
};

// Export the lazy-loaded clients
export { getSepoliaClient as sepoliaClient, getMainnetClient as mainnetClient, getPublicClient as publicClient };

export interface ENSProfile {
  name?: string;
  address: string;
  avatar?: string;
  description?: string;
  twitter?: string;
  github?: string;
  website?: string;
  email?: string;
}

export const resolveENSProfile = async (input: string): Promise<ENSProfile | null> => {
  try {
    // Client-side only check
    if (typeof window === "undefined") {
      return null;
    }

    console.log("Resolving ENS profile for:", input);

    let resolvedAddress: string;
    let ensName: string | undefined;

    // Check if input is an ENS name
    if (input.endsWith(".eth")) {
      console.log("Input is an ENS name, resolving to address:", input);

      // Try to resolve ENS name to address on mainnet first, then sepolia
      let addressRecord = await getAddressRecord(getMainnetClient(), {
        name: input,
      }).catch(() => null);

      if (!addressRecord) {
        console.log("Trying sepolia for ENS resolution...");
        addressRecord = await getAddressRecord(getSepoliaClient(), {
          name: input,
        }).catch(() => null);
      }

      if (addressRecord && addressRecord.value) {
        resolvedAddress = addressRecord.value;
        ensName = input;
        console.log("Resolved ENS name to address:", resolvedAddress);
      } else {
        console.log("Could not resolve ENS name to address");
        return null;
      }
    } else {
      // Input is already an address
      resolvedAddress = input;
    }

    // If we don't already have an ENS name, try reverse resolution
    if (!ensName) {
      console.log("Attempting reverse ENS lookup for:", resolvedAddress);
      let reverseResult = await getName(getPublicClient(), {
        address: resolvedAddress as `0x${string}`,
      }).catch(() => null);

      console.log("Sepolia ENS lookup result:", reverseResult);

      // If no ENS name found on Sepolia, try mainnet as fallback
      if (!reverseResult?.name) {
        console.log("Trying mainnet ENS lookup as fallback...");
        reverseResult = await getName(getMainnetClient(), {
          address: resolvedAddress as `0x${string}`,
        }).catch(() => null);
        console.log("Mainnet ENS lookup result:", reverseResult);
      }

      if (reverseResult && reverseResult.name) {
        ensName = reverseResult.name;
      }
    }

    if (ensName) {
      // If we found an ENS name, get more profile data
      console.log("Found ENS name:", ensName);

      // Try to get text records from mainnet (more likely to have data)
      const textRecordClient = getMainnetClient();

      const text_description = await getTextRecord(textRecordClient, {
        name: ensName,
        key: "description",
      }).catch(() => null);

      const text_twitter = await getTextRecord(textRecordClient, {
        name: ensName,
        key: "com.twitter",
      }).catch(() => null);

      const text_github = await getTextRecord(textRecordClient, {
        name: ensName,
        key: "com.github",
      }).catch(() => null);

      const text_website = await getTextRecord(textRecordClient, {
        name: ensName,
        key: "url",
      }).catch(() => null);

      const text_email = await getTextRecord(textRecordClient, {
        name: ensName,
        key: "email",
      }).catch(() => null);

      return {
        name: ensName,
        address: resolvedAddress,
        avatar: `https://metadata.ens.domains/mainnet/avatar/${ensName}`,
        description: text_description || undefined,
        twitter: text_twitter || undefined,
        github: text_github || undefined,
        website: text_website || undefined,
        email: text_email || undefined,
      };
    }

    // No ENS name found, return basic profile
    console.log("No ENS name found for address:", resolvedAddress);
    return {
      address: resolvedAddress,
      avatar: `https://api.dicebear.com/7.x/identicon/svg?seed=${resolvedAddress}`,
    };
  } catch (error) {
    console.error("Error resolving ENS profile:", error);
    return {
      address: input,
      avatar: `https://api.dicebear.com/7.x/identicon/svg?seed=${input}`,
    };
  }
};
