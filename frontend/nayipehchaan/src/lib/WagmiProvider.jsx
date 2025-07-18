import { WagmiProvider, createConfig } from 'wagmi'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ConnectKitProvider, getDefaultConfig } from 'connectkit'
import { sepolia } from 'wagmi/chains'

const config = createConfig(
  getDefaultConfig({
    // Your dApps chains
    chains: [sepolia],

    // Required API Keys
    walletConnectProjectId: import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || 'default',

    // Required App Info
    appName: 'Nayipehchaan DID',
    appDescription: 'Decentralized Identity and Credential System',
    appUrl: 'https://nayipehchaan.example.com',
    appIcon: 'https://nayipehchaan.example.com/logo.png',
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
