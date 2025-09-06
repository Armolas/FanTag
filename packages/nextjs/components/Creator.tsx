import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { useAccount } from "wagmi";
import { useRegisterCreator } from "~~/hooks/useRegisterCreator";
import { notification } from "~~/utils/scaffold-eth";

export const Creator = () => {
  const { address } = useAccount();
  const [label, setLabel] = useState("");
  const [registeredENS, setRegisteredENS] = useState<string | null>(null);
  const { registerCreator, isPending } = useRegisterCreator();

  const handleRegister = async () => {
    if (!address) {
      notification.error("Please connect your wallet first");
      return;
    }

    if (!label.trim()) {
      notification.error("Please enter a creator label");
      return;
    }

    try {
      const result = await registerCreator(label.trim(), address as `0x${string}`);

      if (result) {
        const ensName = `${label.trim()}.fantoken.eth`;
        setRegisteredENS(ensName);
        notification.success(`Creator registered successfully! Your ENS: ${ensName}`);
        setLabel("");
      }
    } catch (error: any) {
      console.error("Registration failed:", error);
      notification.error(error?.message || "Registration failed");
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <CardTitle>Register as Creator</CardTitle>
        <CardDescription>Create your creator.fantoken.eth subdomain</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {registeredENS ? (
          <div className="text-center space-y-4">
            <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <p className="text-green-800 dark:text-green-200 font-medium">🎉 Registration Successful!</p>
              <p className="text-green-700 dark:text-green-300 text-sm mt-1">
                Your ENS: <strong>{registeredENS}</strong>
              </p>
            </div>
            <Button variant="outline" onClick={() => setRegisteredENS(null)} className="w-full">
              Register Another Creator
            </Button>
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <label htmlFor="creator-label" className="text-sm font-medium">
                Creator Label
              </label>
              <Input
                id="creator-label"
                placeholder="e.g. davido, taylorswift"
                value={label}
                onChange={e => setLabel(e.target.value)}
                disabled={isPending}
              />
              <p className="text-xs text-muted-foreground">This will create: {label || "your-label"}.fantoken.eth</p>
            </div>

            <Button onClick={handleRegister} disabled={isPending || !address || !label.trim()} className="w-full">
              {isPending ? "Registering..." : "Register as Creator"}
            </Button>

            {!address && (
              <p className="text-sm text-muted-foreground text-center">Please connect your wallet to register</p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
};
