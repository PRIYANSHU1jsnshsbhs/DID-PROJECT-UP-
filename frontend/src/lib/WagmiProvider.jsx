import { WagmiProvider, createConfig } from 'wagmi'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ConnectKitProvider, getDefaultConfig } from 'connectkit'
import { localhost, sepolia } from 'wagmi/chains'

// Define local chain for development
const localChain = {
  ...localhost,
  id: 31337,
  name: 'Local Anvil',
  rpcUrls: {
    default: { http: ['http://localhost:8545'] },
    public: { http: ['http://localhost:8545'] },
  }
}

const config = createConfig(
  getDefaultConfig({
    // Use local chain for development, sepolia for production
    chains: [localChain, sepolia],

    // Required API Keys
    walletConnectProjectId: import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || 'default',

    // Required App Info
    appName: 'Nayipehchaan DID',
    appDescription: 'Decentralized Identity and Credential System',
    appUrl: 'http://localhost:5173',
    appIcon: 'http://localhost:5173/vite.svg',
  }),
)

const queryClient = new QueryClient()

export const WagmiWrapper = ({ children }) => {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <ConnectKitProvider>
          {children}
        </ConnectKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  )
}
