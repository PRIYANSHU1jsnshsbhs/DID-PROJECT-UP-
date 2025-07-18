import { useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useWeb3 } from '../lib/Web3Context'

export function AutoRouter({ children }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { isConnected, isRegistered, userType, isFounder, loading } = useWeb3()

  useEffect(() => {
    // Don't redirect while loading or if not connected
    if (loading || !isConnected) return

    // Get current path
    const currentPath = location.pathname

    // Skip redirects if already on a dashboard page
    if (currentPath.includes('/dashboard/')) return

    // Auto-route based on user type and registration status
    if (isFounder) {
      navigate('/dashboard/founder')
    } else if (isRegistered && userType) {
      // Registered users go to their respective dashboards
      if (userType === 1 || userType === 'individual') {
        navigate('/dashboard/worker')
      } else if (userType === 2 || userType === 'company') {
        navigate('/dashboard/company')
      }
    }
    // If not registered, allow them to stay on registration pages or home
  }, [isConnected, isRegistered, userType, isFounder, loading, navigate, location.pathname])

  return children
}
