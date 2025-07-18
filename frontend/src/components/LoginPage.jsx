import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  useAccount,
  useConnect,
  useDisconnect,
  useWriteContract,
} from 'wagmi'
import { uploadJSONToPinata } from '../lib/ipfs'
import { DECENTRALIZED_ID_NFT_ABI } from '../abi/DecentralizedIDNFT'
import { getDidFromAccount } from '../utils/getDidFromAccount'
import { uploadImageToPinata } from '../utils/uploadImageToPinata'

const CONTRACT_ADDRESS = import.meta.env.VITE_DID_CONTRACT_ADDRESS

function LoginPage({ onRegister }) {
  const navigate = useNavigate()
  const { address, isConnected } = useAccount()
  const { connectAsync, connectors } = useConnect()
  const { disconnect } = useDisconnect()
  const { writeContractAsync, isPending } = useWriteContract()

  const [registrationType, setRegistrationType] = useState('individual')
  const [isRegistered, setIsRegistered] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    dob: '',
    residence: '',
    age: '',
    aadhar: '',
    // Company fields
    companyName: '',
    description: '',
    website: '',
    industry: '',
  })
  const [status, setStatus] = useState('')
  const [txHash, setTxHash] = useState(null)
  const [imageFile, setImageFile] = useState(null)
  const [ipfsUri, setIpfsUri] = useState(null)

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleImageChange = (e) => {
    setImageFile(e.target.files[0])
  }

  const handleConnect = async () => {
    try {
      setStatus('Connecting to MetaMask...')
      const injectedConnector = connectors.find(c => c.id === 'injected' || c.name === 'MetaMask')
      if (!injectedConnector) {
        setStatus('MetaMask not found. Please install MetaMask extension.')
        return
      }
      const result = await connectAsync({ connector: injectedConnector })
      setStatus('Connected successfully!')
      console.log('Connected:', result)
    } catch (err) {
      console.error('Connection failed:', err)
      setStatus('Error connecting to MetaMask: ' + (err?.shortMessage || err?.message || 'Connection failed'))
    }
  }

  const handleRegister = async () => {
    try {
      setStatus('Generating DID...')
      const did = await getDidFromAccount(window.ethereum, address)

      let imageUri = ''
      if (imageFile) {
        setStatus('Uploading image...')
        imageUri = await uploadImageToPinata(imageFile)
      }

      setStatus('Uploading metadata...')
      const metadata = {
        ...formData,
        did,
        image: imageUri,
        registrationType,
        timestamp: Date.now()
      }
      const ipfsUri = await uploadJSONToPinata(metadata)
      setIpfsUri(ipfsUri)

      setStatus('Registering on blockchain...')
      const userType = registrationType === 'individual' ? 1 : 2
      const hash = await writeContractAsync({
        address: CONTRACT_ADDRESS,
        abi: DECENTRALIZED_ID_NFT_ABI,
        functionName: 'register',
        args: [ipfsUri, did, userType],
      })
      setTxHash(hash)

      // If company, also register with CompanyRegistry for verification
      if (registrationType === 'company') {
        setStatus('Requesting company verification...')
        try {
          // Import CompanyRegistry functions
          const { requestCompanyVerification } = await import('../utils/contractHelpers')
          await requestCompanyVerification(
            formData.companyName,
            formData.description,
            ipfsUri
          )
          setStatus('Registration and verification request successful!')
        } catch (error) {
          console.error('Company verification request failed:', error)
          setStatus('Registration successful, but verification request failed. Please try again later.')
        }
      } else {
        setStatus('Registration successful!')
      }

      setIsRegistered(true)
      if (onRegister) {
        onRegister()
      }
    } catch (err) {
      console.error(err)
      setStatus('Error: ' + (err.shortMessage || err.message))
    }
  }

  const handleGoToDashboard = () => {
    if (registrationType === 'individual') {
      navigate('/dashboard/worker')
    } else {
      navigate('/dashboard/company')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-violet-900 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/20"></div>

      <div className="relative z-10 bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl max-w-lg w-full p-8 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            NayiPehchaan
          </h1>
          <p className="text-gray-600 text-sm">Decentralized Identity on Blockchain</p>
        </div>

        {!isConnected ? (
          <div className="space-y-4">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 mx-auto bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-800">Connect Your Wallet</h2>
              <p className="text-gray-600 text-sm">Connect MetaMask to create your digital identity</p>
            </div>

            <button
              onClick={handleConnect}
              className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              Connect MetaMask
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex justify-between items-center p-4 bg-green-50 rounded-xl border border-green-200">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm font-medium text-green-800">
                  {address.slice(0, 6)}...{address.slice(-4)}
                </span>
              </div>
              <button
                onClick={() => disconnect()}
                className="text-sm text-red-600 hover:text-red-800 font-medium"
              >
                Disconnect
              </button>
            </div>

            {/* Registration Type Selection */}
            <div className="space-y-4">
              <div className="text-center">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Choose Registration Type</h3>
                <div className="flex space-x-4">
                  <button
                    onClick={() => setRegistrationType('individual')}
                    className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all ${registrationType === 'individual'
                      ? 'bg-blue-500 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                  >
                    Individual
                  </button>
                  <button
                    onClick={() => setRegistrationType('company')}
                    className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all ${registrationType === 'company'
                      ? 'bg-purple-500 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                  >
                    Company
                  </button>
                </div>
              </div>

              {/* Form Fields */}
              <div className="grid grid-cols-1 gap-4">
                {registrationType === 'individual' ? (
                  <>
                    <input
                      type="text"
                      name="name"
                      placeholder="Full Name"
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                    <input
                      type="email"
                      name="email"
                      placeholder="Email Address"
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                    <input
                      type="date"
                      name="dob"
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                    <input
                      type="text"
                      name="residence"
                      placeholder="Residential Address"
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <input
                        type="number"
                        name="age"
                        placeholder="Age"
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      />
                      <input
                        type="text"
                        name="aadhar"
                        placeholder="Aadhar No"
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <input
                      type="text"
                      name="companyName"
                      placeholder="Company Name"
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    />
                    <input
                      type="email"
                      name="email"
                      placeholder="Company Email"
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    />
                    <input
                      type="url"
                      name="website"
                      placeholder="Website URL"
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    />
                    <input
                      type="text"
                      name="industry"
                      placeholder="Industry"
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    />
                    <textarea
                      name="description"
                      placeholder="Company Description"
                      onChange={handleChange}
                      rows="3"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none"
                    />
                  </>
                )}

                {/* Image Upload */}
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-blue-400 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                    id="imageUpload"
                  />
                  <label htmlFor="imageUpload" className="cursor-pointer">
                    <div className="space-y-2">
                      <svg className="w-8 h-8 text-gray-400 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      <p className="text-sm text-gray-600">
                        {imageFile ? imageFile.name : 'Click to upload logo/photo'}
                      </p>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            <button
              onClick={handleRegister}
              disabled={isPending}
              className={`w-full py-3 ${registrationType === 'individual'
                ? 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700'
                : 'bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700'
                } text-white rounded-xl transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none`}
            >
              {isPending ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Registering...</span>
                </div>
              ) : (
                `Register as ${registrationType === 'individual' ? 'Individual' : 'Company'}`
              )}
            </button>

            {isRegistered && (
              <button
                onClick={handleGoToDashboard}
                className="w-full py-3 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-xl transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center justify-center space-x-2"
              >
                <span>Go to {registrationType === 'individual' ? 'Worker' : 'Company'} Dashboard</span>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </button>
            )}
          </div>
        )}

        {status && (
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
            <p className="text-center text-sm text-blue-800 font-medium">{status}</p>
          </div>
        )}

        {ipfsUri && (
          <div className="p-4 bg-purple-50 border border-purple-200 rounded-xl space-y-2">
            <p className="text-sm font-medium text-purple-800">Metadata Stored</p>
            <a
              href={`https://ipfs.io/ipfs/${ipfsUri.replace('ipfs://', '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-purple-600 hover:text-purple-800 break-all"
            >
              View on IPFS →
            </a>
          </div>
        )}

        {txHash && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-xl space-y-2">
            <p className="text-sm font-medium text-green-800">Transaction Complete</p>
            <a
              href={`https://sepolia.etherscan.io/tx/${txHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-green-600 hover:text-green-800 break-all"
            >
              View on Etherscan →
            </a>
          </div>
        )}
      </div>
    </div>
  )
}

export default LoginPage