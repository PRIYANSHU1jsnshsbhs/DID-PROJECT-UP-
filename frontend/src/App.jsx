
import { Toaster } from "./components/ui/toaster";
import { Toaster as Sonner } from "./components/ui/sonner";
import { TooltipProvider } from "./components/ui/tooltip";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Web3Provider, useWeb3 } from "./lib/Web3Context";
import { AutoRouter } from "./components/AutoRouter";
import NetworkError from "./components/NetworkError";
import Home from "./pages/Home";
import Features from "./pages/Features";
import About from "./pages/About";
import Contact from "./pages/Contact";
import WorkerRegistration from "./pages/WorkerRegistration";
import CompanyRegistration from "./pages/CompanyRegistration";
import IndividualDashboard from "./components/IndividualDashboard";
import CompanyDashboard from "./components/CompanyDashboard";
import FounderDashboard from "./components/FounderDashboard";
import NotFound from "./pages/NotFound";

function AppContent() {
  const { wrongNetwork, isConnected } = useWeb3()

  // Show network error if connected but on wrong network
  if (isConnected && wrongNetwork) {
    return <NetworkError />
  }

  return (
    <BrowserRouter>
      <AutoRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/features" element={<Features />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/register/worker" element={<WorkerRegistration />} />
          <Route path="/register/company" element={<CompanyRegistration />} />
          <Route path="/dashboard/worker" element={<IndividualDashboard />} />
          <Route path="/dashboard/company" element={<CompanyDashboard />} />
          <Route path="/dashboard/founder" element={<FounderDashboard />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AutoRouter>
    </BrowserRouter>
  )
}

const App = () => (
  <Web3Provider>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AppContent />
    </TooltipProvider>
  </Web3Provider>
);

export default App;
