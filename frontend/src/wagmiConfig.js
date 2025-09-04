// wagmiConfig.js
import { createConfig, http } from 'wagmi'
import { sepolia, localhost, polygon, polygonAmoy } from 'wagmi/chains'
import { injected } from 'wagmi/connectors'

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

// Allow optional RPC overrides via environment variables
const polygonRpc = import.meta.env.VITE_POLYGON_RPC || 'https://polygon-rpc.com'
const amoyRpc = import.meta.env.VITE_POLYGON_AMOY_RPC || 'https://rpc-amoy.polygon.technology'

export const wagmiConfig = createConfig({
  connectors: [injected()],
  chains: [polygon, polygonAmoy, sepolia, localChain],
  transports: {
    [polygon.id]: http(polygonRpc),
    [polygonAmoy.id]: http(amoyRpc),
    [sepolia.id]: http(),
    [localChain.id]: http('http://localhost:8545')
  }
})
