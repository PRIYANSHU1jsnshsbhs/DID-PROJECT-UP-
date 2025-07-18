import React from 'react'
import { Card, CardContent } from './ui/card'
import { Calendar, MapPin, Award, Building2, User, Star, ExternalLink } from 'lucide-react'

function ExperienceCard({ experience, isCompanyView = false }) {
  const getPerformanceColor = (performance) => {
    switch (performance) {
      case 'excellent': return 'text-green-600 bg-green-100'
      case 'good': return 'text-blue-600 bg-blue-100'
      case 'satisfactory': return 'text-yellow-600 bg-yellow-100'
      case 'needs_improvement': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const formatDate = (dateStr) => {
    if (!dateStr || dateStr === 'Present') return dateStr
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short'
    })
  }

  const calculateDuration = (startDate, endDate) => {
    const start = new Date(startDate)
    const end = endDate && endDate !== 'Present' ? new Date(endDate) : new Date()

    const diffTime = Math.abs(end - start)
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    const diffMonths = Math.floor(diffDays / 30)

    if (diffMonths < 1) return '< 1 month'
    if (diffMonths < 12) return `${diffMonths} month${diffMonths > 1 ? 's' : ''}`

    const years = Math.floor(diffMonths / 12)
    const remainingMonths = diffMonths % 12

    let duration = `${years} year${years > 1 ? 's' : ''}`
    if (remainingMonths > 0) {
      duration += ` ${remainingMonths} month${remainingMonths > 1 ? 's' : ''}`
    }

    return duration
  }

  return (
    <Card className="bg-white/95 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300 border border-purple-100">
      <CardContent className="p-6">
        {/* Header */}
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Award className="w-5 h-5 text-purple-600" />
              <h3 className="font-bold text-lg text-gray-800">{experience.position}</h3>
            </div>

            {isCompanyView ? (
              <div className="flex items-center gap-2 text-gray-600">
                <User className="w-4 h-4" />
                <span className="text-sm">
                  {experience.employeeAddress?.slice(0, 6)}...{experience.employeeAddress?.slice(-4)}
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-gray-600">
                <Building2 className="w-4 h-4" />
                <span className="text-sm">
                  {experience.issuedBy?.slice(0, 6)}...{experience.issuedBy?.slice(-4)}
                </span>
              </div>
            )}
          </div>

          {/* Experience Type Badge */}
          <span className="px-3 py-1 text-xs font-medium bg-purple-100 text-purple-800 rounded-full">
            {experience.experienceType?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
          </span>
        </div>

        {/* Department */}
        {experience.department && (
          <div className="flex items-center gap-2 mb-3">
            <Building2 className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-600">{experience.department}</span>
          </div>
        )}

        {/* Duration */}
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-4 h-4 text-gray-400" />
          <span className="text-sm text-gray-600">
            {formatDate(experience.startDate)} - {formatDate(experience.endDate)}
            <span className="text-purple-600 font-medium ml-2">
              ({calculateDuration(experience.startDate, experience.endDate)})
            </span>
          </span>
        </div>

        {/* Performance Rating */}
        {experience.performance && (
          <div className="flex items-center gap-2 mb-4">
            <Star className="w-4 h-4 text-gray-400" />
            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPerformanceColor(experience.performance)}`}>
              {experience.performance.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </span>
          </div>
        )}

        {/* Skills */}
        {experience.skills && experience.skills.length > 0 && (
          <div className="mb-4">
            <p className="text-sm font-medium text-gray-700 mb-2">Skills:</p>
            <div className="flex flex-wrap gap-2">
              {experience.skills.map((skill, index) => (
                <span
                  key={index}
                  className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded-md"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Description */}
        {experience.description && (
          <div className="mb-4">
            <p className="text-sm font-medium text-gray-700 mb-1">Description:</p>
            <p className="text-sm text-gray-600 leading-relaxed">
              {experience.description}
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="pt-4 border-t border-gray-100 space-y-2">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
              <span className="text-xs text-gray-500">NFT Verified</span>
            </div>

            <div className="text-xs text-gray-500">
              Issued: {new Date(experience.issuedAt).toLocaleDateString()}
            </div>
          </div>

          {/* Token ID and IPFS Link */}
          <div className="flex justify-between items-center text-xs">
            <span className="text-gray-500">Token ID: {experience.tokenId}</span>

            {experience.tokenURI && (
              <a
                href={experience.tokenURI.startsWith('ipfs://')
                  ? `https://ipfs.io/ipfs/${experience.tokenURI.replace('ipfs://', '')}`
                  : experience.tokenURI}
                target="_blank"
                rel="noopener noreferrer"
                className="text-purple-600 hover:text-purple-800 flex items-center gap-1"
              >
                <ExternalLink className="w-3 h-3" />
                View on IPFS
              </a>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default ExperienceCard
