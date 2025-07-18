import React from 'react'
import { Button } from './ui/button'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { AlertTriangle, Wifi } from 'lucide-react'
import { switchToSepoliaNetwork } from '../utils/contractHelpers'

function NetworkError({ onNetworkSwitch }) {
  const handleSwitchNetwork = async () => {
    try {
      await switchToSepoliaNetwork()
      if (onNetworkSwitch) {
        onNetworkSwitch()
      }
      // Refresh the page to reinitialize everything with the correct network
      window.location.reload()
    } catch (error) {
      console.error('Failed to switch network:', error)
      alert('Failed to switch network. Please manually switch to Sepolia testnet in MetaMask.')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-violet-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 p-3 bg-yellow-100 rounded-full w-fit">
            <AlertTriangle className="h-8 w-8 text-yellow-600" />
          </div>
          <CardTitle className="text-xl font-bold text-gray-900">
            Wrong Network Detected
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-gray-600">
            This application requires connection to the Sepolia testnet (Chain ID: 11155111).
          </p>

          <div className="bg-blue-50 p-4 rounded-lg text-left">
            <p className="text-sm text-blue-800 font-medium mb-2">
              Network Details:
            </p>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• <strong>Network Name:</strong> Sepolia Testnet</li>
              <li>• <strong>Chain ID:</strong> 11155111</li>
              <li>• <strong>RPC URL:</strong> https://ethereum-sepolia-rpc.publicnode.com</li>
            </ul>
          </div>

          <Button
            onClick={handleSwitchNetwork}
            className="w-full flex items-center justify-center space-x-2"
          >
            <Wifi className="h-4 w-4" />
            <span>Switch to Sepolia Network</span>
          </Button>

          <p className="text-xs text-gray-500">
            Make sure you have Sepolia ETH for gas fees
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

export default NetworkError
