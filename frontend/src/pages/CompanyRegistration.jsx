import React, { useState, useEffect } from "react";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { useNavigate } from "react-router-dom";
import { useWeb3 } from "../lib/Web3Context";
import { uploadToIPFS } from "../lib/ipfs";
import { requestCompanyVerification } from "../utils/contractHelpers";
import { toast } from "sonner";
import { Building2, FileText, MapPin, Phone, Mail, User, ArrowRight, Loader2 } from "lucide-react";

export default function CompanyRegistration() {
  const navigate = useNavigate();
  const {
    isConnected,
    address,
    connectWallet,
    createCompanyDID,
    isLoading: web3Loading,
    isRegistered,
    userType,
    loading
  } = useWeb3();

  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    companyName: "",
    registrationNumber: "",
    industry: "",
    address: "",
    contactPersonName: "",
    phoneNumber: "",
    email: ""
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
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isConnected) {
      toast.error('Please connect your wallet first');
      return;
    }

    setIsLoading(true);
    try {
      // Create metadata for company
      const metadata = {
        companyName: formData.companyName,
        registrationNumber: formData.registrationNumber,
        industry: formData.industry,
        address: formData.address,
        contactPersonName: formData.contactPersonName,
        phoneNumber: formData.phoneNumber,
        email: formData.email,
        registrationDate: new Date().toISOString(),
        walletAddress: address
      };

      // Upload metadata to IPFS
      const metadataURI = await uploadToIPFS(metadata);

      // Register company on blockchain
      const tx = await createCompanyDID(metadataURI);

      // Request verification from CompanyRegistry
      await requestCompanyVerification(
        formData.companyName,
        `${formData.industry} company located at ${formData.address}`,
        metadataURI
      );

      toast.success('Company registered successfully! Verification request sent to founder.');
      navigate('/dashboard/company');
    } catch (error) {
      console.error('Registration error:', error);
      toast.error(error.message || 'Failed to register company');
    } finally {
      setIsLoading(false);
    }
  };

  const industries = [
    "Construction",
    "Manufacturing",
    "Logistics & Transportation",
    "Food & Hospitality",
    "Retail",
    "IT Services",
    "Healthcare",
    "Education",
    "Agriculture",
    "Other"
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#0C1733] text-white relative overflow-hidden">
      <Header />
      {/* Background layers */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_35%,#1d3c80_0%,#0C1733_60%,#0C1733_100%)]" />
        <div className="absolute inset-0 bg-[url('/hero.jpg')] bg-cover bg-center opacity-10 mix-blend-overlay" />
        <div className="absolute inset-0 bg-grid-faint" />
        <div className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-gradient-to-br from-indigo-500/15 via-cyan-400/10 to-transparent rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -right-40 w-[600px] h-[600px] bg-gradient-to-tr from-emerald-500/15 via-sky-400/10 to-transparent rounded-full blur-3xl animate-pulse [animation-delay:1.2s]" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0C1733]/30 via-[#0C1733]/70 to-[#0C1733]" />
      </div>

      <div className="container mx-auto px-6 py-20 flex-1 w-full">
        <div className="max-w-3xl mx-auto">
          <div className="mb-10 text-center space-y-4">
            <h1 className="text-4xl font-bold tracking-tight leading-tight">
              <span className="bg-gradient-to-r from-white via-white to-white/60 bg-clip-text text-transparent">Register Your Company</span>
            </h1>
            <p className="text-white/60 text-sm max-w-xl mx-auto">Join the network and start issuing verifiable on-chain credentials.</p>
          </div>
          <div className="relative rounded-2xl p-px bg-gradient-to-br from-white/15 via-white/10 to-transparent">
            <div className="absolute inset-0 rounded-2xl backdrop-blur-xl bg-[#0C1733]/60 ring-1 ring-white/10" />
            <div className="relative rounded-2xl p-8 form-surface">
              <div className="flex items-center space-x-2 mb-8">
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                  <Building2 className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-semibold tracking-wide text-white/80 uppercase">Company Information</h2>
              </div>

               <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="companyName" className="flex items-center space-x-2">
                      <Building2 className="w-4 h-4" />
                      <span>Company Name</span>
                    </Label>
                    <Input
                      id="companyName"
                      placeholder="Enter company name"
                      value={formData.companyName}
                      onChange={(e) => handleInputChange('companyName', e.target.value)}
                      required
                      className="bg-white/10 border-white/20 focus:bg-white/15 focus:border-white/40 text-white placeholder:text-white/40"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="registrationNumber" className="flex items-center space-x-2">
                      <FileText className="w-4 h-4" />
                      <span>Registration Number</span>
                    </Label>
                    <Input
                      id="registrationNumber"
                      placeholder="Company registration no."
                      value={formData.registrationNumber}
                      onChange={(e) => handleInputChange('registrationNumber', e.target.value)}
                      required
                      className="bg-white/10 border-white/20 focus:bg-white/15 focus:border-white/40 text-white placeholder:text-white/40"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="industry" className="flex items-center space-x-2 font-medium text-white/90">
                    <Building2 className="w-4 h-4" />
                    <span>Industry</span>
                  </Label>
                  <Select onValueChange={(value) => handleInputChange('industry', value)}>
                    <SelectTrigger className="bg-white text-[#0C1733] border-white/40 focus:ring-0 focus:ring-offset-0 placeholder:text-[#0C1733]/60">
                      <SelectValue placeholder="Select your industry" />
                    </SelectTrigger>
                    <SelectContent className="bg-white text-[#0C1733] border-white/40 shadow-xl">
                      {industries.map((industry) => (
                        <SelectItem key={industry} value={industry} className="cursor-pointer focus:bg-[#0C1733] focus:text-white">
                          {industry}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address" className="flex items-center space-x-2">
                    <MapPin className="w-4 h-4" />
                    <span>Company Address</span>
                  </Label>
                  <Input
                    id="address"
                    placeholder="Complete business address"
                    value={formData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    required
                    className="bg-white/10 border-white/20 focus:bg-white/15 focus:border-white/40 text-white placeholder:text-white/40"
                  />
                </div>

                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
                    <User className="w-5 h-5" />
                    <span>Contact Person Details</span>
                  </h3>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="contactPersonName" className="flex items-center space-x-2">
                        <User className="w-4 h-4" />
                        <span>Contact Person Name</span>
                      </Label>
                      <Input
                        id="contactPersonName"
                        placeholder="Full name of contact person"
                        value={formData.contactPersonName}
                        onChange={(e) => handleInputChange('contactPersonName', e.target.value)}
                        required
                        className="bg-white/10 border-white/20 focus:bg-white/15 focus:border-white/40 text-white placeholder:text-white/40"
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="phoneNumber" className="flex items-center space-x-2">
                          <Phone className="w-4 h-4" />
                          <span>Phone Number</span>
                        </Label>
                        <Input
                          id="phoneNumber"
                          type="tel"
                          placeholder="+91 XXXXX XXXXX"
                          value={formData.phoneNumber}
                          onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                          required
                          className="bg-white/10 border-white/20 focus:bg-white/15 focus:border-white/40 text-white placeholder:text-white/40"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="email" className="flex items-center space-x-2">
                          <Mail className="w-4 h-4" />
                          <span>Email Address</span>
                        </Label>
                        <Input
                          id="email"
                          type="email"
                          placeholder="company@example.com"
                          value={formData.email}
                          onChange={(e) => handleInputChange('email', e.target.value)}
                          required
                          className="bg-white/10 border-white/20 focus:bg-white/15 focus:border-white/40 text-white placeholder:text-white/40"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-muted/30 p-4 rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    <strong>Note:</strong> By registering, you agree to verify worker credentials honestly
                    and maintain the integrity of the platform. False verifications may result in account suspension.
                  </p>
                </div>

                {!isConnected ? (
                  <Button
                    type="button"
                    onClick={connectWallet}
                    disabled={web3Loading}
                    className="w-full rounded-full px-8 bg-gradient-to-r from-cyan-400 to-emerald-400 text-[#0C1733] font-semibold hover:opacity-90"
                  >
                    {web3Loading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Connecting...
                      </>
                    ) : (
                      'Connect Wallet'
                    )}
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full rounded-full px-8 bg-gradient-to-r from-cyan-400 to-emerald-400 text-[#0C1733] font-semibold hover:opacity-90"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Registering...
                      </>
                    ) : (
                      <>
                        Register Company
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </>
                    )}
                  </Button>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}