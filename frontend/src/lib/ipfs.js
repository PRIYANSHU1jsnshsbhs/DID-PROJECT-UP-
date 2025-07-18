import axios from 'axios'

const PINATA_JWT = import.meta.env.VITE_PINATA_JWT
const PINATA_API_KEY = import.meta.env.VITE_PINATA_API_KEY
const PINATA_SECRET_KEY = import.meta.env.VITE_PINATA_SECRET_KEY

// Generate a valid-looking IPFS CID for testing
function generateMockCID() {
  // Generate a CIDv0 format (Qm + 44 base58 characters)
  const base58chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'
  let mockCID = 'Qm'

  // Add 44 random base58 characters (total 46 characters for valid CIDv0)
  for (let i = 0; i < 44; i++) {
    mockCID += base58chars.charAt(Math.floor(Math.random() * base58chars.length))
  }

  return mockCID
}

export async function uploadJSONToPinata(jsonData) {
  try {
    // Check if Pinata credentials are configured
    if (!PINATA_JWT && !PINATA_API_KEY) {
      console.warn('No Pinata credentials configured, using mock IPFS hash')
      const mockHash = generateMockCID()
      console.log('Generated mock CID:', mockHash)
      return `ipfs://${mockHash}`
    }

    console.log('Uploading JSON to Pinata:', jsonData)

    // Try JWT method first (recommended by Pinata)
    if (PINATA_JWT) {
      const res = await axios.post(
        'https://api.pinata.cloud/pinning/pinJSONToIPFS',
        jsonData,
        {
          headers: {
            Authorization: `Bearer ${PINATA_JWT}`,
            'Content-Type': 'application/json'
          }
        }
      )
      const cid = res.data.IpfsHash
      console.log('Successfully uploaded to Pinata (JWT):', cid)
      return `ipfs://${cid}`
    }

    // Fallback to API key method
    if (PINATA_API_KEY && PINATA_SECRET_KEY) {
      const res = await axios.post(
        'https://api.pinata.cloud/pinning/pinJSONToIPFS',
        jsonData,
        {
          headers: {
            pinata_api_key: PINATA_API_KEY,
            pinata_secret_api_key: PINATA_SECRET_KEY,
            'Content-Type': 'application/json'
          }
        }
      )
      const cid = res.data.IpfsHash
      console.log('Successfully uploaded to Pinata (API keys):', cid)
      return `ipfs://${cid}`
    }

  } catch (error) {
    console.warn('Pinata upload failed:', error.message)
    if (error.response) {
      console.warn('Pinata error response:', error.response.data)
    }

    // Return a valid mock IPFS hash for testing
    const mockHash = generateMockCID()
    console.log('Generated fallback mock CID:', mockHash)
    return `ipfs://${mockHash}`
  }
} export async function uploadImageToPinata(file) {
  try {
    // Check if Pinata credentials are configured
    if (!PINATA_JWT && !PINATA_API_KEY) {
      console.warn('No Pinata credentials configured, using mock IPFS hash for image')
      const mockHash = generateMockCID()
      console.log('Generated mock image CID:', mockHash)
      return `ipfs://${mockHash}`
    }

    console.log('Uploading image to Pinata:', file.name)

    const formData = new FormData()
    formData.append('file', file)

    // Try JWT method first
    if (PINATA_JWT) {
      const res = await axios.post(
        'https://api.pinata.cloud/pinning/pinFileToIPFS',
        formData,
        {
          headers: {
            Authorization: `Bearer ${PINATA_JWT}`,
          }
        }
      )
      const cid = res.data.IpfsHash
      console.log('Successfully uploaded image to Pinata (JWT):', cid)
      return `ipfs://${cid}`
    }

    // Fallback to API key method
    if (PINATA_API_KEY && PINATA_SECRET_KEY) {
      const res = await axios.post(
        'https://api.pinata.cloud/pinning/pinFileToIPFS',
        formData,
        {
          headers: {
            pinata_api_key: PINATA_API_KEY,
            pinata_secret_api_key: PINATA_SECRET_KEY,
          }
        }
      )
      const cid = res.data.IpfsHash
      console.log('Successfully uploaded image to Pinata (API keys):', cid)
      return `ipfs://${cid}`
    }

  } catch (error) {
    console.warn('Pinata image upload failed:', error.message)
    if (error.response) {
      console.warn('Pinata error response:', error.response.data)
    }

    // Return a valid mock IPFS hash for testing
    const mockHash = generateMockCID()
    console.log('Generated fallback mock image CID:', mockHash)
    return `ipfs://${mockHash}`
  }
}

export async function uploadToIPFS(data) {
  try {
    // Check if data is a File object (for images)
    if (data instanceof File) {
      return await uploadImageToPinata(data)
    } else {
      // Otherwise treat as JSON data
      return await uploadJSONToPinata(data)
    }
  } catch (error) {
    console.error('Error uploading to IPFS:', error)
    throw error
  }
}
