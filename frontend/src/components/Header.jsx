
import { Button } from "./ui/button";
import { WalletButton } from "./WalletButton";
import { useNavigate } from "react-router-dom";
import { useWeb3 } from "../lib/Web3Context";
import { UserRound, Building, Crown, ExternalLink } from "lucide-react";

export function Header() {
  const navigate = useNavigate();
  const { isConnected, isRegistered, userType, isFounder, ipfsMetadata } = useWeb3();

  const handleIPFSClick = () => {
    if (ipfsMetadata) {
      // Convert ipfs:// to https://gateway URL for viewing
      const httpsUrl = ipfsMetadata.replace('ipfs://', 'https://gateway.pinata.cloud/ipfs/')
      window.open(httpsUrl, '_blank')
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
      <div className="container mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-8 h-8 bg-hero-gradient rounded-full flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm">NP</span>
          </div>
          <h1 className="text-xl font-bold text-primary">NayiPehchaan</h1>
        </div>

        <nav className="hidden md:flex items-center space-x-8">
          <button
            onClick={() => navigate('/features')}
            className="text-muted-foreground hover:text-primary transition-colors"
          >
            Features
          </button>
          <button
            onClick={() => navigate('/about')}
            className="text-muted-foreground hover:text-primary transition-colors"
          >
            About
          </button>
          <button
            onClick={() => navigate('/contact')}
            className="text-muted-foreground hover:text-primary transition-colors"
          >
            Contact
          </button>
        </nav>

        <div className="flex items-center space-x-3">
          <WalletButton />

          {/* Show dashboard buttons if user is connected and registered */}
          {isConnected && isRegistered ? (
            <>
              {/* IPFS Metadata Button - Available for all registered users */}
              {ipfsMetadata && (
                <Button
                  variant="outline"
                  onClick={handleIPFSClick}
                  className="rounded-full"
                  title="View IPFS Metadata"
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  IPFS Data
                </Button>
              )}

              {isFounder && (
                <Button
                  onClick={() => navigate('/dashboard/founder')}
                  className="rounded-full bg-yellow-600 hover:bg-yellow-700"
                >
                  <Crown className="w-4 h-4 mr-2" />
                  Founder Dashboard
                </Button>
              )}
              {(userType === 1 || userType === 'individual') && (
                <Button
                  onClick={() => navigate('/dashboard/worker')}
                  className="rounded-full"
                >
                  <UserRound className="w-4 h-4 mr-2" />
                  My Dashboard
                </Button>
              )}
              {(userType === 2 || userType === 'company') && (
                <Button
                  onClick={() => navigate('/dashboard/company')}
                  className="rounded-full"
                >
                  <Building className="w-4 h-4 mr-2" />
                  My Dashboard
                </Button>
              )}
            </>
          ) : (
            /* Show login buttons if not registered */
            <>
              <Button variant="outline" onClick={() => navigate('/register/worker')} className="hidden sm:flex rounded-full">
                <UserRound className="w-4 h-4 mr-2" />
                Worker Login
              </Button>
              <Button onClick={() => navigate('/register/company')} className="rounded-full">
                <Building className="w-4 h-4 mr-2" />
                Company Login
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
