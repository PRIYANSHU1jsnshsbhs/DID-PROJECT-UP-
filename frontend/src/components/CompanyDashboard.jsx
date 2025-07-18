import React, { useState, useEffect } from 'react'
import { useAccount, useDisconnect } from 'wagmi'
import { useNavigate } from 'react-router-dom'
import { getCompanyRequests, getCredentialRequest, isCompanyVerified } from '../utils/contractHelpers'
import ProcessRequestModal from './ProcessRequestModal'
import UserProfile from './UserProfile'
import { useWeb3 } from '../lib/Web3Context'
import { ExternalLink, AlertTriangle } from 'lucide-react'

function CompanyDashboard() {
  const { address } = useAccount()
  const { disconnect } = useDisconnect()
  const navigate = useNavigate()
  const { ipfsMetadata } = useWeb3()
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedRequest, setSelectedRequest] = useState(null)
  const [showProcessModal, setShowProcessModal] = useState(false)
  const [activeTab, setActiveTab] = useState('profile')
  const [isVerified, setIsVerified] = useState(false)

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
    loadRequests()
    checkVerificationStatus()
  }, [address])

  const checkVerificationStatus = async () => {
    try {
      const verified = await isCompanyVerified(address)
      setIsVerified(verified)
    } catch (error) {
      console.error('Error checking verification status:', error)
    }
  }

  const loadRequests = async () => {
    try {
      const requestIds = await getCompanyRequests(address)
      console.log('Company request IDs:', requestIds)

      const requestsWithDetails = await Promise.all(
        requestIds.map(async (id) => {
          const details = await getCredentialRequest(id)
          console.log('Company request details for ID', id.toString(), ':', details)
          return { id: id.toString(), ...details }
        })
      )

      console.log('All company requests with details:', requestsWithDetails)
      setRequests(requestsWithDetails)
    } catch (error) {
      console.error('Error loading requests:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleProcessRequest = (request) => {
    setSelectedRequest(request)
    setShowProcessModal(true)
  }

  const getStatusBadge = (request) => {
    if (!request.isProcessed) {
      return <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">Pending</span>
    } else if (request.isApproved) {
      return <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">Approved</span>
    } else {
      return <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">Rejected</span>
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-violet-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-white"></div>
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
              <h1 className="text-2xl font-bold text-white">Company Dashboard</h1>
              <div className="flex items-center space-x-2 bg-green-500/20 text-green-100 px-3 py-1 rounded-full text-sm">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span>{address?.slice(0, 6)}...{address?.slice(-4)}</span>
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

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation Tabs */}
        <div className="mb-8">
          <div className="flex space-x-1 bg-white/10 backdrop-blur-sm rounded-xl p-1">
            <button
              onClick={() => setActiveTab('profile')}
              className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${activeTab === 'profile'
                ? 'bg-white text-purple-600 shadow-lg'
                : 'text-white hover:bg-white/10'
                }`}
            >
              Company Profile
            </button>
            <button
              onClick={() => setActiveTab('requests')}
              className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${activeTab === 'requests'
                ? 'bg-white text-purple-600 shadow-lg'
                : 'text-white hover:bg-white/10'
                }`}
            >
              Credential Requests
            </button>
          </div>
        </div>

        {/* Verification Status Alert */}
        {!isVerified && (
          <div className="bg-yellow-500/20 border border-yellow-500/40 rounded-xl p-4 mb-8">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-yellow-400" />
              <div>
                <h3 className="text-lg font-semibold text-white">Verification Pending</h3>
                <p className="text-yellow-100">
                  Your company is awaiting verification from the founder. You can process credential requests but cannot issue new experience NFTs until verified.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tab Content */}
        {activeTab === 'profile' && (
          <UserProfile />
        )}

        {activeTab === 'requests' && (
          <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Credential Requests</h2>

            {requests.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Requests Yet</h3>
                <p className="text-gray-600">Credential requests from employees will appear here.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {requests.map((request) => (
                  <div key={request.id} className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-semibold text-gray-800">
                          {request.credentialType?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </h3>
                        <p className="text-sm text-gray-600">
                          From: {request.employee?.slice(0, 6)}...{request.employee?.slice(-4)}
                        </p>
                      </div>
                      {getStatusBadge(request)}
                    </div>

                    <div className="mb-4">
                      <p className="text-sm font-medium text-gray-700 mb-2">Request Message:</p>
                      <div className="bg-white p-3 rounded-md border border-gray-200">
                        <p className="text-gray-700 text-sm leading-relaxed">
                          {request.requestMessage || 'No message provided'}
                        </p>
                      </div>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-500">
                        {new Date(Number(request.requestTime) * 1000).toLocaleDateString()}
                      </span>
                      {!request.isProcessed && (
                        <button
                          onClick={() => handleProcessRequest(request)}
                          className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
                        >
                          Process Request
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Process Modal */}
      {showProcessModal && selectedRequest && (
        <ProcessRequestModal
          request={selectedRequest}
          onClose={() => setShowProcessModal(false)}
          onSuccess={() => {
            setShowProcessModal(false)
            loadRequests()
          }}
        />
      )}
    </div>
  )
}

export default CompanyDashboard