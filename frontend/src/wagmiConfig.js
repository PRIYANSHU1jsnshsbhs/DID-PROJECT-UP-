// wagmiConfig.js
import { createConfig, http } from 'wagmi'
import { sepolia, localhost } from 'wagmi/chains'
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

export const wagmiConfig = createConfig({
  connectors: [
    injected()
  ],
  chains: [sepolia, localChain],
  transports: {
    [sepolia.id]: http(),
    [localChain.id]: http('http://localhost:8545')
  },
})
