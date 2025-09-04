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
      <div className="min-h-screen flex items-center justify-center bg-[#0B1430] relative overflow-hidden">
        <div className="absolute inset-0 bg-animated-gradient opacity-30" />
        <div className="w-24 h-24 rounded-full border-4 border-white/20 border-t-transparent animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0B1430] text-white flex items-start justify-center py-6 px-4 md:px-8 relative overflow-hidden">
      <div className="absolute inset-0 bg-animated-gradient opacity-30 pointer-events-none" />
      <div className="w-full max-w-[1400px] rounded-3xl bg-[#121C40]/95 backdrop-blur-xl border border-[#6D7AA5]/40 shadow-[0_0_0_1px_#233056] overflow-hidden relative animate-scaleIn">
        {/* Header */}
        <div className="h-16 flex items-center px-8 bg-[#6D7AA5]/60 border-b border-[#6D7AA5]/50">
          <h1 className="font-bold text-xl tracking-wide flex items-center gap-3">Company Dashboard {isVerified ? <span className='px-2 py-0.5 text-[10px] rounded-full bg-emerald-400/20 text-emerald-200 border border-emerald-300/30'>VERIFIED</span> : <span className='px-2 py-0.5 text-[10px] rounded-full bg-yellow-400/20 text-yellow-200 border border-yellow-300/30'>PENDING</span>}</h1>
        </div>
        {/* Tabs & Controls */}
        <div className="px-8 pt-6 pb-4 flex flex-wrap gap-4">
          {[
            { id: 'profile', label: 'Company Profile' },
            { id: 'requests', label: 'Credential Requests' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-8 h-12 rounded-xl text-sm font-semibold tracking-wide transition-all shadow-sm border border-[#6D7AA5]/40 bg-[#E4F0FF] text-[#111E41] hover:shadow relative overflow-hidden ${activeTab === tab.id ? 'ring-2 ring-white/60 pulse-border' : 'opacity-90 hover:opacity-100'}`}
            >
              {tab.label}
            </button>
          ))}
          <div className="ml-auto flex items-center gap-3">
            {ipfsMetadata && (
              <button onClick={handleIPFSClick} title="View IPFS Metadata" className="px-5 h-11 rounded-xl text-xs font-medium bg-[#E4F0FF]/80 text-[#111E41] border border-[#6D7AA5]/50 hover:bg-white transition flex items-center gap-1"><ExternalLink className='w-4 h-4' />IPFS</button>
            )}
            <button onClick={handleDisconnect} className="px-5 h-11 rounded-xl text-xs font-semibold bg-red-500/90 hover:bg-red-400 transition">Disconnect</button>
          </div>
        </div>

        {/* Content Panel */}
        <div className="px-8 pb-10">
          {!isVerified && (
            <div className="rounded-xl bg-yellow-400/15 border border-yellow-300/30 p-4 mb-8 flex gap-3 items-start">
              <AlertTriangle className="w-6 h-6 text-yellow-300 flex-shrink-0" />
              <div className="text-sm text-yellow-100 leading-relaxed">
                <p className="font-medium mb-1">Verification Pending</p>
                <p className="text-xs opacity-80">You can review credential requests while waiting for founder verification.</p>
              </div>
            </div>
          )}

          <div className="rounded-2xl bg-[#6D7AA5]/50 border border-[#6D7AA5]/60 shadow-inner relative min-h-[460px] p-8 flex flex-col animate-scaleIn">
            <div className="absolute inset-0 rounded-2xl pointer-events-none" style={{boxShadow:'inset 0 0 0 1px #1F2A4A, 0 0 0 1px #8491B9'}} />
            {activeTab === 'profile' && (
              <div className="animate-fadeIn w-full"><UserProfile /></div>
            )}
            {activeTab === 'requests' && (
              <div className="animate-fadeIn w-full space-y-6">
                <h2 className="text-xl font-semibold tracking-wide text-white/90">Credential Requests</h2>
                {requests.length === 0 ? (
                  <div className="text-center py-20 opacity-70">
                    <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-white/10 flex items-center justify-center glow-loop">
                      <svg className="w-10 h-10 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                    </div>
                    <p className="text-sm font-medium text-white/80 mb-2">No Requests Yet</p>
                    <p className="text-xs text-white/50">Employee credential requests will appear here.</p>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {requests.map((request) => (
                      <div key={request.id} className="group relative rounded-xl p-6 bg-white/5 border border-white/10 backdrop-blur hover:bg-white/8 transition">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="font-semibold text-sm text-white/90">
                              {request.credentialType?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                            </h3>
                            <p className="text-[11px] text-white/50">From: {request.employee?.slice(0, 6)}...{request.employee?.slice(-4)}</p>
                          </div>
                          {getStatusBadge(request)}
                        </div>
                        <div className="mb-4">
                          <p className="text-[11px] font-medium text-white/60 mb-1">Request Message</p>
                          <div className="bg-white/10 p-3 rounded-md border border-white/10">
                            <p className="text-white/70 text-xs leading-relaxed">{request.requestMessage || 'No message provided'}</p>
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-[11px] text-white/40">{new Date(Number(request.requestTime) * 1000).toLocaleDateString()}</span>
                          {!request.isProcessed && (
                            <button onClick={() => handleProcessRequest(request)} className="rounded-full px-5 py-2 text-xs font-medium bg-gradient-to-r from-indigo-400 to-cyan-400 text-[#0B1430] hover:opacity-90 transition">Process</button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Process Modal */}
        {showProcessModal && selectedRequest && (
          <ProcessRequestModal
            request={selectedRequest}
            onClose={() => setShowProcessModal(false)}
            onSuccess={() => { setShowProcessModal(false); loadRequests(); }}
          />
        )}
      </div>
    </div>
  )
}

export default CompanyDashboard