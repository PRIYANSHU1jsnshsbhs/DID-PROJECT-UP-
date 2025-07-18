import React, { createContext, useContext, useEffect, useState } from 'react'
import { WagmiProvider } from 'wagmi'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { wagmiConfig } from './wagmiConfig'
import { useAccount } from 'wagmi'
import { checkUserRegistration } from './contractHelpers'

const Web3Context = createContext()

const queryClient = new QueryClient()

export function Web3Provider({ children }) {
  return (
    <QueryClientProvider client={queryClient}>
      <WagmiProvider config={wagmiConfig}>
        <Web3ContextProvider>
          {children}
        </Web3ContextProvider>
      </WagmiProvider>
    </QueryClientProvider>
  )
}

function Web3ContextProvider({ children }) {
  const { address, isConnected } = useAccount()
  const [userType, setUserType] = useState(null)
  const [isRegistered, setIsRegistered] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkRegistration = async () => {
      if (isConnected && address) {
        try {
          const { registered, type } = await checkUserRegistration(address)
          setIsRegistered(registered)
          setUserType(type)
        } catch (error) {
          console.error('Error checking registration:', error)
        }
      }
      setLoading(false)
    }

    checkRegistration()
  }, [isConnected, address])

  return (
    <Web3Context.Provider value={{
      address,
      isConnected,
      userType,
      isRegistered,
      loading,
      setIsRegistered,
      setUserType
    }}>
      {children}
    </Web3Context.Provider>
  )
}

export function useWeb3() {
  const context = useContext(Web3Context)
  if (!context) {
    throw new Error('useWeb3 must be used within a Web3Provider')
  }
  return context
}
