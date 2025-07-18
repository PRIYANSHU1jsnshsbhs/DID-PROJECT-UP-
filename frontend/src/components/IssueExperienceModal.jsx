import React, { useState } from 'react'
import { useAccount } from 'wagmi'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Textarea } from './ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { uploadToIPFS } from '../lib/ipfs'
import { issueCredentialNFT } from '../utils/contractHelpers'
import { toast } from 'sonner'
import { X, Loader2, User, Calendar, Award, FileText } from 'lucide-react'

function IssueExperienceModal({ onClose, onSuccess }) {
  const { address } = useAccount()
  const [isLoading, setIsLoading] = useState(false)
  const [issueMode, setIssueMode] = useState('prepare') // 'prepare' or 'direct'
  const [formData, setFormData] = useState({
    employeeAddress: '',
    position: '',
    department: '',
    startDate: '',
    endDate: '',
    skills: '',
    performance: '',
    experienceType: 'work_experience',
    description: '',
    // College degree specific fields
    degreeName: '',
    major: '',
    institution: '',
    graduationYear: '',
    gpa: '',
    honors: ''
  })

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    // Validate based on experience type
    if (formData.experienceType === 'college_degree') {
      if (!formData.employeeAddress || !formData.degreeName || !formData.institution || !formData.graduationYear) {
        toast.error('Please fill in all required fields for college degree')
        return
      }
    } else {
      if (!formData.employeeAddress || !formData.position || !formData.startDate) {
        toast.error('Please fill in all required fields for work experience')
        return
      }
    }

    // Validate Ethereum address
    if (!formData.employeeAddress.match(/^0x[a-fA-F0-9]{40}$/)) {
      toast.error('Please enter a valid Ethereum address')
      return
    }

    setIsLoading(true)
    try {
      // Create metadata based on experience type
      let metadata = {
        employeeAddress: formData.employeeAddress,
        experienceType: formData.experienceType,
        description: formData.description,
        issuedBy: address,
        issuedAt: new Date().toISOString(),
        companyVerified: true
      }

      if (formData.experienceType === 'college_degree') {
        metadata = {
          ...metadata,
          degreeName: formData.degreeName,
          major: formData.major,
          institution: formData.institution,
          graduationYear: formData.graduationYear,
          gpa: formData.gpa,
          honors: formData.honors,
          skills: formData.skills.split(',').map(s => s.trim()).filter(s => s),
        }
      } else {
        metadata = {
          ...metadata,
          position: formData.position,
          department: formData.department,
          startDate: formData.startDate,
          endDate: formData.endDate || 'Present',
          skills: formData.skills.split(',').map(s => s.trim()).filter(s => s),
          performance: formData.performance,
        }
      }

      // Upload metadata to IPFS
      const metadataURI = await uploadToIPFS(metadata)

      if (issueMode === 'direct') {
        // For direct mode, we can't actually mint the NFT due to contract limitations
        // Instead, we'll provide detailed instructions for the employee
        console.log('Direct issuance attempted - providing instructions instead')

        const instructionMessage = `
📋 **Direct NFT Issuance Instructions**

Due to smart contract security requirements, direct NFT issuance requires the employee's wallet interaction. Please follow these steps:

**For the Employee (${formData.employeeAddress.slice(0, 6)}...${formData.employeeAddress.slice(-4)}):**

1. 🔗 Visit the Individual Dashboard at: ${window.location.origin}/dashboard/individual
2. 📝 Connect wallet address: ${formData.employeeAddress}
3. 🎯 Go to "Request Credentials" tab
4. 🏢 Search for your company: ${address.slice(0, 6)}...${address.slice(-4)}
5. ✅ Submit a credential request with the message: "Direct issuance request - ${formData.experienceType}"

**For the Company:**
6. 🔄 Refresh your "Credential Requests" tab 
7. ✅ Approve the request to mint the NFT

**Credential Details Prepared:**
- Type: ${formData.experienceType === 'college_degree' ? 'College Degree' : 'Work Experience'}
${formData.experienceType === 'college_degree'
            ? `- Degree: ${formData.degreeName}
- Institution: ${formData.institution}
- Graduation Year: ${formData.graduationYear}`
            : `- Position: ${formData.position}
- Department: ${formData.department}
- Start Date: ${formData.startDate}`}

📁 **IPFS Metadata URI:** ${metadataURI}
        `

        // Create a formatted notification
        toast.info(instructionMessage, {
          duration: 15000,
          style: {
            maxWidth: '600px',
            fontSize: '14px',
            whiteSpace: 'pre-line'
          }
        })

        // Also log for easy copying
        console.log('=== DIRECT ISSUANCE INSTRUCTIONS ===')
        console.log('Employee Address:', formData.employeeAddress)
        console.log('Company Address:', address)
        console.log('Credential Type:', formData.experienceType)
        console.log('IPFS URI:', metadataURI)
        console.log('Metadata:', metadata)
        console.log('=====================================')

      } else {
        // Prepare mode - store for later request
        console.log('Prepared credential metadata:', {
          recipientAddress: formData.employeeAddress,
          credentialType: formData.experienceType,
          metadataURI,
          metadata
        })

        toast.info(
          `Credential data prepared! Please ask the employee (${formData.employeeAddress.slice(0, 6)}...${formData.employeeAddress.slice(-4)}) to request this ${formData.experienceType === 'college_degree' ? 'college degree' : 'work experience'} credential from their dashboard. You can then approve it from your company dashboard.`,
          { duration: 8000 }
        )
      }

      onSuccess()
    } catch (error) {
      console.error('Error processing credential:', error)
      toast.error(error.message || `Failed to ${issueMode === 'direct' ? 'issue' : 'prepare'} credential NFT`)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center">
              <Award className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">
                {formData.experienceType === 'college_degree' ? 'Issue College Degree NFT' : 'Issue Experience NFT'}
              </h3>
              <p className="text-sm text-gray-600">
                {issueMode === 'direct'
                  ? 'Issue NFT directly to employee wallet address'
                  : 'Prepare credential for employee request workflow'
                }
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {/* Issue Mode Selection */}
          <div className="space-y-4">
            <Label className="text-base font-semibold text-gray-900">Issuance Mode</Label>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setIssueMode('prepare')}
                className={`flex-1 p-4 rounded-lg border-2 transition-all ${issueMode === 'prepare'
                    ? 'border-purple-600 bg-purple-50 text-purple-700'
                    : 'border-gray-200 hover:border-gray-300'
                  }`}
              >
                <div className="text-sm font-medium">Prepare for Request</div>
                <div className="text-xs text-gray-600 mt-1">
                  Employee must request, then you approve
                </div>
              </button>
              <button
                type="button"
                onClick={() => setIssueMode('direct')}
                className={`flex-1 p-4 rounded-lg border-2 transition-all ${issueMode === 'direct'
                    ? 'border-purple-600 bg-purple-50 text-purple-700'
                    : 'border-gray-200 hover:border-gray-300'
                  }`}
              >
                <div className="text-sm font-medium">Guided Direct Issue</div>
                <div className="text-xs text-gray-600 mt-1">
                  Get step-by-step instructions for employee-initiated issuance
                </div>
              </button>
            </div>
          </div>

          {issueMode === 'direct' && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <div className="w-5 h-5 bg-yellow-400 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-yellow-800 text-xs font-bold">!</span>
                </div>
                <div className="text-sm">
                  <div className="font-medium text-yellow-800">Guided Direct NFT Issuance</div>
                  <div className="text-yellow-700 mt-1">
                    Due to smart contract security, the employee must initiate the request from their wallet.
                    This tool will prepare the credential data and provide step-by-step instructions for the employee to request and you to approve.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Current Workflow Notice - only show in prepare mode */}
          {issueMode === 'prepare' && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-white text-xs font-bold">!</span>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-blue-900 mb-1">Request-Based Workflow</h4>
                  <p className="text-sm text-blue-700">
                    In prepare mode, the employee must request credentials first from their dashboard.
                    You can then approve the request from your credential requests tab.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Employee Address */}
          <div>
            <Label htmlFor="employeeAddress" className="flex items-center gap-2">
              <User className="w-4 h-4" />
              {formData.experienceType === 'college_degree' ? 'Student/Graduate MetaMask Address *' : 'Employee MetaMask Address *'}
            </Label>
            <Input
              id="employeeAddress"
              placeholder="0x1234567890123456789012345678901234567890"
              value={formData.employeeAddress}
              onChange={(e) => handleInputChange('employeeAddress', e.target.value)}
              className="mt-1 font-mono text-sm"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Enter the complete Ethereum wallet address (42 characters starting with 0x).
              {issueMode === 'direct' && (
                <span className="text-purple-600 font-medium">
                  {' '}The NFT will be sent directly to this address.
                </span>
              )}
            </p>
          </div>

          {/* Experience Type */}
          <div>
            <Label>Credential Type</Label>
            <Select value={formData.experienceType} onValueChange={(value) => handleInputChange('experienceType', value)}>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select credential type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="work_experience">Work Experience</SelectItem>
                <SelectItem value="internship">Internship</SelectItem>
                <SelectItem value="contract">Contract Work</SelectItem>
                <SelectItem value="freelance">Freelance</SelectItem>
                <SelectItem value="college_degree">College Degree</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Conditional Fields for College Degree */}
          {formData.experienceType === 'college_degree' && (
            <>
              {/* Degree Name and Major */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="degreeName">Degree Name *</Label>
                  <Input
                    id="degreeName"
                    placeholder="e.g., Bachelor of Science"
                    value={formData.degreeName}
                    onChange={(e) => handleInputChange('degreeName', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="major">Major/Field of Study</Label>
                  <Input
                    id="major"
                    placeholder="e.g., Computer Science"
                    value={formData.major}
                    onChange={(e) => handleInputChange('major', e.target.value)}
                  />
                </div>
              </div>

              {/* Institution and Graduation Year */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="institution">Institution *</Label>
                  <Input
                    id="institution"
                    placeholder="e.g., University of Technology"
                    value={formData.institution}
                    onChange={(e) => handleInputChange('institution', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="graduationYear">Graduation Year *</Label>
                  <Input
                    id="graduationYear"
                    type="number"
                    placeholder="e.g., 2024"
                    value={formData.graduationYear}
                    onChange={(e) => handleInputChange('graduationYear', e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* GPA and Honors */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="gpa">GPA</Label>
                  <Input
                    id="gpa"
                    placeholder="e.g., 3.8"
                    value={formData.gpa}
                    onChange={(e) => handleInputChange('gpa', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="honors">Honors/Awards</Label>
                  <Input
                    id="honors"
                    placeholder="e.g., Summa Cum Laude"
                    value={formData.honors}
                    onChange={(e) => handleInputChange('honors', e.target.value)}
                  />
                </div>
              </div>
            </>
          )}

          {/* Conditional Fields for Work Experience */}
          {formData.experienceType !== 'college_degree' && (
            <>
              {/* Position and Department */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="position">Position *</Label>
                  <Input
                    id="position"
                    placeholder="e.g., Senior Developer"
                    value={formData.position}
                    onChange={(e) => handleInputChange('position', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="department">Department</Label>
                  <Input
                    id="department"
                    placeholder="e.g., Engineering"
                    value={formData.department}
                    onChange={(e) => handleInputChange('department', e.target.value)}
                  />
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="startDate" className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Start Date *
                  </Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => handleInputChange('startDate', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="endDate">End Date</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => handleInputChange('endDate', e.target.value)}
                    placeholder="Leave empty if currently employed"
                  />
                </div>
              </div>

              {/* Performance */}
              <div>
                <Label htmlFor="performance">Performance Rating</Label>
                <Select value={formData.performance} onValueChange={(value) => handleInputChange('performance', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select performance rating" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="excellent">Excellent</SelectItem>
                    <SelectItem value="good">Good</SelectItem>
                    <SelectItem value="satisfactory">Satisfactory</SelectItem>
                    <SelectItem value="needs_improvement">Needs Improvement</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {/* Skills */}
          <div>
            <Label htmlFor="skills">
              {formData.experienceType === 'college_degree' ? 'Skills/Competencies Gained' : 'Skills Gained'}
            </Label>
            <Input
              id="skills"
              placeholder={formData.experienceType === 'college_degree'
                ? "Python, Data Analysis, Research (comma separated)"
                : "React, Node.js, Python (comma separated)"
              }
              value={formData.skills}
              onChange={(e) => handleInputChange('skills', e.target.value)}
            />
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="description" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              {formData.experienceType === 'college_degree' ? 'Additional Details' : 'Job Description & Achievements'}
            </Label>
            <Textarea
              id="description"
              placeholder={formData.experienceType === 'college_degree'
                ? "Additional information about coursework, projects, achievements..."
                : "Describe the role, responsibilities, and key achievements..."
              }
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              rows={4}
              className="mt-1"
            />
          </div>

          {/* Submit Button */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-purple-600 hover:bg-purple-700"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {issueMode === 'direct' ? 'Preparing Instructions...' : 'Preparing...'}
                </>
              ) : (
                <>
                  <Award className="w-4 h-4 mr-2" />
                  {issueMode === 'direct'
                    ? `Prepare ${formData.experienceType === 'college_degree' ? 'College Degree' : 'Experience'} Instructions`
                    : `Prepare ${formData.experienceType === 'college_degree' ? 'College Degree' : 'Experience'} Data`
                  }
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default IssueExperienceModal
