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
      <div className="rounded-2xl p-16 bg-white/5 backdrop-blur-xl border border-white/10 flex items-center justify-center animate-fadeIn">
        <div className="w-20 h-20 border-4 border-white/20 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 p-8 animate-fadeIn">
      <h2 className="text-xl font-semibold tracking-wide text-white/90 mb-6">My Educational Credentials</h2>
      {credentials.length === 0 ? (
        <div className="text-center py-20 opacity-80">
          <div className="w-20 h-20 mx-auto mb-6 bg-white/10 rounded-full flex items-center justify-center">
            <GraduationCap className="w-10 h-10 text-white/40" />
          </div>
          <h3 className="text-sm font-medium text-white/80 mb-2">No Educational Credentials Yet</h3>
          <p className="text-xs text-white/50">College degree NFTs will appear here once issued.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {credentials.map((credential) => (
            <div key={credential.tokenId} className="group relative rounded-xl p-6 bg-white/5 border border-white/10 backdrop-blur hover:bg-white/8 transition">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-indigo-400 to-cyan-400 rounded-lg flex items-center justify-center shadow-inner">
                  <GraduationCap className="w-6 h-6 text-[#0B1430]" />
                </div>
                <span className="text-[10px] bg-emerald-400/20 text-emerald-200 px-2 py-1 rounded-full font-medium border border-emerald-300/20">VERIFIED</span>
              </div>
              <div className="space-y-3">
                <div>
                  <h3 className="font-semibold text-sm text-white/90 leading-snug">
                    {credential.metadata.degreeName || 'College Degree'}
                  </h3>
                  {credential.metadata.major && (
                    <p className="text-[11px] text-cyan-300 font-medium mt-0.5">
                      {credential.metadata.major}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2 text-[11px] text-white/60">
                  <MapPin className="w-4 h-4" />
                  <span>{credential.metadata.institution || 'Unknown Institution'}</span>
                </div>
                {credential.metadata.graduationYear && (
                  <div className="flex items-center gap-2 text-[11px] text-white/60">
                    <Calendar className="w-4 h-4" />
                    <span>Graduated {credential.metadata.graduationYear}</span>
                  </div>
                )}
                {credential.metadata.gpa && (
                  <div className="flex items-center gap-2 text-[11px] text-white/60">
                    <Star className="w-4 h-4" />
                    <span>GPA: {credential.metadata.gpa}</span>
                  </div>
                )}
                {credential.metadata.honors && (
                  <div className="rounded-md p-2 bg-amber-400/10 border border-amber-300/20">
                    <p className="text-[11px] text-amber-200 font-medium">🏆 {credential.metadata.honors}</p>
                  </div>
                )}
                {credential.metadata.skills && credential.metadata.skills.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-[10px] font-medium text-white/50">Skills</p>
                    <div className="flex flex-wrap gap-1">
                      {credential.metadata.skills.slice(0, 3).map((skill, index) => (
                        <span key={index} className="text-[10px] bg-white/10 text-white/80 px-2 py-1 rounded-full">
                          {skill}
                        </span>
                      ))}
                      {credential.metadata.skills.length > 3 && (
                        <span className="text-[10px] text-white/40">
                          +{credential.metadata.skills.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
              <div className="mt-4 pt-4 border-t border-white/10">
                <p className="text-[10px] text-white/40 mb-2">Token ID: {credential.tokenId}</p>
                {credential.tokenURI && (
                  <a
                    href={`https://ipfs.io/ipfs/${credential.tokenURI.replace('ipfs://', '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] text-cyan-300 hover:text-cyan-200 flex items-center gap-1"
                  >
                    <ExternalLink className="w-3 h-3" />
                    View Certificate ↗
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
