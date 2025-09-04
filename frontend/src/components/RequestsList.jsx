import React, { useState, useEffect } from 'react'
import { getEmployeeRequests, getCredentialRequest } from '../utils/contractHelpers'

function RequestsList({ userAddress }) {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadRequests()
  }, [userAddress])

  const loadRequests = async () => {
    try {
      const requestIds = await getEmployeeRequests(userAddress)
      console.log('Request IDs:', requestIds)

      const requestsWithDetails = await Promise.all(
        requestIds.map(async (id) => {
          const details = await getCredentialRequest(id)
          console.log('Request details for ID', id.toString(), ':', details)
          return { id: id.toString(), ...details }
        })
      )

      console.log('All requests with details:', requestsWithDetails)
      setRequests(requestsWithDetails)
    } catch (error) {
      console.error('Error loading requests:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (request) => {
    if (!request.isProcessed) {
      return <span className="px-3 py-1 text-[10px] font-medium rounded-full bg-amber-400/15 text-amber-300 border border-amber-400/30">Pending</span>
    } else if (request.isApproved) {
      return <span className="px-3 py-1 text-[10px] font-medium rounded-full bg-emerald-400/15 text-emerald-300 border border-emerald-400/30">Approved</span>
    } else {
      return <span className="px-3 py-1 text-[10px] font-medium rounded-full bg-rose-400/15 text-rose-300 border border-rose-400/30">Rejected</span>
    }
  }

  return (
    <div className="rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 p-8 animate-fadeIn">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold tracking-wide text-white/90">My Requests</h2>
        <span className="text-[11px] bg-purple-400/20 text-purple-200 px-3 py-1 rounded-full font-medium border border-purple-300/20">
          {loading ? '...' : `${requests.length}`}
        </span>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-24">
          <div className="w-20 h-20 border-4 border-white/20 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {!loading && requests.length === 0 && (
        <div className="text-center py-20 opacity-80">
          <div className="w-20 h-20 mx-auto mb-6 bg-white/10 rounded-full flex items-center justify-center">
            <svg className="w-10 h-10 text-white/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h3 className="text-sm font-medium text-white/80 mb-2">No Requests Yet</h3>
          <p className="text-xs text-white/50">Your credential requests will appear here.</p>
        </div>
      )}

      {!loading && requests.length > 0 && (
        <div className="space-y-5">
          {requests.map((request) => (
            <div key={request.id} className="group relative rounded-xl p-6 bg-white/5 border border-white/10 backdrop-blur hover:bg-white/8 transition">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-semibold text-sm text-white/90 mb-1 tracking-wide">
                    {request.credentialType?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) || 'Credential'}
                  </h3>
                  <p className="text-[11px] text-white/50">
                    To: {request.company?.slice(0, 6)}...{request.company?.slice(-4)}
                  </p>
                </div>
                {getStatusBadge(request)}
              </div>

              <div className="mb-4">
                <p className="text-[10px] font-medium text-white/50 mb-2">Request Message</p>
                <div className="rounded-lg p-3 bg-white/5 border border-white/10">
                  <p className="text-[11px] text-white/60 leading-relaxed">
                    {request.requestMessage || 'No message provided'}
                  </p>
                </div>
              </div>

              <div className="flex justify-between items-center pt-2">
                <span className="text-[10px] text-white/40">
                  {new Date(Number(request.requestTime) * 1000).toLocaleDateString()}
                </span>
                {request.isProcessed && request.isApproved && (
                  <span className="text-[10px] text-emerald-300 font-medium">
                    ✅ Credential Issued
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default RequestsList
