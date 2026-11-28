import React, { useState } from 'react';
import { 
  Bike, 
  LayoutDashboard, 
  DollarSign, 
  Fuel, 
  Sparkles,
  Menu,
  X
} from 'lucide-react';
import { useMotoData } from './hooks/useMotoData';
import { MotoDashboardTab } from './components/MotoDashboardTab';
import { MotoFinancingTab } from './components/MotoFinancingTab';
import { MotoFuelTab } from './components/MotoFuelTab';

type TabType = 'dashboard' | 'financing' | 'fuel';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const {
    config,
    updateConfig,
    regenerateInstallments,
    installments,
    updateInstallment,
    registerAmortization,
    fuelLogs,
    addFuelLog,
    deleteFuelLog,
    stats,
  } = useMotoData();

  const formatCurrency = (val: number) => {
    return val.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo / Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Bike className="w-6 h-6 text-slate-950 font-bold" />
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight text-white flex items-center gap-1.5">
                Moto<span className="text-emerald-400">Control</span>
              </span>
              <span className="hidden sm:inline-block text-[11px] text-slate-400 block -mt-1">
                Financiamento & Autonomia
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-800/60 p-1.5 rounded-2xl border border-slate-700/60">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </button>

            <button
              onClick={() => setActiveTab('financing')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'financing'
                  ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <DollarSign className="w-4 h-4" />
              Financiamento & Amortizações (48x)
              {stats.totalDiscounts > 0 && (
                <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-400/20 text-emerald-300">
                  Economizou!
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('fuel')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'fuel'
                  ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <Fuel className="w-4 h-4" />
              Gasolina & KM
            </button>
          </nav>

          {/* Header Right / Mobile Toggle */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-300 bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Offline Ready</span>
            </div>

            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-slate-900 border-b border-slate-800 px-4 py-3 space-y-2">
            <button
              onClick={() => {
                setActiveTab('dashboard');
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold ${
                activeTab === 'dashboard'
                  ? 'bg-emerald-500 text-white'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </button>

            <button
              onClick={() => {
                setActiveTab('financing');
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold ${
                activeTab === 'financing'
                  ? 'bg-emerald-500 text-white'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <DollarSign className="w-4 h-4" />
              Financiamento & Amortizações (48x)
            </button>

            <button
              onClick={() => {
                setActiveTab('fuel');
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold ${
                activeTab === 'fuel'
                  ? 'bg-amber-500 text-white'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Fuel className="w-4 h-4" />
              Gasolina & KM
            </button>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && (
          <MotoDashboardTab
            config={config}
            installments={installments}
            fuelLogs={fuelLogs}
            stats={stats}
            formatCurrency={formatCurrency}
            onNavigateToTab={(tab) => setActiveTab(tab)}
          />
        )}

        {activeTab === 'financing' && (
          <MotoFinancingTab
            config={config}
            updateConfig={updateConfig}
            regenerateInstallments={regenerateInstallments}
            installments={installments}
            updateInstallment={updateInstallment}
            registerAmortization={registerAmortization}
            stats={stats}
            formatCurrency={formatCurrency}
          />
        )}

        {activeTab === 'fuel' && (
          <MotoFuelTab
            fuelLogs={fuelLogs}
            addFuelLog={addFuelLog}
            deleteFuelLog={deleteFuelLog}
            stats={stats}
            formatCurrency={formatCurrency}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 text-center text-xs text-slate-500">
        MotoControl • Gestão Financeira da Moto, Amortizações e Autonomia • 100% Offline & Sincronizável
      </footer>
    </div>
  );
}
