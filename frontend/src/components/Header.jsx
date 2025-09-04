
import { Button } from "./ui/button";
import { WalletButton } from "./WalletButton";
import { useNavigate, useLocation } from "react-router-dom";
import { useWeb3 } from "../lib/Web3Context";
import { UserRound, Building, Crown, ExternalLink } from "lucide-react";
import { useEffect, useState } from "react";

export function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isConnected, isRegistered, userType, isFounder, ipfsMetadata } = useWeb3();
  const [scrolled, setScrolled] = useState(false);

  const onHome = location.pathname === "/";

  useEffect(() => {
    if (!onHome) return;
    const handler = () => setScrolled(window.scrollY > 10);
    handler();
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, [onHome]);

  const handleIPFSClick = () => {
    if (ipfsMetadata) {
      // Convert ipfs:// to https://gateway URL for viewing
      const httpsUrl = ipfsMetadata.replace('ipfs://', 'https://gateway.pinata.cloud/ipfs/')
      window.open(httpsUrl, '_blank')
    }
  };

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${onHome ? (scrolled ? 'bg-[#0C1733]/95 backdrop-blur border-b border-white/10' : 'bg-transparent') : 'bg-background/95 backdrop-blur border-b'}`}>
      <div className="container mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => navigate('/')}>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${onHome ? 'bg-white text-[#0C1733]' : 'bg-hero-gradient text-primary-foreground'}`}>
            <span className="font-bold text-sm">NP</span>
          </div>
          <h1 className={`text-xl font-bold ${onHome ? 'text-white' : 'text-primary'}`}>NayiPehchaan</h1>
        </div>

        <nav className="hidden md:flex items-center space-x-8">
          <button
            onClick={() => navigate('/features')}
            className={`${onHome ? 'text-white/70 hover:text-white' : 'text-muted-foreground hover:text-primary'} transition-colors`}
          >
            Features
          </button>
          <button
            onClick={() => navigate('/about')}
            className={`${onHome ? 'text-white/70 hover:text-white' : 'text-muted-foreground hover:text-primary'} transition-colors`}
          >
            About
          </button>
          <button
            onClick={() => navigate('/contact')}
            className={`${onHome ? 'text-white/70 hover:text-white' : 'text-muted-foreground hover:text-primary'} transition-colors`}
          >
            Contact
          </button>
        </nav>

        <div className="flex items-center space-x-3">
          <div className={onHome ? 'scale-90 sm:scale-100' : ''}>
            <WalletButton />
          </div>

          {/* Show dashboard buttons if user is connected and registered */}
          {isConnected && isRegistered ? (
            <>
              {/* IPFS Metadata Button - Available for all registered users */}
              {ipfsMetadata && (
                <Button
                  variant="outline"
                  onClick={handleIPFSClick}
                  className={`rounded-full ${onHome ? 'border-white/30 text-white hover:bg-white/10' : ''}`}
                  title="View IPFS Metadata"
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  IPFS
                </Button>
              )}

              {isFounder && (
                <Button
                  onClick={() => navigate('/dashboard/founder')}
                  className={`rounded-full bg-yellow-600 hover:bg-yellow-700 ${onHome ? 'shadow-lg shadow-yellow-600/30' : ''}`}
                >
                  <Crown className="w-4 h-4 mr-2" />
                  Founder Dashboard
                </Button>
              )}
              {(userType === 1 || userType === 'individual') && (
                <Button
                  onClick={() => navigate('/dashboard/worker')}
                  className={`rounded-full ${onHome ? 'bg-white text-[#0C1733] hover:bg-slate-100 font-semibold' : ''}`}
                >
                  <UserRound className="w-4 h-4 mr-2" />
                  My Dashboard
                </Button>
              )}
              {(userType === 2 || userType === 'company') && (
                <Button
                  onClick={() => navigate('/dashboard/company')}
                  className={`rounded-full ${onHome ? 'bg-white text-[#0C1733] hover:bg-slate-100 font-semibold' : ''}`}
                >
                  <Building className="w-4 h-4 mr-2" />
                  My Dashboard
                </Button>
              )}
            </>
          ) : (
            /* Show login buttons if not registered */
            <>
              <Button variant="outline" onClick={() => navigate('/register/worker')} className={`hidden sm:flex rounded-full ${onHome ? 'border-white/30 text-white hover:bg-white/10' : 'text-gray-900 border-gray-300 hover:bg-gray-50 hover:text-gray-900'}`}>
                <UserRound className={`w-4 h-4 mr-2 ${onHome ? 'text-white' : 'text-gray-900'}`} />
                Worker Login
              </Button>
              <Button onClick={() => navigate('/register/company')} className={`rounded-full ${onHome ? 'bg-white text-[#0C1733] hover:bg-slate-100 font-semibold' : ''}`}>
                <Building className={`w-4 h-4 mr-2 ${onHome ? 'text-[#0C1733]' : ''}`} />
                Company Login
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
