import { Button } from "./ui/button";
import { useWeb3 } from "../lib/Web3Context";
import { Wallet, Loader2, Crown, User, Building } from "lucide-react";

export function WalletButton() {
  const { isConnected, address, connectWallet, isLoading, isRegistered, userType, isFounder } = useWeb3();

  if (isConnected) {
    return (
      <div className="flex items-center space-x-2">
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          {isFounder ? (
            <Crown className="w-4 h-4 text-yellow-600" />
          ) : isRegistered ? (
            userType === 1 || userType === 'individual' ? (
              <User className="w-4 h-4 text-blue-600" />
            ) : (
              <Building className="w-4 h-4 text-purple-600" />
            )
          ) : null}
        </div>
        <span className="text-sm font-medium">
          {`${address.slice(0, 6)}...${address.slice(-4)}`}
        </span>
        {isRegistered && (
          <span className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded-full">
            {isFounder ? 'Founder' : userType === 1 || userType === 'individual' ? 'Worker' : 'Company'}
          </span>
        )}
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
