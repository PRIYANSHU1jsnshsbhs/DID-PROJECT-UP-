import React from 'react'
import { useWeb3 } from '../lib/Web3Context'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Badge } from './ui/badge'
import { CheckCircle, UserCircle, Building, Crown, Wallet } from 'lucide-react'

export function RegistrationDemo() {
  const {
    address,
    isConnected,
    isRegistered,
    userType,
    isFounder,
    loading,
    ipfsMetadata
  } = useWeb3()

  const getUserTypeDisplay = () => {
    if (isFounder) return { icon: Crown, label: 'Platform Founder', color: 'bg-yellow-500' }
    if (userType === 1) return { icon: UserCircle, label: 'Worker/Individual', color: 'bg-blue-500' }
    if (userType === 2) return { icon: Building, label: 'Company', color: 'bg-green-500' }
    return { icon: Wallet, label: 'Not Registered', color: 'bg-gray-500' }
  }

  const { icon: Icon, label, color } = getUserTypeDisplay()

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Icon className="w-5 h-5" />
          <span>Registration Status</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Wallet Connected:</span>
          <Badge variant={isConnected ? "default" : "secondary"}>
            {isConnected ? "Connected" : "Disconnected"}
          </Badge>
        </div>

        {isConnected && (
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Address:</span>
            <Badge variant="outline" className="text-xs">
              {address?.slice(0, 6)}...{address?.slice(-4)}
            </Badge>
          </div>
        )}

        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Registration:</span>
          <Badge variant={isRegistered ? "default" : "secondary"}>
            {loading ? "Checking..." : isRegistered ? "Registered" : "Not Registered"}
          </Badge>
        </div>

        {isRegistered && (
          <>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">User Type:</span>
              <Badge className={`${color} text-white`}>
                {label}
              </Badge>
            </div>

            {ipfsMetadata && (
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">IPFS Data:</span>
                <Badge variant="outline" className="text-xs">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Available
                </Badge>
              </div>
            )}
          </>
        )}

        <div className="text-xs text-muted-foreground mt-4 p-3 bg-muted rounded">
          <p className="font-medium mb-2">Auto-Routing Logic:</p>
          <ul className="space-y-1">
            <li>• Connect wallet → Check registration status</li>
            <li>• If registered → Auto-route to appropriate dashboard</li>
            <li>• If not registered → Stay on registration pages</li>
            <li>• Founder address automatically detected</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}
