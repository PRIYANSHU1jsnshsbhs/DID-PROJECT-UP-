import React, { useState } from 'react'
import { requestCredential } from '../utils/contractHelpers'

function RequestCredentialModal({ company, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    credentialType: '',
    requestMessage: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const credentialTypes = [
    'work_experience',
    'internship',
    'contract',
    'freelance',
    'college_degree',
    'certification',
    'training',
    'other'
  ]

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.credentialType || !formData.requestMessage) {
      setError('Please fill in all fields')
      return
    }

    setLoading(true)
    setError('')

    try {
      await requestCredential(company.address, formData.requestMessage, formData.credentialType)
      onSuccess()
    } catch (error) {
      console.error('Error requesting credential:', error)
      setError(error.message || 'Failed to submit request')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-md animate-fadeIn" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-2xl bg-white/7 backdrop-blur-xl border border-white/10 p-6 shadow-xl shadow-black/40 animate-scaleIn">
        <div className="absolute -inset-px rounded-2xl pointer-events-none">
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-indigo-400/20 via-cyan-300/10 to-purple-400/20 opacity-40" />
        </div>
        <div className="relative">
          <div className="flex justify-between items-start mb-6">
            <h2 className="text-lg font-semibold tracking-wide text-white/90">Request Credential</h2>
            <button
              onClick={onClose}
              className="text-white/40 hover:text-white/80 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="mb-6 p-4 rounded-xl bg-white/5 border border-white/10">
            <h3 className="text-sm font-medium text-white/80 mb-1">{company.name}</h3>
            <p className="text-[11px] text-white/60 leading-relaxed">{company.description}</p>
          </div>

            <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-[11px] font-medium text-white/60 mb-2 tracking-wide">Credential Type</label>
              <select
                name="credentialType"
                value={formData.credentialType}
                onChange={handleChange}
                className="w-full px-3 py-3 rounded-lg bg-white/5 border border-white/10 text-white/80 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400/40 focus:border-cyan-400/40"
                required
              >
                <option value="" className="bg-[#0B1430]">Select credential type</option>
                {credentialTypes.map((type) => (
                  <option key={type} value={type} className="bg-[#0B1430]">
                    {type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-white/60 mb-2 tracking-wide">Request Message</label>
              <textarea
                name="requestMessage"
                value={formData.requestMessage}
                onChange={handleChange}
                rows="4"
                placeholder="Provide context for your request..."
                className="w-full px-3 py-3 rounded-lg bg-white/5 border border-white/10 text-white/80 text-sm placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-cyan-400/40 focus:border-cyan-400/40 resize-none"
                required
              />
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-rose-400/10 border border-rose-400/30">
                <p className="text-[11px] text-rose-300">{error}</p>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 px-4 rounded-lg bg-white/5 border border-white/10 text-white/70 text-sm font-medium hover:bg-white/10 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-3 px-4 rounded-lg bg-gradient-to-r from-indigo-500 to-cyan-500 text-white text-sm font-medium shadow-lg shadow-indigo-500/20 hover:shadow-cyan-500/30 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin mr-2" />
                    Submitting...
                  </div>
                ) : (
                  'Submit Request'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default RequestCredentialModal
