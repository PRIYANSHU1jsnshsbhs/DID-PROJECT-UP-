import React, { useState, useEffect } from 'react'
import { useAccount } from 'wagmi'
import { BrowserProvider, Contract } from 'ethers'
import { DECENTRALIZED_ID_NFT_ABI } from '../abi/DecentralizedIDNFT'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'

const DID_CONTRACT_ADDRESS = import.meta.env.VITE_DID_CONTRACT_ADDRESS

function ContractTestComponent() {
  const { address, isConnected } = useAccount()
  const [contractInfo, setContractInfo] = useState({})
  const [loading, setLoading] = useState(false)

  const testContract = async () => {
    if (!isConnected || !address) {
      setContractInfo({ error: 'Wallet not connected' })
      return
    }

    setLoading(true)
    try {
      console.log('Testing contract connection...')
      console.log('Contract address:', DID_CONTRACT_ADDRESS)
      console.log('User address:', address)

      const provider = new BrowserProvider(window.ethereum)
      const network = await provider.getNetwork()
      console.log('Network:', network)

      const contract = new Contract(DID_CONTRACT_ADDRESS, DECENTRALIZED_ID_NFT_ABI, provider)

      // Test basic contract calls
      const tokenId = await contract.addressToTokenId(address)
      console.log('Token ID:', tokenId.toString())

      const isRegistered = await contract.isRegistered(address)
      console.log('Is registered:', isRegistered)

      let userType = 0
      if (isRegistered) {
        userType = await contract.getUserType(address)
        console.log('User type:', userType)
      }

      setContractInfo({
        network: network.name,
        chainId: Number(network.chainId),
        contractAddress: DID_CONTRACT_ADDRESS,
        tokenId: tokenId.toString(),
        isRegistered,
        userType: Number(userType),
        success: true
      })
    } catch (error) {
      console.error('Contract test error:', error)
      setContractInfo({
        error: error.message,
        contractAddress: DID_CONTRACT_ADDRESS,
        success: false
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isConnected && address) {
      testContract()
    }
  }, [isConnected, address])

  return (
    <Card className="bg-white/95 backdrop-blur-sm shadow-lg mb-8">
      <CardHeader>
        <CardTitle className="text-purple-600">Contract Debug Info</CardTitle>
      </CardHeader>
      <CardContent>
        <button
          onClick={testContract}
          disabled={loading || !isConnected}
          className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 mb-4"
        >
          {loading ? 'Testing...' : 'Test Contract Connection'}
        </button>

        {contractInfo.error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            <strong>Error:</strong> {contractInfo.error}
          </div>
        )}

        {contractInfo.success && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
            <strong>Success:</strong> Contract connection working!
          </div>
        )}

        <div className="space-y-2 text-sm">
          <div><strong>User Address:</strong> {address}</div>
          <div><strong>Connected:</strong> {isConnected ? 'Yes' : 'No'}</div>
          <div><strong>Network:</strong> {contractInfo.network || 'Unknown'}</div>
          <div><strong>Chain ID:</strong> {contractInfo.chainId || 'Unknown'}</div>
          <div><strong>Contract:</strong> {contractInfo.contractAddress}</div>
          <div><strong>Token ID:</strong> {contractInfo.tokenId}</div>
          <div><strong>Is Registered:</strong> {contractInfo.isRegistered?.toString()}</div>
          <div><strong>User Type:</strong> {contractInfo.userType}</div>
        </div>
      </CardContent>
    </Card>
  )
}

export default ContractTestComponent
