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
      return <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">Pending</span>
    } else if (request.isApproved) {
      return <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">Approved</span>
    } else {
      return <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">Rejected</span>
    }
  }

  if (loading) {
    return (
      <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-8">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-600 mx-auto"></div>
      </div>
    )
  }

  return (
    <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">My Requests</h2>

      {requests.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Requests Yet</h3>
          <p className="text-gray-600">Your credential requests will appear here.</p>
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
                    To: {request.company?.slice(0, 6)}...{request.company?.slice(-4)}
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
                {request.isProcessed && request.isApproved && (
                  <span className="text-sm text-green-600 font-medium">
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
