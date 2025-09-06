import { useScaffoldWriteContract } from "./scaffold-eth";

export const useRegisterFan = () => {
  const { writeContractAsync, isPending } = useScaffoldWriteContract("ENSSubnameRegistrar");

  const registerFan = async (creatorNode: string, label: string) => {
    return writeContractAsync({
      functionName: "registerFan",
      args: [creatorNode, label],
    });
  };

  return {
    registerFan,
    isPending,
  };
};
