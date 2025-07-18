import React from 'react'
import { useAccount } from 'wagmi'
import { Copy } from 'lucide-react'

function AddressHelper() {
  const { address } = useAccount()

  const copyAddress = () => {
    navigator.clipboard.writeText(address)
    alert('Address copied to clipboard!')
  }

  if (!address) return null

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="font-medium text-blue-900">Your Wallet Address:</h4>
          <code className="text-sm text-blue-700 break-all">{address}</code>
        </div>
        <button
          onClick={copyAddress}
          className="ml-4 p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          title="Copy address"
        >
          <Copy className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

export default AddressHelper
