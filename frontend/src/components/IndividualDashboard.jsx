import React, { useState, useEffect } from 'react'
import { useAccount, useDisconnect } from 'wagmi'
import { useNavigate } from 'react-router-dom'
import CompanySearch from './CompanySearch'
import CredentialsList from './CredentialsList'
import RequestsList from './RequestsList'
import RequestCredentialModal from './RequestCredentialModal'
import UserProfile from './UserProfile'
import ExperiencesList from './ExperiencesList'
import ContractTestComponent from './ContractTestComponent'
import DebugCredentials from './DebugCredentials'
import { useWeb3 } from '../lib/Web3Context'
import { ExternalLink } from 'lucide-react'

function IndividualDashboard() {
  const { address } = useAccount()
  const { disconnect } = useDisconnect()
  const navigate = useNavigate()
  const { ipfsMetadata } = useWeb3()
  const [activeTab, setActiveTab] = useState('profile')
  const [showRequestModal, setShowRequestModal] = useState(false)
  const [selectedCompany, setSelectedCompany] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const handleDisconnect = () => {
    disconnect()
    navigate('/')
  }

  const handleRequestCredential = (company) => {
    setSelectedCompany(company)
    setShowRequestModal(true)
  }

  const handleIPFSClick = () => {
    if (ipfsMetadata) {
      const httpsUrl = ipfsMetadata.replace('ipfs://', 'https://gateway.pinata.cloud/ipfs/')
      window.open(httpsUrl, '_blank')
    }
  }

  const refreshCredentials = () => {
    setRefreshKey(prev => prev + 1)
  }

  // Auto-refresh every 30 seconds to catch new credentials
  useEffect(() => {
    const interval = setInterval(refreshCredentials, 30000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-violet-900">
      {/* Header */}
      <div className="bg-white/10 backdrop-blur-sm border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-white">Individual Dashboard</h1>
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
                  className="bg-purple-500/20 text-purple-100 px-3 py-1 rounded-full text-sm hover:bg-purple-500/30 transition-colors flex items-center space-x-1"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>View IPFS</span>
                </button>
              )}
              <button
                onClick={refreshCredentials}
                className="bg-green-500/20 text-green-100 px-3 py-1 rounded-full text-sm hover:bg-green-500/30 transition-colors"
              >
                Refresh
              </button>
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
            onClick={() => setActiveTab('profile')}
            className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${activeTab === 'profile'
              ? 'bg-white text-purple-600 shadow-lg'
              : 'text-white hover:bg-white/10'
              }`}
          >
            My Profile
          </button>
          <button
            onClick={() => setActiveTab('search')}
            className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${activeTab === 'search'
              ? 'bg-white text-purple-600 shadow-lg'
              : 'text-white hover:bg-white/10'
              }`}
          >
            Search Companies
          </button>
          <button
            onClick={() => setActiveTab('experiences')}
            className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${activeTab === 'experiences'
              ? 'bg-white text-purple-600 shadow-lg'
              : 'text-white hover:bg-white/10'
              }`}
          >
            My Experiences
          </button>
          <button
            onClick={() => setActiveTab('credentials')}
            className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${activeTab === 'credentials'
              ? 'bg-white text-purple-600 shadow-lg'
              : 'text-white hover:bg-white/10'
              }`}
          >
            My Credentials
          </button>
          <button
            onClick={() => setActiveTab('requests')}
            className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${activeTab === 'requests'
              ? 'bg-white text-purple-600 shadow-lg'
              : 'text-white hover:bg-white/10'
              }`}
          >
            My Requests
          </button>
        </div>

        {/* Tab Content */}
        <div className="mt-8">
          <DebugCredentials />
          <ContractTestComponent />
          {activeTab === 'profile' && (
            <UserProfile />
          )}
          {activeTab === 'search' && (
            <CompanySearch onRequestCredential={handleRequestCredential} />
          )}
          {activeTab === 'experiences' && (
            <ExperiencesList userAddress={address} key={`exp-${refreshKey}`} />
          )}
          {activeTab === 'credentials' && (
            <CredentialsList userAddress={address} key={`cred-${refreshKey}`} />
          )}
          {activeTab === 'requests' && (
            <RequestsList userAddress={address} key={`req-${refreshKey}`} />
          )}
        </div>
      </div>

      {/* Request Modal */}
      {showRequestModal && (
        <RequestCredentialModal
          company={selectedCompany}
          onClose={() => setShowRequestModal(false)}
          onSuccess={() => {
            setShowRequestModal(false)
            setActiveTab('requests')
          }}
        />
      )}
    </div>
  )
}

export default IndividualDashboard