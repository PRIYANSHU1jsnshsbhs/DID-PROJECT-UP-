import React, { useState } from 'react'
import { processCredentialRequest } from '../utils/contractHelpers'
import { uploadJSONToPinata } from '../lib/ipfs'

function ProcessRequestModal({ request, onClose, onSuccess }) {
  const [decision, setDecision] = useState('')
  const [credentialData, setCredentialData] = useState({
    // Work Experience fields
    position: '',
    department: '',
    startDate: '',
    endDate: '',
    skills: '',
    performance: '',
    description: '',
    // College Degree fields
    degreeName: '',
    major: '',
    institution: '',
    graduationYear: '',
    gpa: '',
    honors: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const isCollegeDegree = request.credentialType === 'college_degree'

  const handleChange = (e) => {
    setCredentialData({ ...credentialData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!decision) {
      setError('Please select approve or reject')
      return
    }

    // Validation for approval
    if (decision === 'approve') {
      if (isCollegeDegree) {
        if (!credentialData.degreeName || !credentialData.institution || !credentialData.graduationYear) {
          setError('Please fill in all required fields for college degree')
          return
        }
      } else {
        if (!credentialData.position || !credentialData.startDate) {
          setError('Please fill in all required fields for work experience')
          return
        }
      }
    }

    setLoading(true)
    setError('')

    try {
      let ipfsUri = ''

      if (decision === 'approve') {
        // Create credential metadata based on type
        let metadata = {
          credentialType: request.credentialType,
          employee: request.employee,
          company: request.company,
          issuedAt: new Date().toISOString(),
          companyVerified: true,
          requestMessage: request.requestMessage
        }

        if (isCollegeDegree) {
          metadata = {
            ...metadata,
            degreeName: credentialData.degreeName,
            major: credentialData.major,
            institution: credentialData.institution,
            graduationYear: credentialData.graduationYear,
            gpa: credentialData.gpa,
            honors: credentialData.honors,
            skills: credentialData.skills.split(',').map(s => s.trim()).filter(s => s),
            description: credentialData.description
          }
        } else {
          metadata = {
            ...metadata,
            position: credentialData.position,
            department: credentialData.department,
            startDate: credentialData.startDate,
            endDate: credentialData.endDate || 'Present',
            skills: credentialData.skills.split(',').map(s => s.trim()).filter(s => s),
            performance: credentialData.performance,
            description: credentialData.description
          }
        }

        // Upload to IPFS
        ipfsUri = await uploadJSONToPinata(metadata)
      }

      // Process the request on blockchain
      await processCredentialRequest(
        request.id,
        decision === 'approve',
        ipfsUri
      )

      onSuccess()
    } catch (error) {
      console.error('Error processing request:', error)
      setError(error.message || 'Failed to process request')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-xl" onClick={onClose} />
      <div className="relative bg-white/5 border border-white/10 rounded-2xl shadow-[0_0_0_1px_rgba(255,255,255,0.05)] max-w-3xl w-full p-8 max-h-[90vh] overflow-y-auto animate-scaleIn">
        {/* Glow / gradient accents */}
        <div className="pointer-events-none absolute -inset-px rounded-2xl bg-gradient-to-br from-indigo-500/20 via-transparent to-fuchsia-500/20 opacity-60" />
        <div className="relative">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h2 className="text-lg font-semibold tracking-wide text-white/90 mb-1">Process Credential Request</h2>
              <p className="text-[12px] text-white/50">Approve or reject and optionally mint a verified NFT credential.</p>
            </div>
            <button
              onClick={onClose}
              className="text-white/40 hover:text-white/80 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Request Details */}
          <div className="mb-8 p-5 rounded-xl bg-white/5 border border-white/10">
            <h3 className="text-xs font-semibold tracking-wide text-white/60 mb-3">REQUEST DETAILS</h3>
            <div className="space-y-1 text-[12px]">
              <p className="text-white/70"><span className="text-white/40 mr-1">Employee:</span>{request.employee}</p>
              <p className="text-white/70"><span className="text-white/40 mr-1">Type:</span>{request.credentialType?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</p>
              <p className="text-white/70 leading-relaxed"><span className="text-white/40 mr-1">Message:</span>{request.requestMessage || '—'}</p>
            </div>
          </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Decision */}
          <div>
            <label className="block text-xs font-semibold tracking-wide text-white/60 mb-3">DECISION</label>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setDecision('approve')}
                className={`px-4 py-2 rounded-lg text-xs font-medium transition border backdrop-blur
                  ${decision === 'approve'
                    ? 'bg-emerald-400/20 border-emerald-300/30 text-emerald-200 shadow-[0_0_0_1px_rgba(16,185,129,0.4),0_0_12px_-2px_rgba(16,185,129,0.5)]'
                    : 'bg-white/5 border-white/10 text-white/50 hover:text-white/80 hover:bg-white/10'}
                `}
              >Approve</button>
              <button
                type="button"
                onClick={() => setDecision('reject')}
                className={`px-4 py-2 rounded-lg text-xs font-medium transition border backdrop-blur
                  ${decision === 'reject'
                    ? 'bg-rose-400/20 border-rose-300/30 text-rose-200 shadow-[0_0_0_1px_rgba(244,63,94,0.4),0_0_12px_-2px_rgba(244,63,94,0.5)]'
                    : 'bg-white/5 border-white/10 text-white/50 hover:text-white/80 hover:bg-white/10'}
                `}
              >Reject</button>
            </div>
          </div>

          {/* Credential Details (only if approving) */}
          {decision === 'approve' && (
            <>
              <div className="p-5 bg-white/5 border border-white/10 rounded-xl mb-2">
                <h4 className="text-xs font-semibold tracking-wide text-white/60 mb-2">
                  {isCollegeDegree ? 'COLLEGE DEGREE INFORMATION' : 'WORK EXPERIENCE INFORMATION'}
                </h4>
                <p className="text-[11px] text-white/50 leading-relaxed">
                  {isCollegeDegree
                    ? 'Provide academic credential fields; these will be embedded into immutable metadata.'
                    : 'Provide role & performance details; they will be stored permanently in the NFT metadata.'}
                </p>
              </div>

              {isCollegeDegree ? (
                // College Degree Fields
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-medium text-white/60 mb-2">
                        Degree Name *
                      </label>
                      <input
                        type="text"
                        name="degreeName"
                        value={credentialData.degreeName}
                        onChange={handleChange}
                        className="glass-input"
                        placeholder="e.g., Bachelor of Science"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-white/60 mb-2">
                        Major/Field of Study
                      </label>
                      <input
                        type="text"
                        name="major"
                        value={credentialData.major}
                        onChange={handleChange}
                        className="glass-input"
                        placeholder="e.g., Computer Science"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-medium text-white/60 mb-2">
                        Institution *
                      </label>
                      <input
                        type="text"
                        name="institution"
                        value={credentialData.institution}
                        onChange={handleChange}
                        className="glass-input"
                        placeholder="e.g., University of Technology"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-white/60 mb-2">
                        Graduation Year *
                      </label>
                      <input
                        type="number"
                        name="graduationYear"
                        value={credentialData.graduationYear}
                        onChange={handleChange}
                        className="glass-input"
                        placeholder="e.g., 2024"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-medium text-white/60 mb-2">
                        GPA
                      </label>
                      <input
                        type="text"
                        name="gpa"
                        value={credentialData.gpa}
                        onChange={handleChange}
                        className="glass-input"
                        placeholder="e.g., 3.8"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-white/60 mb-2">
                        Honors/Awards
                      </label>
                      <input
                        type="text"
                        name="honors"
                        value={credentialData.honors}
                        onChange={handleChange}
                        className="glass-input"
                        placeholder="e.g., Summa Cum Laude"
                      />
                    </div>
                  </div>
                </>
              ) : (
                // Work Experience Fields
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-medium text-white/60 mb-2">
                        Position *
                      </label>
                      <input
                        type="text"
                        name="position"
                        value={credentialData.position}
                        onChange={handleChange}
                        className="glass-input"
                        placeholder="e.g., Senior Developer"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-white/60 mb-2">
                        Department
                      </label>
                      <input
                        type="text"
                        name="department"
                        value={credentialData.department}
                        onChange={handleChange}
                        className="glass-input"
                        placeholder="e.g., Engineering"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-medium text-white/60 mb-2">
                        Start Date *
                      </label>
                      <input
                        type="date"
                        name="startDate"
                        value={credentialData.startDate}
                        onChange={handleChange}
                        className="glass-input"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-white/60 mb-2">
                        End Date
                      </label>
                      <input
                        type="date"
                        name="endDate"
                        value={credentialData.endDate}
                        onChange={handleChange}
                        className="glass-input"
                        placeholder="Leave empty if currently employed"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-white/60 mb-2">
                      Performance Rating
                    </label>
                    <select
                      name="performance"
                      value={credentialData.performance}
                      onChange={handleChange}
                      className="glass-input"
                    >
                      <option value="">Select performance rating</option>
                      <option value="excellent">Excellent</option>
                      <option value="good">Good</option>
                      <option value="satisfactory">Satisfactory</option>
                      <option value="needs_improvement">Needs Improvement</option>
                    </select>
                  </div>
                </>
              )}

              {/* Common Fields */}
              <div>
                <label className="block text-[11px] font-medium text-white/60 mb-2">
                  {isCollegeDegree ? 'Skills/Competencies Gained' : 'Skills Gained'}
                </label>
                <input
                  type="text"
                  name="skills"
                  value={credentialData.skills}
                  onChange={handleChange}
                  className="glass-input"
                  placeholder={isCollegeDegree
                    ? 'Python, Data Analysis, Research (comma separated)'
                    : 'React, Node.js, Python (comma separated)'
                  }
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-white/60 mb-2">
                  {isCollegeDegree ? 'Additional Details' : 'Job Description & Achievements'}
                </label>
                <textarea
                  name="description"
                  value={credentialData.description}
                  onChange={handleChange}
                  rows="4"
                  className="glass-input resize-none"
                  placeholder={isCollegeDegree
                    ? 'Additional information about coursework, projects, achievements...'
                    : 'Describe the role, responsibilities, and key achievements...'
                  }
                />
              </div>
            </>
          )}

          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-400/30 rounded-lg">
              <p className="text-[12px] text-rose-300">{error}</p>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-12 rounded-lg border border-white/10 bg-white/5 text-white/70 text-sm font-medium hover:bg-white/10 hover:text-white transition"
            >Cancel</button>
            <button
              type="submit"
              disabled={loading}
              className={`flex-1 h-12 rounded-lg text-sm font-medium tracking-wide transition relative overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed
                ${decision === 'approve'
                  ? 'bg-gradient-to-r from-emerald-400 to-cyan-400 text-[#0B1430] hover:from-emerald-300 hover:to-cyan-300'
                  : decision === 'reject'
                    ? 'bg-gradient-to-r from-rose-500 to-fuchsia-500 text-white hover:from-rose-400 hover:to-fuchsia-400'
                    : 'bg-white/10 text-white/50 cursor-not-allowed'}
              `}
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white/40 border-t-transparent rounded-full animate-spin" />
                  <span>Processing...</span>
                </div>
              ) : (
                <span>{decision === 'approve' ? 'Approve Request' : decision === 'reject' ? 'Reject Request' : 'Select Decision'}</span>
              )}
            </button>
          </div>
        </form>
        </div>
      </div>
    </div>
  )
}

export default ProcessRequestModal
