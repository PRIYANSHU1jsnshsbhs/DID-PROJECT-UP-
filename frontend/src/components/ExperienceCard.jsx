import React from 'react'
import { Card, CardContent } from './ui/card'
import { Calendar, Award, Building2, User, Star, ExternalLink } from 'lucide-react'

function ExperienceCard({ experience, isCompanyView = false }) {
  const getPerformanceColor = (performance) => {
    switch (performance) {
      case 'excellent': return 'bg-emerald-400/15 text-emerald-300 border border-emerald-400/20'
      case 'good': return 'bg-blue-400/15 text-blue-300 border border-blue-400/20'
      case 'satisfactory': return 'bg-amber-400/15 text-amber-300 border border-amber-400/20'
      case 'needs_improvement': return 'bg-rose-400/15 text-rose-300 border border-rose-400/20'
      default: return 'bg-white/10 text-white/60 border border-white/10'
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
    <Card className="group relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden hover:bg-white/8 transition duration-300">
      {/* subtle gradient edge */}
      <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
        <div className="absolute -inset-px rounded-xl bg-gradient-to-br from-indigo-400/20 via-cyan-300/10 to-purple-400/20 blur-[2px]" />
      </div>
      <CardContent className="relative p-6">
        {/* Header */}
        <div className="flex justify-between items-start mb-5">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-400 to-cyan-400 flex items-center justify-center shadow-inner">
                <Award className="w-5 h-5 text-[#0B1430]" />
              </div>
              <h3 className="font-semibold text-base text-white/90 leading-snug tracking-wide">
                {experience.position || 'Role'}
              </h3>
            </div>

            {isCompanyView ? (
              <div className="flex items-center gap-2 text-white/50 text-xs">
                <User className="w-4 h-4" />
                <span>
                  {experience.employeeAddress?.slice(0, 6)}...{experience.employeeAddress?.slice(-4)}
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-white/50 text-xs">
                <Building2 className="w-4 h-4" />
                <span>
                  {experience.issuedBy?.slice(0, 6)}...{experience.issuedBy?.slice(-4)}
                </span>
              </div>
            )}
          </div>

          {/* Experience Type Badge */}
          <span className="text-[10px] px-3 py-1 font-medium rounded-full bg-fuchsia-400/15 text-fuchsia-300 border border-fuchsia-400/30 backdrop-blur">
            {experience.experienceType?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) || 'Experience'}
          </span>
        </div>

        {/* Department */}
        {experience.department && (
          <div className="flex items-center gap-2 mb-3 text-[11px] text-white/60">
            <Building2 className="w-4 h-4" />
            <span>{experience.department}</span>
          </div>
        )}

        {/* Duration */}
        <div className="flex items-center gap-2 mb-4 text-[11px] text-white/60">
          <Calendar className="w-4 h-4" />
          <span>
            {formatDate(experience.startDate)} - {formatDate(experience.endDate)}
            <span className="text-cyan-300 font-medium ml-2">
              ({calculateDuration(experience.startDate, experience.endDate)})
            </span>
          </span>
        </div>

        {/* Performance Rating */}
        {experience.performance && (
          <div className="flex items-center gap-2 mb-4">
            <Star className="w-4 h-4 text-white/40" />
            <span className={`px-2 py-1 text-[10px] font-medium rounded-full backdrop-blur ${getPerformanceColor(experience.performance)}`}>
              {experience.performance.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </span>
          </div>
        )}

        {/* Skills */}
        {experience.skills && experience.skills.length > 0 && (
          <div className="mb-4">
            <p className="text-[10px] font-medium text-white/50 mb-2">Skills</p>
            <div className="flex flex-wrap gap-2">
              {experience.skills.map((skill, index) => (
                <span
                  key={index}
                  className="px-2 py-1 text-[10px] bg-white/10 text-white/70 rounded-md border border-white/10"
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
            <p className="text-[10px] font-medium text-white/50 mb-2">Description</p>
            <p className="text-[11px] text-white/60 leading-relaxed">
              {experience.description}
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="mt-5 pt-4 border-t border-white/10 space-y-3">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-emerald-400 rounded-full shadow-[0_0_6px_2px_rgba(16,185,129,0.6)]" />
              <span className="text-[10px] text-emerald-300/90 tracking-wide">NFT Verified</span>
            </div>
            <div className="text-[10px] text-white/40">
              Issued: {new Date(experience.issuedAt).toLocaleDateString()}
            </div>
          </div>
          <div className="flex justify-between items-center text-[10px]">
            <span className="text-white/40">Token ID: {experience.tokenId}</span>
            {experience.tokenURI && (
              <a
                href={experience.tokenURI.startsWith('ipfs://')
                  ? `https://ipfs.io/ipfs/${experience.tokenURI.replace('ipfs://', '')}`
                  : experience.tokenURI}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-300 hover:text-cyan-200 flex items-center gap-1"
              >
                <ExternalLink className="w-3 h-3" />
                View on IPFS ↗
              </a>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default ExperienceCard
