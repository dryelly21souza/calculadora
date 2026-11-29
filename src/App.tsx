import React, { useState } from 'react';
import { 
  Bike, 
  LayoutDashboard, 
  DollarSign, 
  Fuel, 
  Wrench,
  RefreshCw,
  CloudCheck,
  Cloud,
  Check
} from 'lucide-react';
import { useMotoData } from './hooks/useMotoData';
import { MotoDashboardTab } from './components/MotoDashboardTab';
import { MotoFinancingTab } from './components/MotoFinancingTab';
import { MotoFuelTab } from './components/MotoFuelTab';
import { MotoMaintenanceTab } from './components/MotoMaintenanceTab';

type TabType = 'dashboard' | 'financing' | 'fuel' | 'maintenance';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');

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
    maintenanceLogs,
    addMaintenanceLog,
    deleteMaintenanceLog,
    stats,
    syncStatus,
    forceSync,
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
      <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between">
          {/* Logo / Brand */}
          <div 
            onClick={() => setActiveTab('dashboard')} 
            className="flex items-center gap-2.5 cursor-pointer select-none"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Bike className="w-5 h-5 sm:w-6 sm:h-6 text-slate-950 font-bold" />
            </div>
            <div>
              <span className="font-extrabold text-base sm:text-lg tracking-tight text-white flex items-center gap-1">
                Moto<span className="text-emerald-400">Control</span>
              </span>
              <span className="text-[10px] text-slate-400 block -mt-1 sm:mt-0">
                {config.vehicle_name}
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-800/60 p-1.5 rounded-2xl border border-slate-700/60">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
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
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'financing'
                  ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <DollarSign className="w-4 h-4" />
              Financiamento (48x)
              {stats.totalDiscounts > 0 && (
                <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-400/20 text-emerald-300 font-bold">
                  Economizou!
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('fuel')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'fuel'
                  ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <Fuel className="w-4 h-4" />
              Gasolina & KM
            </button>

            <button
              onClick={() => setActiveTab('maintenance')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'maintenance'
                  ? 'bg-rose-500 text-white shadow-md shadow-rose-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <Wrench className="w-4 h-4" />
              Manutenções
              {stats.maintenanceCount > 0 && (
                <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-rose-400/20 text-rose-300 font-bold">
                  {stats.maintenanceCount}
                </span>
              )}
            </button>
          </nav>

          {/* Cloud Sync Status Indicator */}
          <button
            onClick={forceSync}
            title="Sincronização em tempo real entre celular e computador. Clique para forçar atualização."
            className={`flex items-center gap-2 text-[11px] sm:text-xs px-2.5 sm:px-3 py-1 rounded-xl border transition-all ${
              syncStatus === 'synced'
                ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300'
                : syncStatus === 'syncing'
                ? 'bg-sky-950/40 border-sky-500/30 text-sky-300'
                : 'bg-amber-950/40 border-amber-500/30 text-amber-300'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${
              syncStatus === 'synced'
                ? 'bg-emerald-400'
                : syncStatus === 'syncing'
                ? 'bg-sky-400 animate-ping'
                : 'bg-amber-400'
            }`} />
            <span className="font-medium">
              {syncStatus === 'synced'
                ? 'Nuvem Conectada'
                : syncStatus === 'syncing'
                ? 'Sincronizando...'
                : 'Salvo Local'}
            </span>
            <RefreshCw className={`w-3 h-3 text-slate-400 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 pb-24 md:pb-8">
        {activeTab === 'dashboard' && (
          <MotoDashboardTab
            config={config}
            installments={installments}
            fuelLogs={fuelLogs}
            maintenanceLogs={maintenanceLogs}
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

        {activeTab === 'maintenance' && (
          <MotoMaintenanceTab
            maintenanceLogs={maintenanceLogs}
            addMaintenanceLog={addMaintenanceLog}
            deleteMaintenanceLog={deleteMaintenanceLog}
            stats={stats}
            formatCurrency={formatCurrency}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-lg border-t border-slate-800 px-2 py-2 flex items-center justify-around shadow-2xl">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center justify-center flex-1 py-1 rounded-xl transition-all ${
            activeTab === 'dashboard'
              ? 'text-emerald-400 font-bold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <LayoutDashboard className={`w-5 h-5 ${activeTab === 'dashboard' ? 'scale-110' : ''}`} />
          <span className="text-[10px] mt-0.5">Painel</span>
        </button>

        <button
          onClick={() => setActiveTab('financing')}
          className={`flex flex-col items-center justify-center flex-1 py-1 rounded-xl transition-all relative ${
            activeTab === 'financing'
              ? 'text-emerald-400 font-bold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <DollarSign className={`w-5 h-5 ${activeTab === 'financing' ? 'scale-110' : ''}`} />
          <span className="text-[10px] mt-0.5">48x Parcelas</span>
          {stats.totalDiscounts > 0 && (
            <span className="absolute top-0 right-3 w-2 h-2 rounded-full bg-emerald-400" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('fuel')}
          className={`flex flex-col items-center justify-center flex-1 py-1 rounded-xl transition-all ${
            activeTab === 'fuel'
              ? 'text-amber-400 font-bold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Fuel className={`w-5 h-5 ${activeTab === 'fuel' ? 'scale-110' : ''}`} />
          <span className="text-[10px] mt-0.5">Gasolina</span>
        </button>

        <button
          onClick={() => setActiveTab('maintenance')}
          className={`flex flex-col items-center justify-center flex-1 py-1 rounded-xl transition-all relative ${
            activeTab === 'maintenance'
              ? 'text-rose-400 font-bold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Wrench className={`w-5 h-5 ${activeTab === 'maintenance' ? 'scale-110' : ''}`} />
          <span className="text-[10px] mt-0.5">Oficina</span>
          {stats.maintenanceCount > 0 && (
            <span className="absolute top-0.5 right-4 w-1.5 h-1.5 rounded-full bg-rose-400" />
          )}
        </button>
      </nav>

      {/* Desktop Footer */}
      <footer className="hidden md:block border-t border-slate-900 bg-slate-950 py-6 text-center text-xs text-slate-500">
        MotoControl • Financiamento 48x, Amortizações, Gasolina & Manutenção • Sincronização em Nuvem Supabase
      </footer>
    </div>
  );
}
