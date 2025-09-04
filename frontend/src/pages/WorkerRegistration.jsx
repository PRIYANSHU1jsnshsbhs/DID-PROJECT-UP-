import React, { useState, useEffect } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { useNavigate } from "react-router-dom";
import { useWeb3 } from "../lib/Web3Context";
import { generateDID } from "../lib/did";
import { uploadToIPFS } from "../lib/ipfs";
import { toast } from "sonner";
import {
  UserRound,
  Calendar,
  MapPin,
  Phone,
  CreditCard,
  Camera,
  ArrowRight,
  ArrowLeft,
  Upload,
  CheckCircle2,
  Loader2
} from "lucide-react";

export default function WorkerRegistration() {
  const navigate = useNavigate();
  const {
    isConnected,
    address,
    connectWallet,
    createWorkerDID,
    isLoading: web3Loading,
    isRegistered,
    userType,
    loading
  } = useWeb3();

  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    dateOfBirth: '',
    address: '',
    phoneNumber: '',
    aadharNumber: '',
    profilePhoto: null
  });

  // Check if user is already registered and redirect
  useEffect(() => {
    if (!loading && isConnected && isRegistered) {
      if (userType === 1 || userType === 'individual') {
        toast.info('You are already registered as a worker!');
        navigate('/dashboard/worker');
      } else if (userType === 2 || userType === 'company') {
        toast.info('You are already registered as a company!');
        navigate('/dashboard/company');
      }
    }
  }, [loading, isConnected, isRegistered, userType, navigate]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateStep = (stepNumber) => {
    switch (stepNumber) {
      case 1:
        return formData.fullName && formData.dateOfBirth && formData.address;
      case 2:
        return formData.phoneNumber && formData.aadharNumber;
      case 3:
        return true; // Photo is optional
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (step < 3 && validateStep(step)) {
      setStep(step + 1);
    } else if (!validateStep(step)) {
      toast.error('Please fill in all required fields');
    }
  };

  const handlePrevious = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = async () => {
    if (!isConnected) {
      toast.error('Please connect your wallet first');
      return;
    }

    setIsLoading(true);
    try {
      // Upload profile photo to IPFS if provided
      let profilePhotoIPFS = '';
      if (formData.profilePhoto) {
        profilePhotoIPFS = await uploadToIPFS(formData.profilePhoto);
      }

      // Create metadata for DID
      const metadata = {
        name: formData.fullName,
        dateOfBirth: formData.dateOfBirth,
        address: formData.address,
        phoneNumber: formData.phoneNumber,
        aadharNumber: formData.aadharNumber,
        profilePhoto: profilePhotoIPFS,
        registrationDate: new Date().toISOString(),
        walletAddress: address
      };

      // Upload metadata to IPFS
      const metadataURI = await uploadToIPFS(metadata);

      // Create DID on blockchain
      const tx = await createWorkerDID(metadataURI);

      toast.success('Worker DID created successfully!');
      navigate('/dashboard/worker');
    } catch (error) {
      console.error('Registration error:', error);
      toast.error(error.message || 'Failed to create DID');
    } finally {
      setIsLoading(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <UserRound className="w-8 h-8 text-primary" />
              </div>
              <h2 className="text-2xl font-bold text-primary mb-2">Personal Information</h2>
              <p className="text-muted-foreground">Tell us about yourself</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="fullName" className="flex items-center gap-2 mb-1.5">
                  <UserRound className="w-4 h-4" />
                  Full Name *
                </Label>
                <Input
                  id="fullName"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={(e) => handleInputChange('fullName', e.target.value)}
                  className="rounded-full mt-2"
                  required
                />
              </div>

              <div>
                <Label htmlFor="dateOfBirth" className="flex items-center gap-2 mb-1.5">
                  <Calendar className="w-4 h-4" />
                  Date of Birth *
                </Label>
                <Input
                  id="dateOfBirth"
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                  className="rounded-full mt-2"
                  required
                />
              </div>

              <div>
                <Label htmlFor="address" className="flex items-center gap-2 mb-1.5">
                  <MapPin className="w-4 h-4" />
                  Address *
                </Label>
                <Input
                  id="address"
                  placeholder="Enter your address"
                  value={formData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  className="rounded-full mt-2"
                  required
                />
              </div>

              <div>
                <Label htmlFor="phoneNumber" className="flex items-center gap-2 mb-1.5">
                  <Phone className="w-4 h-4" />
                  Phone Number *
                </Label>
                <Input
                  id="phoneNumber"
                  type="tel"
                  placeholder="Enter your phone number"
                  value={formData.phoneNumber}
                  onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                  className="rounded-full pl-6 mt-2"
                  required
                />
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <CreditCard className="w-8 h-8 text-accent" />
              </div>
              <h2 className="text-2xl font-bold text-primary mb-2">Identity Verification</h2>
              <p className="text-muted-foreground">Secure your digital identity</p>
            </div>

            <div>
              <Label htmlFor="aadharNumber" className="flex items-center gap-2 mb-1.5">
                <CreditCard className="w-4 h-4" />
                Aadhar Card Number *
              </Label>
              <Input
                id="aadharNumber"
                type="text"
                placeholder="Enter your 12-digit Aadhar number"
                value={formData.aadharNumber}
                onChange={(e) => handleInputChange('aadharNumber', e.target.value)}
                className="rounded-full mt-2"
                required
              />
              <p className="text-sm text-muted-foreground mt-2">
                Your Aadhar number is encrypted and stored securely
              </p>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Camera className="w-8 h-8 text-success" />
              </div>
              <h2 className="text-2xl font-bold text-primary mb-2">Profile Photo</h2>
              <p className="text-muted-foreground">Add a professional photo (optional)</p>
            </div>

            <div className="text-center">
              <div className="w-32 h-32 bg-muted rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-dashed border-muted-foreground/50">
                {formData.profilePhoto ? (
                  <img
                    src={URL.createObjectURL(formData.profilePhoto)}
                    alt="Profile"
                    className="w-full h-full object-cover rounded-full"
                  />
                ) : (
                  <Upload className="w-8 h-8 text-muted-foreground" />
                )}
              </div>

              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleInputChange('profilePhoto', e.target.files[0])}
                className="hidden"
                id="profilePhoto"
              />
              <Label
                htmlFor="profilePhoto"
                className="cursor-pointer inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2 rounded-full hover:bg-primary/90 transition-colors"
              >
                <Camera className="w-4 h-4" />
                {formData.profilePhoto ? 'Change Photo' : 'Choose Photo'}
              </Label>

              {formData.profilePhoto && (
                <div className="mt-4">
                  <Button
                    variant="outline"
                    onClick={() => handleInputChange('profilePhoto', null)}
                    className="text-destructive hover:text-destructive rounded-full"
                  >
                    Remove Photo
                  </Button>
                </div>
              )}
            </div>

            {!isConnected && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-6">
                <div className="flex items-center">
                  <div className="w-5 h-5 text-yellow-600 mr-3">⚠️</div>
                  <div>
                    <h3 className="text-sm font-medium text-yellow-800">Wallet Connection Required</h3>
                    <p className="text-sm text-yellow-700 mt-1">
                      Connect your MetaMask wallet to create your decentralized identity.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0C1733] text-white relative overflow-hidden">
      <Header />
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_35%,#1d3c80_0%,#0C1733_60%,#0C1733_100%)]" />
        <div className="absolute inset-0 bg-[url('/hero.jpg')] bg-cover bg-center opacity-10 mix-blend-overlay" />
        <div className="absolute inset-0 bg-grid-faint" />
        <div className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-gradient-to-br from-indigo-500/15 via-cyan-400/10 to-transparent rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -right-40 w-[600px] h-[600px] bg-gradient-to-tr from-emerald-500/15 via-sky-400/10 to-transparent rounded-full blur-3xl animate-pulse [animation-delay:1.2s]" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0C1733]/30 via-[#0C1733]/70 to-[#0C1733]" />
      </div>
      <div className="container mx-auto px-6 py-20 flex-1 w-full">
        <div className="max-w-lg mx-auto">
          <div className="mb-10 text-center space-y-4">
            <h1 className="text-4xl font-bold tracking-tight leading-tight">
              <span className="bg-gradient-to-r from-white via-white to-white/60 bg-clip-text text-transparent">Worker Registration</span>
            </h1>
            <p className="text-white/60 text-sm max-w-md mx-auto">Create your verifiable on-chain identity in a few quick steps.</p>
          </div>
          <div className="relative rounded-2xl p-px bg-gradient-to-br from-white/10 via-white/5 to-transparent">
            <div className="absolute inset-0 rounded-2xl backdrop-blur-xl bg-white/5" />
            <div className="relative rounded-2xl p-8 space-y-6">
              {/* Progress Steps */}
              <div className="flex justify-between items-center mb-8">
                {[1, 2, 3].map((stepNumber) => (
                  <div key={stepNumber} className="flex items-center">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-medium transition-all border ${stepNumber <= step
                        ? 'bg-white text-[#0C1733] border-white shadow'
                        : 'bg-white/10 text-white/50 border-white/10'
                        }`}
                    >
                      {stepNumber < step ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        stepNumber
                      )}
                    </div>
                    {stepNumber < 3 && (
                      <div
                        className={`w-14 h-0.5 ml-2 transition-colors ${stepNumber < step ? 'bg-white' : 'bg-white/15'
                          }`}
                      />
                    )}
                  </div>
                ))}
              </div>
              {renderStep()}
              {/* Navigation Buttons */}
              <div className="flex justify-between mt-10">
                <Button
                  variant="outline"
                  onClick={handlePrevious}
                  disabled={step === 1}
                  className="rounded-full border-white/30 text-white hover:bg-white/10 hover:text-white"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Previous
                </Button>
                {step === 3 ? (
                  !isConnected ? (
                    <Button
                      onClick={connectWallet}
                      disabled={web3Loading}
                      className="rounded-full px-8 bg-gradient-to-r from-cyan-400 to-emerald-400 text-[#0C1733] font-semibold hover:opacity-90"
                    >
                      {web3Loading ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Connecting...
                        </>
                      ) : (
                        <>
                          Connect Wallet to Continue
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </>
                      )}
                    </Button>
                  ) : (
                    <Button
                      onClick={handleSubmit}
                      disabled={isLoading}
                      className="rounded-full px-8 bg-gradient-to-r from-cyan-400 to-emerald-400 text-[#0C1733] font-semibold hover:opacity-90"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Creating DID...
                        </>
                      ) : (
                        <>
                          Create My Identity
                          <CheckCircle2 className="w-4 h-4 ml-2" />
                        </>
                      )}
                    </Button>
                  )
                ) : (
                  <Button
                    onClick={handleNext}
                    disabled={!validateStep(step)}
                    className="rounded-full bg-white text-[#0C1733] font-semibold hover:bg-white/90"
                  >
                    Next
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
