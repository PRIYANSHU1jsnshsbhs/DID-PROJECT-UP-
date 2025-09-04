import React, { useState, useEffect } from 'react'
import { getVerifiedCompanies, getCompanyInfo } from '../utils/contractHelpers'

function CompanySearch({ onRequestCredential }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [companies, setCompanies] = useState([])
  const [filteredCompanies, setFilteredCompanies] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadCompanies()
  }, [])

  useEffect(() => {
    filterCompanies()
  }, [searchTerm, companies])

  // Helper function to validate Ethereum address format
  const isValidEthereumAddress = (address) => {
    return /^0x[a-fA-F0-9]{40}$/.test(address)
  }

  // Helper function to check if search term might be a partial address
  const isPartialAddress = (term) => {
    return /^0x[a-fA-F0-9]{2,39}$/.test(term) || /^[a-fA-F0-9]{2,40}$/.test(term)
  }

  const loadCompanies = async () => {
    try {
      console.log('Loading verified companies...')
      const companyAddresses = await getVerifiedCompanies()
      console.log('Company addresses:', companyAddresses)

      const companiesWithInfo = await Promise.all(
        companyAddresses.map(async (address) => {
          try {
            console.log(`Loading info for company: ${address}`)
            const info = await getCompanyInfo(address)
            console.log(`Company info for ${address}:`, info)
            return {
              address,
              name: info?.name || 'Unknown Company',
              description: info?.description || 'No description available',
              industry: info?.industry || 'Unknown Industry',
              ...info
            }
          } catch (error) {
            console.error(`Error loading company info for ${address}:`, error)
            // Return minimal company info even if details fail to load
            return {
              address,
              name: 'Unknown Company',
              description: 'Company information unavailable',
              industry: 'Unknown Industry'
            }
          }
        })
      )
      console.log('Companies with info:', companiesWithInfo)
      setCompanies(companiesWithInfo.filter(company => company !== null))
    } catch (error) {
      console.error('Error loading companies:', error)
      setCompanies([])
    } finally {
      setLoading(false)
    }
  }

  // Helper function to highlight search matches
  const highlightMatch = (text, searchTerm) => {
    if (!searchTerm || !text) return text
    const regex = new RegExp(`(${searchTerm})`, 'gi')
    const parts = text.split(regex)
    return parts.map((part, index) =>
      regex.test(part) ? (
        <span key={index} className="bg-yellow-200 font-medium">{part}</span>
      ) : part
    )
  }

  const filterCompanies = () => {
    if (!searchTerm) {
      setFilteredCompanies(companies)
    } else {
      const searchLower = searchTerm.toLowerCase().trim()
      const filtered = companies.filter(company => {
        // Safety check - ensure company has required properties
        if (!company || !company.address) return false

        // Search by company name
        if (company.name && company.name.toLowerCase().includes(searchLower)) return true

        // Search by description
        if (company.description && company.description.toLowerCase().includes(searchLower)) return true

        // Search by industry
        if (company.industry && company.industry.toLowerCase().includes(searchLower)) return true

        // Search by wallet address - multiple ways
        const companyAddress = company.address.toLowerCase()

        // Exact match (with or without 0x prefix)
        if (companyAddress === searchLower) return true
        if (companyAddress === `0x${searchLower}`) return true

        // Partial address match (beginning)
        if (isPartialAddress(searchTerm) && companyAddress.startsWith(searchLower)) return true

        // Partial address match (end)
        if (searchLower.length >= 4 && companyAddress.endsWith(searchLower)) return true

        // Formatted display match (0x1234...5678)
        const shortAddress = `${companyAddress.slice(0, 6)}...${companyAddress.slice(-4)}`
        if (shortAddress.includes(searchLower)) return true

        return false
      })
      setFilteredCompanies(filtered)
    }
  }

  return (
    <div className="rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 p-8 animate-fadeIn">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold tracking-wide text-white/90">Search Verified Companies</h2>
        <div className="flex items-center space-x-3">
          {searchTerm && (
            <div className="bg-emerald-400/15 text-emerald-300 px-3 py-1 rounded-full text-[11px] font-medium border border-emerald-400/30">
              {filteredCompanies.length} matches
            </div>
          )}
          <div className="bg-indigo-400/15 text-indigo-200 px-3 py-1 rounded-full text-[11px] font-medium border border-indigo-400/30">
            {companies.length} total
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative mb-6">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg className="h-5 w-5 text-white/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          type="text"
          placeholder="Search company name, industry, description, or wallet (0x...)"
            value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white/80 placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-cyan-400/40 focus:border-cyan-400/40 transition"
        />
        {searchTerm && (
          <div className="absolute right-3 top-3">
            <button
              onClick={() => setSearchTerm('')}
              className="text-white/40 hover:text-white/70 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}
      </div>

      {/* Search Tips */}
      <div className="mb-8 p-4 rounded-lg bg-white/5 border border-white/10">
        <div className="flex items-start space-x-3">
          <svg className="w-5 h-5 text-cyan-300 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <h4 className="text-[11px] font-medium text-white/70 mb-1 tracking-wide">Search Tips</h4>
            <p className="text-[11px] leading-relaxed text-white/50">
              • Search by company name, industry, or description<br />
              • Use wallet parts: beginning (0x1234) or ending (ABCD)<br />
              • Only verified companies are shown
            </p>
          </div>
        </div>
      </div>

      {/* Companies Grid */}
      {filteredCompanies.length === 0 ? (
        <div className="text-center py-20 opacity-80">
          <svg className="w-16 h-16 text-white/30 mx-auto mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          <h3 className="text-sm font-medium text-white/80 mb-2">
            {searchTerm ? 'No companies found' : 'No verified companies yet'}
          </h3>
          <p className="text-xs text-white/50 mb-4">
            {searchTerm
              ? `No verified companies match "${searchTerm}".`
              : 'There are currently no verified companies in the system.'
            }
          </p>
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="px-4 py-2 rounded-lg bg-gradient-to-r from-indigo-500 to-cyan-500 text-white text-xs font-medium shadow-lg shadow-indigo-500/20 hover:shadow-cyan-500/30 transition"
            >
              Clear Search
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCompanies.map((company) => (
            <div key={company.address} className="group relative rounded-xl p-6 bg-white/5 border border-white/10 backdrop-blur hover:bg-white/8 transition overflow-hidden">
              <div className="absolute -inset-px pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-400/20 via-cyan-300/10 to-purple-400/20 rounded-xl" />
              </div>
              <div className="relative">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-indigo-400 to-cyan-400 rounded-lg flex items-center justify-center shadow-inner">
                    <span className="text-[#0B1430] font-bold text-lg">
                      {company?.name?.charAt(0)?.toUpperCase() || 'C'}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-white/90 tracking-wide">
                      {searchTerm ? highlightMatch(company?.name || 'Unknown Company', searchTerm) : (company?.name || 'Unknown Company')}
                    </h3>
                    <p className="text-[11px] text-cyan-300 font-medium">
                      {searchTerm ? highlightMatch(company?.industry || '', searchTerm) : (company?.industry || 'Unknown Industry')}
                    </p>
                  </div>
                </div>
                <p className="text-[11px] text-white/60 mb-4 leading-relaxed line-clamp-4">
                  {searchTerm ? highlightMatch(company?.description || '', searchTerm) : (company?.description || 'No description available')}
                </p>
                <div className="mb-4 p-2 bg-white/5 border border-white/10 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <svg className="w-4 h-4 text-white/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    <span className="text-[10px] text-white/50 font-medium">Wallet:</span>
                    <span className="text-[10px] text-white/70 font-mono">
                      {company?.address ? `${company.address.slice(0, 6)}...${company.address.slice(-4)}` : 'Unknown'}
                    </span>
                    {company?.address && (
                      <button
                        onClick={() => navigator.clipboard.writeText(company.address)}
                        className="text-cyan-300 hover:text-cyan-200 text-[10px]"
                        title="Copy full address"
                      >
                        📋
                      </button>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-emerald-400 rounded-full shadow-[0_0_6px_2px_rgba(16,185,129,0.6)]" />
                    <span className="text-[10px] text-emerald-300 font-medium tracking-wide">Verified</span>
                  </div>
                  <button
                    onClick={() => onRequestCredential(company)}
                    className="text-[11px] px-4 py-2 rounded-lg bg-gradient-to-r from-indigo-500 to-cyan-500 text-white font-medium shadow-lg shadow-indigo-500/20 hover:shadow-cyan-500/30 transition"
                  >
                    Request Credential
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default CompanySearch