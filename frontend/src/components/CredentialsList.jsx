import React, { useState, useEffect } from 'react'
import { getEmployeeCredentials, getCredentialMetadata } from '../utils/contractHelpers'
import { BrowserProvider, Contract } from 'ethers'
import { CREDENTIAL_NFT_ABI } from '../abi/CredentialNFT'
import { GraduationCap, Briefcase, Award, Calendar, ExternalLink, MapPin, Star } from 'lucide-react'

const CREDENTIAL_NFT_ADDRESS = import.meta.env.VITE_CREDENTIAL_NFT_ADDRESS

function CredentialsList({ userAddress }) {
  const [credentials, setCredentials] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadCredentials()
  }, [userAddress])

  const loadCredentials = async () => {
    try {
      console.log('Loading credentials for address:', userAddress)
      const credentialIds = await getEmployeeCredentials(userAddress)
      console.log('Received credential IDs:', credentialIds)

      if (!credentialIds || credentialIds.length === 0) {
        console.log('No credential IDs found for this address')
        setCredentials([])
        setLoading(false)
        return
      }

      const credentialsWithMetadata = await Promise.all(
        credentialIds.map(async (tokenId) => {
          try {
            console.log('Fetching metadata for token ID:', tokenId.toString())
            const metadata = await getCredentialMetadata(tokenId)
            console.log('Fetched metadata:', metadata)

            // Also get the token URI for IPFS link
            const provider = new BrowserProvider(window.ethereum)
            const contract = new Contract(CREDENTIAL_NFT_ADDRESS, CREDENTIAL_NFT_ABI, provider)
            const tokenURI = await contract.tokenURI(tokenId)

            return {
              tokenId: tokenId.toString(),
              tokenURI,
              metadata: metadata || {}
            }
          } catch (error) {
            console.error('Error loading credential metadata:', error)
            return {
              tokenId: tokenId.toString(),
              tokenURI: '',
              metadata: {}
            }
          }
        })
      )

      // Filter only college degree credentials
      console.log('All credentials with metadata:', credentialsWithMetadata)

      const collegeCredentials = credentialsWithMetadata.filter(credential => {
        console.log('Checking credential:', credential)
        console.log('Metadata:', credential.metadata)
        console.log('Experience type:', credential.metadata.experienceType)
        console.log('Credential type:', credential.metadata.credentialType)

        // Check if it's a college degree based on metadata fields
        const isCollegeDegree =
          credential.metadata.experienceType === 'college_degree' ||
          credential.metadata.credentialType === 'college_degree' ||
          // Educational fields
          credential.metadata.degreeName ||
          credential.metadata.institution ||
          credential.metadata.major ||
          credential.metadata.graduationYear ||
          credential.metadata.gpa ||
          credential.metadata.honors

        console.log('Is college degree:', isCollegeDegree)
        return isCollegeDegree
      })

      console.log('Filtered college credentials:', collegeCredentials)

      // If no college credentials found, show a message but don't hide all NFTs
      setCredentials(collegeCredentials)
    } catch (error) {
      console.error('Error loading credentials:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-8">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-600 mx-auto"></div>
      </div>
    )
  }

  return (
    <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">My Educational Credentials</h2>

      {credentials.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
            <GraduationCap className="w-8 h-8 text-blue-600" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Educational Credentials Yet</h3>
          <p className="text-gray-600">College degree NFTs issued by educational institutions will appear here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {credentials.map((credential) => (
            <div key={credential.tokenId} className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                  <GraduationCap className="w-6 h-6 text-white" />
                </div>
                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full font-medium">
                  Verified
                </span>
              </div>

              <div className="space-y-3">
                <div>
                  <h3 className="font-semibold text-gray-800 text-lg">
                    {credential.metadata.degreeName || 'College Degree'}
                  </h3>
                  {credential.metadata.major && (
                    <p className="text-sm text-blue-600 font-medium">
                      {credential.metadata.major}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <MapPin className="w-4 h-4" />
                  <span>{credential.metadata.institution || 'Unknown Institution'}</span>
                </div>

                {credential.metadata.graduationYear && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar className="w-4 h-4" />
                    <span>Graduated {credential.metadata.graduationYear}</span>
                  </div>
                )}

                {credential.metadata.gpa && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Star className="w-4 h-4" />
                    <span>GPA: {credential.metadata.gpa}</span>
                  </div>
                )}

                {credential.metadata.honors && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-md p-2">
                    <p className="text-xs text-yellow-800 font-medium">
                      🏆 {credential.metadata.honors}
                    </p>
                  </div>
                )}

                {credential.metadata.skills && credential.metadata.skills.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-gray-700">Skills:</p>
                    <div className="flex flex-wrap gap-1">
                      {credential.metadata.skills.slice(0, 3).map((skill, index) => (
                        <span key={index} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                          {skill}
                        </span>
                      ))}
                      {credential.metadata.skills.length > 3 && (
                        <span className="text-xs text-gray-500">
                          +{credential.metadata.skills.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-blue-200">
                <p className="text-xs text-gray-500 mb-2">
                  Token ID: {credential.tokenId}
                </p>

                {credential.tokenURI && (
                  <a
                    href={`https://ipfs.io/ipfs/${credential.tokenURI.replace('ipfs://', '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1"
                  >
                    <ExternalLink className="w-3 h-3" />
                    View Certificate on IPFS
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default CredentialsList
