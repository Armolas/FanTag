import { useScaffoldWriteContract } from "./scaffold-eth";

export const useRegisterCreator = () => {
  const { writeContractAsync, isPending } = useScaffoldWriteContract("ENSSubnameRegistrar");

  const registerCreator = async (label: string, creatorAddr: `0x${string}`) => {
    return writeContractAsync({
      functionName: "registerCreator",
      args: [label, creatorAddr],
    });
  };

  return {
    registerCreator,
    isPending,
  };
};
