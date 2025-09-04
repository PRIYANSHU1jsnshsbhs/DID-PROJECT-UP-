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
      <div className="min-h-screen flex items-center justify-center bg-[#0C1733] relative overflow-hidden text-white">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_35%,#1d3c80_0%,#0C1733_60%,#0C1733_100%)]" />
          <div className="absolute inset-0 bg-[url('/hero.jpg')] bg-cover bg-center opacity-10 mix-blend-overlay" />
          <div className="absolute inset-0 bg-grid-faint" />
          <div className="absolute -top-40 -left-40 w-[550px] h-[550px] bg-gradient-to-br from-indigo-500/15 via-cyan-400/10 to-transparent rounded-full blur-3xl animate-pulse" />
          <div className="absolute -bottom-40 -right-40 w-[550px] h-[550px] bg-gradient-to-tr from-emerald-500/15 via-sky-400/10 to-transparent rounded-full blur-3xl animate-pulse [animation-delay:1.2s]" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0C1733]/30 via-[#0C1733]/70 to-[#0C1733]" />
        </div>
        <div className="relative w-20 h-20 border-4 border-white/20 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0C1733] relative overflow-hidden p-6 text-white">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_35%,#1d3c80_0%,#0C1733_60%,#0C1733_100%)]" />
          <div className="absolute inset-0 bg-[url('/hero.jpg')] bg-cover bg-center opacity-10 mix-blend-overlay" />
          <div className="absolute inset-0 bg-grid-faint" />
          <div className="absolute -top-40 -left-40 w-[550px] h-[550px] bg-gradient-to-br from-indigo-500/15 via-cyan-400/10 to-transparent rounded-full blur-3xl animate-pulse" />
          <div className="absolute -bottom-40 -right-40 w-[550px] h-[550px] bg-gradient-to-tr from-emerald-500/15 via-sky-400/10 to-transparent rounded-full blur-3xl animate-pulse [animation-delay:1.2s]" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0C1733]/30 via-[#0C1733]/70 to-[#0C1733]" />
        </div>
        <div className="relative max-w-md w-full rounded-2xl p-px bg-gradient-to-br from-white/20 via-white/10 to-transparent">
          <div className="absolute inset-0 rounded-2xl backdrop-blur-xl bg-white/5" />
          <div className="relative rounded-2xl p-8 text-center space-y-6">
            <div className="text-red-300 text-xl">⚠️ Access Denied</div>
            <p className="text-white/80 text-sm leading-relaxed">{error}</p>
            <button
              onClick={() => navigate('/')}
              className="group relative rounded-full px-8 py-3 font-semibold text-[#0C1733] overflow-hidden inline-flex justify-center bg-gradient-to-r from-white via-slate-100 to-white hover:scale-[1.03] transition"
            >
              <span className="relative">Go Back</span>
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0C1733] text-white relative overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_35%,#1d3c80_0%,#0C1733_60%,#0C1733_100%)]" />
        <div className="absolute inset-0 bg-[url('/hero.jpg')] bg-cover bg-center opacity-10 mix-blend-overlay" />
        <div className="absolute inset-0 bg-grid-faint" />
        <div className="absolute -top-40 -left-40 w-[650px] h-[650px] bg-gradient-to-br from-indigo-500/15 via-cyan-400/10 to-transparent rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -right-40 w-[650px] h-[650px] bg-gradient-to-tr from-emerald-500/15 via-sky-400/10 to-transparent rounded-full blur-3xl animate-pulse [animation-delay:1.2s]" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0C1733]/30 via-[#0C1733]/70 to-[#0C1733]" />
      </div>

      {/* Top bar */}
      <div className="sticky top-0 z-20 backdrop-blur supports-[backdrop-filter]:bg-white/5 bg-white/5 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold tracking-tight">Founder Dashboard</h1>
            <div className="flex items-center space-x-2 bg-yellow-400/15 text-yellow-200 px-3 py-1 rounded-full text-xs">
              <div className="w-2 h-2 bg-yellow-300 rounded-full animate-pulse" />
              <span className="uppercase tracking-wide">Admin</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {ipfsMetadata && (
              <button
                onClick={handleIPFSClick}
                className="group relative rounded-full px-5 py-2 text-sm font-medium overflow-hidden bg-white/10 hover:bg-white/15 border border-white/15 flex items-center gap-2 transition"
                title="View IPFS Metadata"
              >
                <ExternalLink className="w-4 h-4" />
                <span>IPFS</span>
              </button>
            )}
            <button
              onClick={handleDisconnect}
              className="group relative rounded-full px-5 py-2 text-sm font-semibold text-[#0C1733] overflow-hidden bg-gradient-to-r from-white via-slate-100 to-white hover:scale-[1.04] active:scale-95 transition"
            >
              <span className="relative">Disconnect</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-6 py-10 flex-1 w-full">
        <div className="flex space-x-1 bg-white/10 backdrop-blur rounded-full p-1 border border-white/10 max-w-xl relative overflow-hidden animate-scale-in">
          <span className="absolute inset-y-0 my-auto h-2/3 w-[40%] left-0 bg-gradient-to-r from-white/10 via-white/5 to-transparent rounded-full animate-pan-slow pointer-events-none" />
          <button
            onClick={() => setActiveTab('pending')}
            className={`flex-1 py-3 px-6 rounded-full text-sm font-medium transition-all relative ${activeTab === 'pending'
              ? 'bg-white text-[#0C1733] shadow animate-fade-up'
              : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
          >
            Pending Requests ({pendingRequests.length})
          </button>
          <button
            onClick={() => setActiveTab('verified')}
            className={`flex-1 py-3 px-6 rounded-full text-sm font-medium transition-all relative ${activeTab === 'verified'
              ? 'bg-white text-[#0C1733] shadow animate-fade-up'
              : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
          >
            Verified Companies ({verifiedCompanies.length})
          </button>
        </div>

        {/* Tab Content */}
        <div className="mt-10">
          {activeTab === 'pending' && (
            <div className="relative rounded-2xl p-px bg-gradient-to-br from-white/15 via-white/5 to-transparent animate-slide-in glass-border">
              <div className="absolute inset-0 rounded-2xl backdrop-blur-xl bg-white/5" />
              <div className="relative rounded-2xl p-8">
                <h2 className="text-xl font-semibold mb-6 tracking-wide text-white/90">Pending Verification Requests</h2>

                {pendingRequests.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 mx-auto mb-4 bg-white/10 rounded-full flex items-center justify-center text-white/40">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="text-sm font-medium text-white/80 mb-2">No Pending Requests</h3>
                  <p className="text-xs text-white/50">All verification requests have been processed.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {pendingRequests.map((company) => (
                    <div key={company.address} className="group relative rounded-xl p-5 bg-white/5 border border-white/10 backdrop-blur hover:bg-white/8 transition hover-tilt animate-scale-in">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="font-semibold text-sm text-white/90">{company.name}</h3>
                          <p className="text-[11px] text-white/50">{company.address.slice(0, 6)}...{company.address.slice(-4)}</p>
                        </div>
                        <span className="px-2 py-0.5 text-[10px] font-medium bg-yellow-400/15 text-yellow-200 rounded-full">
                          PENDING
                        </span>
                      </div>
                      <p className="text-xs text-white/70 mb-4 leading-relaxed line-clamp-3">{company.description}</p>
                      {company.ipfsMetadata && (
                        <a href={`https://ipfs.io/ipfs/${company.ipfsMetadata.replace('ipfs://', '')}`} target="_blank" rel="noopener noreferrer" className="text-[11px] text-cyan-300 hover:text-cyan-200 transition mb-3 inline-flex items-center gap-1">Docs ↗</a>
                      )}
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleVerifyCompany(company.address)}
                          disabled={processing === company.address}
                          className="flex-1 rounded-full px-4 py-2 text-xs font-medium bg-gradient-to-r from-emerald-400 to-cyan-400 text-[#0C1733] hover:opacity-90 transition disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          {processing === company.address ? (
                            <div className="flex items-center justify-center gap-2"><div className="w-3 h-3 border-2 border-[#0C1733]/40 border-t-transparent rounded-full animate-spin" /> Verifying</div>
                          ) : (
                            'Verify'
                          )}
                        </button>
                        <button
                          onClick={() => handleRejectCompany(company.address)}
                          disabled={processing === company.address}
                          className="flex-1 rounded-full px-4 py-2 text-xs font-medium bg-red-500/80 text-white hover:bg-red-400 transition disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          {processing === company.address ? 'Wait...' : 'Reject'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              </div>
            </div>
          )}

          {activeTab === 'verified' && (
            <div className="relative rounded-2xl p-px bg-gradient-to-br from-white/15 via-white/5 to-transparent animate-slide-in glass-border">
              <div className="absolute inset-0 rounded-2xl backdrop-blur-xl bg-white/5" />
              <div className="relative rounded-2xl p-8">
                <h2 className="text-xl font-semibold mb-6 tracking-wide text-white/90">Verified Companies</h2>

                {verifiedCompanies.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 mx-auto mb-4 bg-white/10 rounded-full flex items-center justify-center text-white/40">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                    </svg>
                  </div>
                  <h3 className="text-sm font-medium text-white/80 mb-2">No Verified Companies</h3>
                  <p className="text-xs text-white/50">Verified companies will appear here.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                  {verifiedCompanies.map((company) => (
                    <div key={company.address} className="group relative rounded-xl p-5 bg-white/5 border border-white/10 backdrop-blur hover:bg-white/8 transition hover-tilt animate-scale-in">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="font-semibold text-sm text-white/90">{company.name}</h3>
                          <p className="text-[11px] text-white/50">{company.address.slice(0, 6)}...{company.address.slice(-4)}</p>
                        </div>
                        <span className="px-2 py-0.5 text-[10px] font-medium bg-emerald-400/20 text-emerald-200 rounded-full flex items-center gap-1">
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          VERIFIED
                        </span>
                      </div>
                      <p className="text-xs text-white/70 mb-4 leading-relaxed line-clamp-3">{company.description}</p>
                      <p className="text-[11px] text-white/50">Verified on {new Date(Number(company.registrationTime) * 1000).toLocaleDateString()}</p>
                    </div>
                  ))}
                </div>
              )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default FounderDashboard
