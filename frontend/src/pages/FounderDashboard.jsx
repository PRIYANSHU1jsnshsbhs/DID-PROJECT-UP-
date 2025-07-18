import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import FounderDashboard from "../components/FounderDashboard";

export default function FounderDashboardPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <FounderDashboard />
      <Footer />
    </div>
  );
}
