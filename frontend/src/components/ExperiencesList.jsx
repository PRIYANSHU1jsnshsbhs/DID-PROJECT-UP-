import React, { useState, useEffect } from 'react'
import { getEmployeeCredentials, getCredentialMetadata } from '../utils/contractHelpers'
import { BrowserProvider, Contract } from 'ethers'
import { CREDENTIAL_NFT_ABI } from '../abi/CredentialNFT'
import ExperienceCard from './ExperienceCard'
import { Card, CardContent } from './ui/card'
import { Award, Loader2 } from 'lucide-react'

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

  if (loading) {
    return (
      <Card className="bg-white/95 backdrop-blur-sm shadow-lg">
        <CardContent className="p-8 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-purple-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading your work experiences...</p>
        </CardContent>
      </Card>
    )
  }

  if (experiences.length === 0) {
    return (
      <Card className="bg-white/95 backdrop-blur-sm shadow-lg">
        <CardContent className="p-8 text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-purple-100 rounded-full flex items-center justify-center">
            <Award className="w-8 h-8 text-purple-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">No Work Experiences Yet</h3>
          <p className="text-gray-600 mb-4">
            When companies issue you work experience NFTs, they will appear here.
          </p>
          <p className="text-sm text-gray-500">
            These NFTs serve as verified proof of your work history and skills.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">My Work Experiences</h2>
        <span className="bg-purple-500/20 text-purple-100 px-3 py-1 rounded-full text-sm">
          {experiences.length} Experience{experiences.length !== 1 ? 's' : ''}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {experiences.map((experience) => (
          <ExperienceCard
            key={experience.tokenId}
            experience={experience}
            isCompanyView={false}
          />
        ))}
      </div>
    </div>
  )
}

export default ExperiencesList
