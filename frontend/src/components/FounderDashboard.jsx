import React, { useState, useEffect } from 'react'
import { useAccount, useDisconnect } from 'wagmi'
import { useNavigate } from 'react-router-dom'
import { BrowserProvider, Contract } from 'ethers'
import { COMPANY_REGISTRY_ABI } from '../abi/CompanyRegistry'
import { getVerificationRequests, getCompanyInfo, getVerifiedCompanies, verifyCompany, rejectCompany } from '../utils/contractHelpers'
import { useWeb3 } from '../lib/Web3Context'
import { ExternalLink } from 'lucide-react'

const COMPANY_REGISTRY_ADDRESS = import.meta.env.VITE_COMPANY_REGISTRY_ADDRESS

function FounderDashboard() {
  const { address } = useAccount()
  const { disconnect } = useDisconnect()
  const navigate = useNavigate()
  const { ipfsMetadata } = useWeb3()
  const [pendingRequests, setPendingRequests] = useState([])
  const [verifiedCompanies, setVerifiedCompanies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState('pending')
  const [processing, setProcessing] = useState(null)

  const handleDisconnect = () => {
    disconnect()
    navigate('/')
  }

  const handleIPFSClick = () => {
    if (ipfsMetadata) {
      const httpsUrl = ipfsMetadata.replace('ipfs://', 'https://gateway.pinata.cloud/ipfs/')
      window.open(httpsUrl, '_blank')
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const provider = new BrowserProvider(window.ethereum)

      // Verify we're on the correct network
      const network = await provider.getNetwork()
      if (network.chainId !== 11155111n) {
        throw new Error(`Please switch MetaMask to Sepolia testnet (Chain ID: 11155111). Currently connected to Chain ID: ${network.chainId}`)
      }

      const contract = new Contract(COMPANY_REGISTRY_ADDRESS, COMPANY_REGISTRY_ABI, provider)

      // Check if current user is the configured founder
      const signer = await provider.getSigner()
      const currentAddress = await signer.getAddress()
      const founderAddress = import.meta.env.VITE_FOUNDER_ADDRESS

      console.log('Current address:', currentAddress)
      console.log('Founder address from env:', founderAddress)

      const isOwner = founderAddress &&
        currentAddress.toLowerCase() === founderAddress.toLowerCase()

      if (!isOwner) {
        setError(`You are not authorized to access this dashboard. Only the contract founder (${founderAddress}) can view verification requests. Current address: ${currentAddress}`)
        return
      }

      // Load pending requests using the helper function with proper error handling
      const requests = await getVerificationRequests()
      const requestsWithInfo = await Promise.all(
        requests.map(async (addr) => {
          try {
            const info = await getCompanyInfo(addr)
            return { address: addr, ...info }
          } catch (e) {
            console.warn(`Error getting info for company ${addr}:`, e.message)
            return { address: addr, name: 'Unknown', description: 'Error loading info' }
          }
        })
      )
      setPendingRequests(requestsWithInfo.filter(r => !r.isVerified))

      // Load verified companies using helper function
      const verified = await getVerifiedCompanies()
      const verifiedWithInfo = await Promise.all(
        verified.map(async (addr) => {
          try {
            const info = await getCompanyInfo(addr)
            return { address: addr, ...info }
          } catch (e) {
            console.warn(`Error getting info for verified company ${addr}:`, e.message)
            return { address: addr, name: 'Unknown', description: 'Error loading info' }
          }
        })
      )
      setVerifiedCompanies(verifiedWithInfo)
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyCompany = async (companyAddress) => {
    setProcessing(companyAddress)
    try {
      await verifyCompany(companyAddress)
      await loadData() // Reload data
    } catch (error) {
      console.error('Error verifying company:', error)
    } finally {
      setProcessing(null)
    }
  }

  const handleRejectCompany = async (companyAddress) => {
    setProcessing(companyAddress)
    try {
      await rejectCompany(companyAddress)
      await loadData() // Reload data
    } catch (error) {
      console.error('Error rejecting company:', error)
    } finally {
      setProcessing(null)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-violet-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-white"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-violet-900 flex items-center justify-center p-4">
        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-8 max-w-md w-full">
          <div className="text-center">
            <div className="text-red-400 text-xl mb-4">⚠️ Access Denied</div>
            <p className="text-white mb-6">{error}</p>
            <button
              onClick={() => navigate('/')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-violet-900">
      {/* Header */}
      <div className="bg-white/10 backdrop-blur-sm border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-white">Founder Dashboard</h1>
              <div className="flex items-center space-x-2 bg-yellow-500/20 text-yellow-100 px-3 py-1 rounded-full text-sm">
                <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                <span>Admin</span>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              {/* IPFS Metadata Button */}
              {ipfsMetadata && (
                <button
                  onClick={handleIPFSClick}
                  className="bg-blue-500/20 text-blue-100 px-4 py-2 rounded-lg hover:bg-blue-500/30 transition-colors flex items-center space-x-2"
                  title="View IPFS Metadata"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>IPFS Data</span>
                </button>
              )}
              <button
                onClick={handleDisconnect}
                className="bg-red-500/20 text-red-100 px-4 py-2 rounded-lg hover:bg-red-500/30 transition-colors"
              >
                Disconnect
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex space-x-1 bg-white/10 backdrop-blur-sm rounded-xl p-1">
          <button
            onClick={() => setActiveTab('pending')}
            className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${activeTab === 'pending'
              ? 'bg-white text-purple-600 shadow-lg'
              : 'text-white hover:bg-white/10'
              }`}
          >
            Pending Requests ({pendingRequests.length})
          </button>
          <button
            onClick={() => setActiveTab('verified')}
            className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${activeTab === 'verified'
              ? 'bg-white text-purple-600 shadow-lg'
              : 'text-white hover:bg-white/10'
              }`}
          >
            Verified Companies ({verifiedCompanies.length})
          </button>
        </div>

        {/* Tab Content */}
        <div className="mt-8">
          {activeTab === 'pending' && (
            <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Pending Verification Requests</h2>

              {pendingRequests.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Pending Requests</h3>
                  <p className="text-gray-600">All verification requests have been processed.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {pendingRequests.map((company) => (
                    <div key={company.address} className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-6 border border-yellow-200">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="font-bold text-gray-800 text-lg">{company.name}</h3>
                          <p className="text-sm text-gray-600">{company.address.slice(0, 6)}...{company.address.slice(-4)}</p>
                        </div>
                        <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">
                          Pending
                        </span>
                      </div>

                      <p className="text-gray-700 mb-4">{company.description}</p>

                      {company.ipfsMetadata && (
                        <a
                          href={`https://ipfs.io/ipfs/${company.ipfsMetadata.replace('ipfs://', '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 hover:text-blue-800 mb-4 block"
                        >
                          View Company Documents →
                        </a>
                      )}

                      <div className="flex space-x-3">
                        <button
                          onClick={() => handleVerifyCompany(company.address)}
                          disabled={processing === company.address}
                          className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {processing === company.address ? (
                            <div className="flex items-center justify-center">
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                              Verifying...
                            </div>
                          ) : (
                            'Verify'
                          )}
                        </button>
                        <button
                          onClick={() => handleRejectCompany(company.address)}
                          disabled={processing === company.address}
                          className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {processing === company.address ? 'Processing...' : 'Reject'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'verified' && (
            <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Verified Companies</h2>

              {verifiedCompanies.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Verified Companies</h3>
                  <p className="text-gray-600">Verified companies will appear here.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                  {verifiedCompanies.map((company) => (
                    <div key={company.address} className="bg-gradient-to-br from-green-50 to-blue-50 rounded-xl p-6 border border-green-200">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="font-bold text-gray-800 text-lg">{company.name}</h3>
                          <p className="text-sm text-gray-600">{company.address.slice(0, 6)}...{company.address.slice(-4)}</p>
                        </div>
                        <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full flex items-center">
                          <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          Verified
                        </span>
                      </div>

                      <p className="text-gray-700 mb-4">{company.description}</p>

                      <p className="text-sm text-gray-500">
                        Verified on {new Date(Number(company.registrationTime) * 1000).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default FounderDashboard
