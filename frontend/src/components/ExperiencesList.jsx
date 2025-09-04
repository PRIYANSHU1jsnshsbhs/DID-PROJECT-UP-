import React, { useState, useEffect } from 'react'
import { getEmployeeCredentials, getCredentialMetadata } from '../utils/contractHelpers'
import { BrowserProvider, Contract } from 'ethers'
import { CREDENTIAL_NFT_ABI } from '../abi/CredentialNFT'
import ExperienceCard from './ExperienceCard'
import { Award } from 'lucide-react'

const CREDENTIAL_NFT_ADDRESS = import.meta.env.VITE_CREDENTIAL_NFT_ADDRESS

function ExperiencesList({ userAddress }) {
  const [experiences, setExperiences] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (userAddress) {
      loadExperiences()
    }
  }, [userAddress])

  const loadExperiences = async () => {
    try {
      setLoading(true)

      console.log('Loading experiences for address:', userAddress)
      // Get all credential NFTs for this user
      const credentialTokenIds = await getEmployeeCredentials(userAddress)
      console.log('Received credential token IDs:', credentialTokenIds)

      if (!credentialTokenIds || credentialTokenIds.length === 0) {
        console.log('No credential tokens found for this address')
        setExperiences([])
        setLoading(false)
        return
      }

      // Fetch metadata for each NFT
      const experiencesData = await Promise.all(
        credentialTokenIds.map(async (tokenId) => {
          const metadata = await getCredentialMetadata(tokenId)

          // Also get the token URI for IPFS link
          try {
            const provider = new BrowserProvider(window.ethereum)
            const contract = new Contract(CREDENTIAL_NFT_ADDRESS, CREDENTIAL_NFT_ABI, provider)
            const tokenURI = await contract.tokenURI(tokenId)

            return {
              tokenId: tokenId.toString(),
              tokenURI,
              ...metadata
            }
          } catch (error) {
            console.error('Error getting token URI:', error)
            return {
              tokenId: tokenId.toString(),
              tokenURI: '',
              ...metadata
            }
          }
        })
      )

      // Filter work experience NFTs (excluding college degrees)
      console.log('All experiences data:', experiencesData)

      const workExperiences = experiencesData.filter(exp => {
        console.log('Checking experience:', exp)
        console.log('Experience type:', exp.experienceType)
        console.log('Credential type:', exp.credentialType)
        console.log('Position:', exp.position)
        console.log('Department:', exp.department)

        // Check if it's work experience based on metadata fields
        const isWorkExperience = exp && (
          // Explicit work experience types
          exp.experienceType === 'work_experience' ||
          exp.credentialType === 'work_experience' ||
          // Work-related fields
          exp.position ||
          exp.department ||
          exp.startDate ||
          exp.endDate ||
          exp.skills ||
          exp.performance ||
          exp.companyVerified !== undefined || // This field suggests it's work experience
          exp.description
        ) &&
          // Explicitly exclude college degrees
          exp.experienceType !== 'college_degree' &&
          exp.credentialType !== 'college_degree' &&
          !exp.degreeName &&
          !exp.institution &&
          !exp.major &&
          !exp.graduationYear &&
          !exp.gpa &&
          !exp.honors

        console.log('Is work experience:', isWorkExperience)
        return isWorkExperience
      })

      console.log('Filtered work experiences:', workExperiences)
      setExperiences(workExperiences)
    } catch (error) {
      console.error('Error loading experiences:', error)
      setExperiences([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 p-8 animate-fadeIn">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold tracking-wide text-white/90">My Work Experiences</h2>
        <span className="text-[11px] bg-indigo-400/20 text-indigo-200 px-3 py-1 rounded-full font-medium border border-indigo-300/20">
          {loading ? '...' : `${experiences.length} Experience${experiences.length !== 1 ? 's' : ''}`}
        </span>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-24">
          <div className="w-20 h-20 border-4 border-white/20 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {!loading && experiences.length === 0 && (
        <div className="text-center py-20 opacity-80">
          <div className="w-20 h-20 mx-auto mb-6 bg-white/10 rounded-full flex items-center justify-center">
            <Award className="w-10 h-10 text-white/40" />
          </div>
          <h3 className="text-sm font-medium text-white/80 mb-2">No Work Experiences Yet</h3>
          <p className="text-xs text-white/50 mb-1">Issued work experience NFTs will appear here.</p>
          <p className="text-[11px] text-white/40">They prove your role, duration & performance.</p>
        </div>
      )}

      {!loading && experiences.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {experiences.map((experience) => (
            <ExperienceCard
              key={experience.tokenId}
              experience={experience}
              isCompanyView={false}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default ExperiencesList
