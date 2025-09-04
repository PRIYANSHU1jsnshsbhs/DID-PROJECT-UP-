
import { Button } from "../components/ui/button";
import { useNavigate } from "react-router-dom";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { useWeb3 } from "../lib/Web3Context";
import { ShieldCheck, FileCheck, TrendingUp } from "lucide-react";

export default function Home() {
  const navigate = useNavigate();
  const { isConnected, isRegistered, userType } = useWeb3();

  const goToDashboard = () => {
    if (!isConnected || !isRegistered) return;
    if (userType === 1 || userType === 'individual') navigate('/dashboard/worker');
    else if (userType === 2 || userType === 'company') navigate('/dashboard/company');
    else navigate('/dashboard/founder');
  };

  return (
  <div className="min-h-screen flex flex-col bg-[#0C1733] text-white font-[system-ui]">
      <Header />
      <main className="flex-1">
        <section className="relative overflow-hidden">
          <div className="absolute inset-0">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,#1d3c80_0%,#0C1733_60%,#0C1733_100%)]" />
            <div className="absolute inset-0 bg-[url('/hero.jpg')] bg-cover bg-center opacity-10 mix-blend-overlay" />
            <div className="absolute inset-0 bg-grid-strong [mask-image:radial-gradient(circle_at_center,black,transparent_70%)]" />
            <div className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-gradient-to-br from-indigo-500/20 via-cyan-400/10 to-transparent rounded-full blur-3xl animate-pulse" />
            <div className="absolute -bottom-40 -right-40 w-[600px] h-[600px] bg-gradient-to-tr from-emerald-500/20 via-sky-400/10 to-transparent rounded-full blur-3xl animate-pulse [animation-delay:1.2s]" />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0C1733]/40 via-[#0C1733]/70 to-[#0C1733]" />
          </div>
          <div className="relative container mx-auto px-6 pt-32 pb-28 text-center max-w-5xl">
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-8 leading-tight">
              <span className="bg-gradient-to-r from-white via-white to-white/60 bg-clip-text text-transparent drop-shadow-sm">Work that</span>{' '}
              <span className="relative inline-block">
                <span className="relative z-10 bg-gradient-to-r from-cyan-300 via-emerald-300 to-sky-400 bg-clip-text text-transparent">speaks for you</span>
                <span className="absolute -inset-1 blur-lg bg-gradient-to-r from-cyan-400/40 via-emerald-300/40 to-sky-400/40 rounded-full" aria-hidden />
              </span>
            </h1>
            <p className="text-base md:text-lg text-white/70 leading-relaxed mb-12 max-w-2xl mx-auto">
              Verifiable, portable & tamper‑proof proof of work and credentials — owned entirely by you.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              {(!isConnected || !isRegistered) && (
                <>
                  <Button onClick={() => navigate('/register/worker')} className="group relative rounded-full px-14 py-7 font-semibold text-[#0C1733] overflow-hidden min-w-[350px] justify-center transition-all duration-300 hover:scale-[1.03] active:scale-[0.98]">
                    <span className="absolute inset-0 bg-gradient-to-r from-white via-slate-100 to-white transition-transform duration-500 group-hover:scale-110" />
                    <span className="relative tracking-wide text-lg">Worker</span>
                    <span className="absolute inset-0 rounded-full ring-1 ring-black/10 group-hover:ring-white/40 transition" />
                    <span className="pointer-events-none absolute -inset-2 rounded-full opacity-0 group-hover:opacity-60 blur-2xl bg-gradient-to-r from-cyan-300/40 via-emerald-300/30 to-sky-400/40 transition" />
                  </Button>
                  <Button onClick={() => navigate('/register/company')} variant="outline" className="group relative rounded-full px-14 py-7 border-white/30 text-white/90 hover:text-white hover:border-white/50 hover:bg-white/10 backdrop-blur min-w-[350px] justify-center transition-all duration-300 hover:scale-[1.03] active:scale-[0.98]">
                    <span className="absolute -inset-px rounded-full bg-gradient-to-br from-white/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition" />
                    <span className="relative tracking-wide text-lg">Company</span>
                    <span className="pointer-events-none absolute -inset-2 rounded-full opacity-0 group-hover:opacity-50 blur-2xl bg-gradient-to-r from-cyan-300/30 via-emerald-300/20 to-sky-400/30 transition" />
                  </Button>
                </>
              )}
              {(isConnected && isRegistered) && (
                <Button onClick={goToDashboard} className="group relative rounded-full px-14 py-7 font-semibold text-[#0C1733] overflow-hidden min-w-[360px] justify-center transition-all duration-300 hover:scale-[1.03] active:scale-[0.98]">
                  <span className="absolute inset-0 bg-gradient-to-r from-white via-slate-100 to-white transition-transform duration-500 group-hover:scale-110" />
                  <span className="relative tracking-wide text-lg">Dashboard</span>
                  <span className="absolute inset-0 rounded-full ring-1 ring-black/10 group-hover:ring-white/40 transition" />
                  <span className="pointer-events-none absolute -inset-2 rounded-full opacity-0 group-hover:opacity-60 blur-2xl bg-gradient-to-r from-cyan-300/40 via-emerald-300/30 to-sky-400/40 transition" />
                </Button>
              )}
            </div>
            <div className="mt-14 flex flex-wrap items-center justify-center gap-6 opacity-70 text-xs tracking-wider">
              <span className="uppercase text-white/50">Powered By</span>
              <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10">Ethereum</span>
              <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10">IPFS</span>
              <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10">Wagmi</span>
              <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10">OpenZeppelin</span>
            </div>
          </div>
        </section>
        <section className="relative bg-[#0F2147] py-24 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,#1b3a77_0%,#0F2147_60%,#0F2147_100%)] opacity-70" />
          <div className="absolute inset-0 bg-grid-faint [mask-image:radial-gradient(circle_at_center,black,transparent_75%)]" />
          <div className="relative container mx-auto px-6">
            <div className="grid md:grid-cols-3 gap-7 max-w-5xl mx-auto">
              {[
                { icon: ShieldCheck, label: 'Verified Identity', accent: 'from-emerald-400/0 to-emerald-400/20' },
                { icon: FileCheck, label: 'Immutable Proof', accent: 'from-cyan-400/0 to-cyan-400/20' },
                { icon: TrendingUp, label: 'Credible Growth', accent: 'from-indigo-400/0 to-indigo-400/20' }
              ].map((f, i) => {
                const Icon = f.icon;
                return (
                  <div key={f.label} className="group relative h-44 rounded-2xl p-px">
                    <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br from-white/10 via-white/5 to-white/0 opacity-0 group-hover:opacity-100 transition`} />
                    <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${f.accent} opacity-0 group-hover:opacity-100 transition`} />
                    <div className="relative h-full rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 flex flex-col items-center justify-center gap-4 overflow-hidden">
                      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.12),transparent_70%)]" />
                      <div className="w-14 h-14 rounded-xl bg-white/10 flex items-center justify-center shadow-inner group-hover:scale-105 transition transform">
                        <Icon className="w-7 h-7 text-white drop-shadow group-hover:animate-float" />
                      </div>
                      <span className="text-xs font-medium uppercase tracking-[0.15em] text-white/60 group-hover:text-white/80 transition">{f.label}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
