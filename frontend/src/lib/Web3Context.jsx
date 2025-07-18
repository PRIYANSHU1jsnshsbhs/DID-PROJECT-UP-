import React, { createContext, useContext, useEffect, useState } from 'react'
import { WagmiProvider } from 'wagmi'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { wagmiConfig } from '../wagmiConfig'
import { useAccount, useConnect, useWriteContract } from 'wagmi'
import { checkUserRegistration, getUserIPFSMetadata, fetchIPFSMetadata, checkNetwork } from '../utils/contractHelpers'
import { DECENTRALIZED_ID_NFT_ABI } from '../abi/DecentralizedIDNFT'
import { uploadToIPFS } from '../lib/ipfs'
import { getDidFromAccount } from '../utils/getDidFromAccount'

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
  const { connectAsync, connectors } = useConnect()
  const { writeContractAsync } = useWriteContract()
  const [userType, setUserType] = useState(null)
  const [isRegistered, setIsRegistered] = useState(false)
  const [loading, setLoading] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [isFounder, setIsFounder] = useState(false)
  const [ipfsMetadata, setIpfsMetadata] = useState(null)
  const [userFormData, setUserFormData] = useState(null)
  const [wrongNetwork, setWrongNetwork] = useState(false)

  const CONTRACT_ADDRESS = import.meta.env.VITE_DID_CONTRACT_ADDRESS
  const FOUNDER_ADDRESS = "0xB423D1a0436ECA8EC64A8C677361dDEA3d1bA855"

  useEffect(() => {
    const checkRegistration = async () => {
      console.log('Checking registration, connected:', isConnected, 'address:', address)

      if (isConnected && address) {
        try {
          // First check if we're on the correct network
          const isCorrectNetwork = await checkNetwork()
          if (!isCorrectNetwork) {
            console.log('Wrong network detected')
            setWrongNetwork(true)
            setLoading(false)
            return
          }
          setWrongNetwork(false)

          // Check if user is the founder
          if (address.toLowerCase() === FOUNDER_ADDRESS.toLowerCase()) {
            console.log('User is founder')
            setIsFounder(true)
            setUserType('founder')
            setIsRegistered(true)
            setLoading(false)
            return
          }

          console.log('Checking user registration...')
          const { registered, type } = await checkUserRegistration(address)
          console.log('Registration result:', { registered, type })

          setIsRegistered(registered)
          setUserType(type)
          setIsFounder(false)

          // Get IPFS metadata if registered
          if (registered) {
            console.log('User is registered, fetching IPFS metadata...')
            const metadataUri = await getUserIPFSMetadata(address)
            console.log('Metadata URI:', metadataUri)
            setIpfsMetadata(metadataUri)

            // Fetch actual metadata content
            if (metadataUri) {
              console.log('Fetching metadata content...')
              const metadataContent = await fetchIPFSMetadata(metadataUri)
              console.log('Metadata content:', metadataContent)
              setUserFormData(metadataContent)
            } else {
              console.log('No metadata URI found')
            }
          } else {
            console.log('User is not registered')
          }
        } catch (error) {
          console.error('Error checking registration:', error)
        }
      } else {
        console.log('Not connected or no address, resetting state')
        // Reset state when disconnected
        setIsFounder(false)
        setUserType(null)
        setIsRegistered(false)
        setIpfsMetadata(null)
        setUserFormData(null)
      }
      setLoading(false)
    }

    checkRegistration()
  }, [isConnected, address])

  const connectWallet = async () => {
    try {
      setIsLoading(true)
      const injectedConnector = connectors.find(c => c.id === 'injected' || c.name === 'MetaMask')
      if (!injectedConnector) {
        throw new Error('MetaMask not found. Please install MetaMask extension.')
      }
      await connectAsync({ connector: injectedConnector })
    } catch (error) {
      console.error('Connection failed:', error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const createWorkerDID = async (metadataURI) => {
    if (!isConnected || !address) {
      throw new Error('Wallet not connected')
    }

    try {
      // Generate DID
      const did = await getDidFromAccount(window.ethereum, address)

      // Register on blockchain with UserType = 1 (INDIVIDUAL)
      const hash = await writeContractAsync({
        address: CONTRACT_ADDRESS,
        abi: DECENTRALIZED_ID_NFT_ABI,
        functionName: 'register',
        args: [metadataURI, did, 1], // 1 = INDIVIDUAL (enum value)
      })

      setIsRegistered(true)
      setUserType(1)

      // Get and set IPFS metadata after registration
      const metadataUri = await getUserIPFSMetadata(address)
      setIpfsMetadata(metadataUri)

      // Fetch actual metadata content
      if (metadataUri) {
        const metadataContent = await fetchIPFSMetadata(metadataUri)
        setUserFormData(metadataContent)
      }

      return hash
    } catch (error) {
      console.error('Error creating worker DID:', error)
      throw error
    }
  }

  const createCompanyDID = async (metadataURI) => {
    if (!isConnected || !address) {
      throw new Error('Wallet not connected')
    }

    try {
      // Generate DID
      const did = await getDidFromAccount(window.ethereum, address)

      // Register on blockchain with UserType = 2 (COMPANY)
      const hash = await writeContractAsync({
        address: CONTRACT_ADDRESS,
        abi: DECENTRALIZED_ID_NFT_ABI,
        functionName: 'register',
        args: [metadataURI, did, 2], // 2 = COMPANY (enum value)
      })

      setIsRegistered(true)
      setUserType(2)

      // Get and set IPFS metadata after registration
      const metadataUri = await getUserIPFSMetadata(address)
      setIpfsMetadata(metadataUri)

      // Fetch actual metadata content
      if (metadataUri) {
        const metadataContent = await fetchIPFSMetadata(metadataUri)
        setUserFormData(metadataContent)
      }

      return hash
    } catch (error) {
      console.error('Error creating company DID:', error)
      throw error
    }
  }

  return (
    <Web3Context.Provider value={{
      address,
      isConnected,
      userType,
      isRegistered,
      loading,
      isLoading,
      isFounder,
      ipfsMetadata,
      userFormData,
      wrongNetwork,
      connectWallet,
      createWorkerDID,
      createCompanyDID,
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
