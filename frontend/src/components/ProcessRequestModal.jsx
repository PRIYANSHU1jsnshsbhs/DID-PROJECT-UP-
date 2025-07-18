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
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-800">Process Credential Request</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Request Details */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-medium text-gray-800 mb-2">Request Details</h3>
          <p className="text-sm text-gray-600 mb-1">
            <strong>Employee:</strong> {request.employee}
          </p>
          <p className="text-sm text-gray-600 mb-1">
            <strong>Type:</strong> {request.credentialType?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
          </p>
          <p className="text-sm text-gray-600">
            <strong>Message:</strong> {request.requestMessage}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Decision */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Decision
            </label>
            <div className="flex space-x-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="decision"
                  value="approve"
                  checked={decision === 'approve'}
                  onChange={(e) => setDecision(e.target.value)}
                  className="mr-2"
                />
                <span className="text-green-600 font-medium">Approve</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="decision"
                  value="reject"
                  checked={decision === 'reject'}
                  onChange={(e) => setDecision(e.target.value)}
                  className="mr-2"
                />
                <span className="text-red-600 font-medium">Reject</span>
              </label>
            </div>
          </div>

          {/* Credential Details (only if approving) */}
          {decision === 'approve' && (
            <>
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg mb-4">
                <h4 className="text-sm font-medium text-blue-900 mb-1">
                  {isCollegeDegree ? 'College Degree Information' : 'Work Experience Information'}
                </h4>
                <p className="text-sm text-blue-700">
                  {isCollegeDegree
                    ? 'Fill in the educational credential details to create the NFT.'
                    : 'Fill in the work experience details to create the NFT.'
                  }
                </p>
              </div>

              {isCollegeDegree ? (
                // College Degree Fields
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Degree Name *
                      </label>
                      <input
                        type="text"
                        name="degreeName"
                        value={credentialData.degreeName}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        placeholder="e.g., Bachelor of Science"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Major/Field of Study
                      </label>
                      <input
                        type="text"
                        name="major"
                        value={credentialData.major}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        placeholder="e.g., Computer Science"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Institution *
                      </label>
                      <input
                        type="text"
                        name="institution"
                        value={credentialData.institution}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        placeholder="e.g., University of Technology"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Graduation Year *
                      </label>
                      <input
                        type="number"
                        name="graduationYear"
                        value={credentialData.graduationYear}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        placeholder="e.g., 2024"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        GPA
                      </label>
                      <input
                        type="text"
                        name="gpa"
                        value={credentialData.gpa}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        placeholder="e.g., 3.8"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Honors/Awards
                      </label>
                      <input
                        type="text"
                        name="honors"
                        value={credentialData.honors}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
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
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Position *
                      </label>
                      <input
                        type="text"
                        name="position"
                        value={credentialData.position}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        placeholder="e.g., Senior Developer"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Department
                      </label>
                      <input
                        type="text"
                        name="department"
                        value={credentialData.department}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        placeholder="e.g., Engineering"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Start Date *
                      </label>
                      <input
                        type="date"
                        name="startDate"
                        value={credentialData.startDate}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        End Date
                      </label>
                      <input
                        type="date"
                        name="endDate"
                        value={credentialData.endDate}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        placeholder="Leave empty if currently employed"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Performance Rating
                    </label>
                    <select
                      name="performance"
                      value={credentialData.performance}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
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
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {isCollegeDegree ? 'Skills/Competencies Gained' : 'Skills Gained'}
                </label>
                <input
                  type="text"
                  name="skills"
                  value={credentialData.skills}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder={isCollegeDegree
                    ? "Python, Data Analysis, Research (comma separated)"
                    : "React, Node.js, Python (comma separated)"
                  }
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {isCollegeDegree ? 'Additional Details' : 'Job Description & Achievements'}
                </label>
                <textarea
                  name="description"
                  value={credentialData.description}
                  onChange={handleChange}
                  rows="4"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                  placeholder={isCollegeDegree
                    ? "Additional information about coursework, projects, achievements..."
                    : "Describe the role, responsibilities, and key achievements..."
                  }
                />
              </div>
            </>
          )}

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`flex-1 py-3 px-4 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${decision === 'approve'
                ? 'bg-green-600 hover:bg-green-700'
                : decision === 'reject'
                  ? 'bg-red-600 hover:bg-red-700'
                  : 'bg-gray-400'
                }`}
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Processing...
                </div>
              ) : (
                `${decision === 'approve' ? 'Approve' : decision === 'reject' ? 'Reject' : 'Process'} Request`
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ProcessRequestModal
