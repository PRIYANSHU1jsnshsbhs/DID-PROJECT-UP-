import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { useWeb3 } from '../lib/Web3Context'
import {
  User,
  Building2,
  Phone,
  Mail,
  MapPin,
  Calendar,
  CreditCard,
  FileText,
  Image as ImageIcon
} from 'lucide-react'

function UserProfile() {
  const { userFormData, userType, loading, isRegistered } = useWeb3()

  console.log('UserProfile render:', { userFormData, userType, loading, isRegistered })

  if (loading) {
    return (
      <Card className="bg-white/95 backdrop-blur-sm shadow-lg">
        <CardContent className="p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading profile...</p>
        </CardContent>
      </Card>
    )
  }

  if (!isRegistered) {
    return (
      <Card className="bg-white/95 backdrop-blur-sm shadow-lg">
        <CardContent className="p-8 text-center">
          <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-800 mb-2">No Profile Found</h3>
          <p className="text-gray-600">You need to register first to view your profile.</p>
        </CardContent>
      </Card>
    )
  }

  if (!userFormData) {
    return (
      <Card className="bg-white/95 backdrop-blur-sm shadow-lg">
        <CardContent className="p-8 text-center">
          <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Profile Data Loading</h3>
          <p className="text-gray-600">Fetching your profile information from IPFS...</p>
        </CardContent>
      </Card>
    )
  }

  const isWorker = userType === 1 || userType === 'individual'
  const isCompany = userType === 2 || userType === 'company'

  const renderWorkerProfile = () => (
    <Card className="bg-white/95 backdrop-blur-sm shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-purple-600">
          <User className="w-5 h-5" />
          Personal Information
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Profile Photo */}
          {userFormData.profilePhoto && (
            <div className="md:col-span-2 flex justify-center">
              <div className="relative">
                <img
                  src={userFormData.profilePhoto.replace('ipfs://', 'https://gateway.pinata.cloud/ipfs/')}
                  alt="Profile"
                  className="w-24 h-24 rounded-full object-cover border-4 border-purple-200"
                  onError={(e) => {
                    e.target.style.display = 'none'
                    e.target.nextSibling.style.display = 'flex'
                  }}
                />
                <div className="w-24 h-24 rounded-full bg-purple-100 border-4 border-purple-200 hidden items-center justify-center">
                  <ImageIcon className="w-8 h-8 text-purple-400" />
                </div>
              </div>
            </div>
          )}

          {/* Name */}
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <User className="w-5 h-5 text-purple-600" />
            <div>
              <p className="text-sm text-gray-600">Full Name</p>
              <p className="font-semibold">{userFormData.name || userFormData.fullName || 'Not provided'}</p>
            </div>
          </div>

          {/* Date of Birth */}
          {userFormData.dateOfBirth && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Calendar className="w-5 h-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">Date of Birth</p>
                <p className="font-semibold">
                  {new Date(userFormData.dateOfBirth).toLocaleDateString()}
                </p>
              </div>
            </div>
          )}

          {/* Address */}
          {userFormData.address && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <MapPin className="w-5 h-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">Address</p>
                <p className="font-semibold">{userFormData.address}</p>
              </div>
            </div>
          )}

          {/* Phone Number */}
          {userFormData.phoneNumber && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Phone className="w-5 h-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">Phone Number</p>
                <p className="font-semibold">{userFormData.phoneNumber}</p>
              </div>
            </div>
          )}

          {/* Aadhar Number */}
          {userFormData.aadharNumber && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <CreditCard className="w-5 h-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">Aadhar Number</p>
                <p className="font-semibold">
                  {`****-****-${userFormData.aadharNumber.slice(-4)}`}
                </p>
              </div>
            </div>
          )}

          {/* Registration Date */}
          {userFormData.registrationDate && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Calendar className="w-5 h-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">Registration Date</p>
                <p className="font-semibold">
                  {new Date(userFormData.registrationDate).toLocaleDateString()}
                </p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )

  const renderCompanyProfile = () => (
    <Card className="bg-white/95 backdrop-blur-sm shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-purple-600">
          <Building2 className="w-5 h-5" />
          Company Information
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Company Name */}
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <Building2 className="w-5 h-5 text-purple-600" />
            <div>
              <p className="text-sm text-gray-600">Company Name</p>
              <p className="font-semibold">{userFormData.companyName || 'Not provided'}</p>
            </div>
          </div>

          {/* Registration Number */}
          {userFormData.registrationNumber && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <FileText className="w-5 h-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">Registration Number</p>
                <p className="font-semibold">{userFormData.registrationNumber}</p>
              </div>
            </div>
          )}

          {/* Industry */}
          {userFormData.industry && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Building2 className="w-5 h-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">Industry</p>
                <p className="font-semibold">{userFormData.industry}</p>
              </div>
            </div>
          )}

          {/* Address */}
          {userFormData.address && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <MapPin className="w-5 h-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">Address</p>
                <p className="font-semibold">{userFormData.address}</p>
              </div>
            </div>
          )}

          {/* Contact Person */}
          {userFormData.contactPersonName && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <User className="w-5 h-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">Contact Person</p>
                <p className="font-semibold">{userFormData.contactPersonName}</p>
              </div>
            </div>
          )}

          {/* Phone Number */}
          {userFormData.phoneNumber && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Phone className="w-5 h-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">Phone Number</p>
                <p className="font-semibold">{userFormData.phoneNumber}</p>
              </div>
            </div>
          )}

          {/* Email */}
          {userFormData.email && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Mail className="w-5 h-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">Email</p>
                <p className="font-semibold">{userFormData.email}</p>
              </div>
            </div>
          )}

          {/* Registration Date */}
          {userFormData.registrationDate && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Calendar className="w-5 h-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">Registration Date</p>
                <p className="font-semibold">
                  {new Date(userFormData.registrationDate).toLocaleDateString()}
                </p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )

  return (
    <div className="mb-8">
      {isWorker && renderWorkerProfile()}
      {isCompany && renderCompanyProfile()}
    </div>
  )
}

export default UserProfile
