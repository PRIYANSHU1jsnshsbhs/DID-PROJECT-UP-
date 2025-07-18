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

  if (loading) {
    return (
      <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-12 bg-gray-200 rounded"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-48 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Search Verified Companies</h2>
        <div className="flex items-center space-x-3">
          {searchTerm && (
            <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
              {filteredCompanies.length} matches
            </div>
          )}
          <div className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
            {companies.length} total verified
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative mb-6">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          type="text"
          placeholder="Search by company name, industry, description, or wallet address (0x...)..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
        />
        {searchTerm && (
          <div className="absolute right-3 top-3">
            <button
              onClick={() => setSearchTerm('')}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}
      </div>

      {/* Search Tips */}
      <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-start space-x-3">
          <svg className="w-5 h-5 text-blue-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <h4 className="text-sm font-medium text-blue-900 mb-1">Search Tips</h4>
            <p className="text-sm text-blue-700">
              • Search by company name, industry, or description<br />
              • Use wallet addresses: full (0x1234...5678) or partial (1234, 5678)<br />
              • Only verified companies are shown
            </p>
          </div>
        </div>
      </div>

      {/* Companies Grid */}
      {filteredCompanies.length === 0 ? (
        <div className="text-center py-12">
          <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {searchTerm ? 'No companies found' : 'No verified companies available'}
          </h3>
          <p className="text-gray-600 mb-4">
            {searchTerm
              ? `No verified companies match "${searchTerm}". Try searching by company name, industry, or wallet address (0x...).`
              : 'There are currently no verified companies in the system.'
            }
          </p>
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              Clear Search
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCompanies.map((company) => (
            <div key={company.address} className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden hover:shadow-xl transition-shadow">
              <div className="p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold text-lg">
                      {company?.name?.charAt(0)?.toUpperCase() || 'C'}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {searchTerm ? highlightMatch(company?.name || 'Unknown Company', searchTerm) : (company?.name || 'Unknown Company')}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {searchTerm ? highlightMatch(company?.industry || '', searchTerm) : (company?.industry || 'Unknown Industry')}
                    </p>
                  </div>
                </div>

                <p className="text-gray-700 text-sm mb-4 line-clamp-3">
                  {searchTerm ? highlightMatch(company?.description || '', searchTerm) : (company?.description || 'No description available')}
                </p>

                {/* Company Wallet Address */}
                <div className="mb-4 p-2 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    <span className="text-xs text-gray-600 font-medium">Wallet:</span>
                    <span className="text-xs text-gray-800 font-mono">
                      {company?.address ? `${company.address.slice(0, 6)}...${company.address.slice(-4)}` : 'Unknown'}
                    </span>
                    {company?.address && (
                      <button
                        onClick={() => navigator.clipboard.writeText(company.address)}
                        className="text-blue-500 hover:text-blue-600 text-xs"
                        title="Copy full address"
                      >
                        📋
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-xs text-green-600 font-medium">Verified</span>
                  </div>
                  <button
                    onClick={() => onRequestCredential(company)}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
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