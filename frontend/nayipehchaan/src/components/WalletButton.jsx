import { Button } from "@/components/ui/button";
import { useWeb3 } from "../lib/Web3Context";
import { Wallet, Loader2 } from "lucide-react";

export function WalletButton() {
  const { isConnected, address, connectWallet, isLoading } = useWeb3();

  if (isConnected) {
    return (
      <div className="flex items-center space-x-2">
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
        <span className="text-sm font-medium">
          {`${address.slice(0, 6)}...${address.slice(-4)}`}
        </span>
      </div>
    );
  }

  return (
    <Button
      variant="outline"
      onClick={connectWallet}
      disabled={isLoading}
      className="rounded-full"
    >
      {isLoading ? (
        <>
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          Connecting...
        </>
      ) : (
        <>
          <Wallet className="w-4 h-4 mr-2" />
          Connect Wallet
        </>
      )}
    </Button>
  );
}
