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
    <div className="min-h-screen bg-[#0B1430] text-white flex items-start justify-center py-6 px-4 md:px-8 relative overflow-hidden">
      {/* animated subtle gradient layer */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.35] mix-blend-screen bg-animated-gradient" />
      <div className="w-full max-w-[1400px] rounded-3xl bg-[#121C40]/95 backdrop-blur-xl border border-[#6D7AA5]/40 shadow-[0_0_0_1px_#233056] overflow-hidden relative animate-scaleIn">
        {/* Header */}
        <div className="h-16 flex items-center px-8 bg-[#6D7AA5]/60 border-b border-[#6D7AA5]/50">
          <h1 className="font-bold text-xl tracking-wide">Individual Dashboard</h1>
        </div>

        {/* Tabs */}
    <div className="px-8 pt-6 pb-4 flex flex-wrap gap-4">
          {[
            { id: 'profile', label: 'My Profile' },
            { id: 'search', label: 'Search Companies' },
            { id: 'experiences', label: 'My Experiences' },
            { id: 'credentials', label: 'My Credentials' },
            { id: 'requests', label: 'My Requests' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
      className={`px-8 h-12 rounded-xl text-sm font-semibold tracking-wide transition-all shadow-sm border border-[#6D7AA5]/40 bg-[#E4F0FF] text-[#111E41] hover:shadow md:active:scale-[0.97] relative overflow-hidden ${activeTab === tab.id ? 'ring-2 ring-white/60 pulse-border' : 'opacity-90 hover:opacity-100'}`}
            >
              {tab.label}
      {activeTab === tab.id && <span className="absolute inset-0 rounded-xl bg-white/30 animate-pulse opacity-0" />}
            </button>
          ))}
          <div className="ml-auto flex items-center gap-3">
            {ipfsMetadata && (
              <button onClick={handleIPFSClick} className="px-5 h-11 rounded-xl text-xs font-medium bg-[#E4F0FF]/80 text-[#111E41] border border-[#6D7AA5]/50 hover:bg-white transition flex items-center gap-1">
                <ExternalLink className="w-4 h-4" /> IPFS
              </button>
            )}
            <button onClick={refreshCredentials} className="px-5 h-11 rounded-xl text-xs font-semibold bg-gradient-to-r from-emerald-400 to-cyan-400 text-[#0B1430] hover:brightness-110 transition">Refresh</button>
            <button onClick={handleDisconnect} className="px-5 h-11 rounded-xl text-xs font-semibold bg-red-500/90 hover:bg-red-400 transition">Disconnect</button>
          </div>
        </div>

        {/* Body layout */}
    <div className="px-8 pb-10">
      <div className="rounded-2xl bg-[#6D7AA5]/50 border border-[#6D7AA5]/60 shadow-inner relative min-h-[460px] p-8 flex flex-col">
              <div className="absolute inset-0 rounded-2xl pointer-events-none" style={{boxShadow:'inset 0 0 0 1px #1F2A4A, 0 0 0 1px #8491B9'}} />
              {/* Dynamic tab content */}
              {activeTab === 'profile' && (
                <div className="animate-fadeIn w-full"> <UserProfile /> </div>
              )}
              {activeTab === 'search' && (
                <div className="animate-fadeIn w-full"> <CompanySearch onRequestCredential={handleRequestCredential} /> </div>
              )}
              {activeTab === 'experiences' && (
                <div className="animate-fadeIn w-full"> <ExperiencesList userAddress={address} key={`exp-${refreshKey}`} /> </div>
              )}
              {activeTab === 'credentials' && (
                <div className="animate-fadeIn w-full"> <CredentialsList userAddress={address} key={`cred-${refreshKey}`} /> </div>
              )}
              {activeTab === 'requests' && (
                <div className="animate-fadeIn w-full"> <RequestsList userAddress={address} key={`req-${refreshKey}`} /> </div>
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
    </div>
  )
}

export default IndividualDashboard