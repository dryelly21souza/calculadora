import React from 'react';
import { 
  Bike, 
  Sparkles, 
  TrendingDown, 
  Fuel, 
  Gauge, 
  Calendar, 
  CheckCircle2, 
  ArrowRight,
  ShieldCheck,
  DollarSign,
  Wrench
} from 'lucide-react';
import { MotoConfig, MotoInstallment, FuelLog, MaintenanceLog } from '../types/moto';

interface MotoDashboardTabProps {
  config: MotoConfig;
  installments: MotoInstallment[];
  fuelLogs: FuelLog[];
  maintenanceLogs: MaintenanceLog[];
  stats: any;
  formatCurrency: (v: number) => string;
  onNavigateToTab: (tab: 'financing' | 'fuel' | 'maintenance') => void;
}

export const MotoDashboardTab: React.FC<MotoDashboardTabProps> = ({
  config,
  installments,
  fuelLogs,
  maintenanceLogs,
  stats,
  formatCurrency,
  onNavigateToTab,
}) => {
  const nextPending = installments.find(i => i.status === 'pending');
  const recentMaintenance = maintenanceLogs.length > 0 ? maintenanceLogs[0] : null;

  return (
    <div className="space-y-6">
      {/* Hero Welcome Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/40 border border-slate-800 p-6 md:p-8 shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
              <Bike className="w-3.5 h-3.5" />
              Painel de Controle da Moto
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">
              {config.vehicle_name}
            </h1>
            <p className="text-slate-400 text-sm max-w-xl">
              Financiamento 48x com amortizações, consumo de combustível por km rodado e histórico de manutenções & peças.
            </p>
          </div>

          <div className="bg-slate-800/80 backdrop-blur-md border border-slate-700/80 rounded-2xl p-4 min-w-[240px]">
            <span className="text-xs text-slate-400 font-medium">Economia total de juros</span>
            <div className="text-2xl font-extrabold text-emerald-400 flex items-center gap-1.5 mt-0.5">
              <Sparkles className="w-5 h-5 text-emerald-400" />
              {formatCurrency(stats.totalDiscounts)}
            </div>
            <span className="text-[11px] text-slate-400 block mt-1">
              Poupança direta com amortizações
            </span>
          </div>
        </div>

        {/* Background glow decoration */}
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* 3 Pillar Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Box 1: Financiamento */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-white text-sm">Financiamento (48x)</h3>
              </div>
              <button
                onClick={() => onNavigateToTab('financing')}
                className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
              >
                Ver <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-1.5 mt-3">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-slate-400">{stats.paidCount} de {installments.length} pagas</span>
                <span className="text-emerald-400 font-bold">{stats.percentPaid}%</span>
              </div>
              <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-700"
                  style={{ width: `${stats.percentPaid}%` }}
                />
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800 flex justify-between text-xs">
              <span className="text-slate-400">Total Pago:</span>
              <span className="font-bold text-white">{formatCurrency(stats.totalRealPaid)}</span>
            </div>
          </div>
        </div>

        {/* Box 2: Consumo & Gasolina */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-amber-500/10 text-amber-400 rounded-lg">
                  <Fuel className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-white text-sm">Consumo & Autonomia</h3>
              </div>
              <button
                onClick={() => onNavigateToTab('fuel')}
                className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1"
              >
                Ver <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-3">
              <div className="bg-slate-800/40 p-2.5 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 block">Média de Consumo</span>
                <span className="text-lg font-black text-emerald-400">
                  {stats.averageKmPerLiter > 0 ? `${stats.averageKmPerLiter} km/L` : '--'}
                </span>
              </div>
              <div className="bg-slate-800/40 p-2.5 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 block">Custo por KM</span>
                <span className="text-lg font-black text-sky-400">
                  {stats.averageCostPerKm > 0 ? `R$ ${stats.averageCostPerKm.toFixed(2)}` : '--'}
                </span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800 flex justify-between text-xs">
              <span className="text-slate-400">Gasto Combustível:</span>
              <span className="font-bold text-amber-400">{formatCurrency(stats.totalFuelSpent)}</span>
            </div>
          </div>
        </div>

        {/* Box 3: Manutenções & Peças */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-rose-500/10 text-rose-400 rounded-lg">
                  <Wrench className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-white text-sm">Manutenções & Peças</h3>
              </div>
              <button
                onClick={() => onNavigateToTab('maintenance')}
                className="text-xs font-semibold text-rose-400 hover:text-rose-300 flex items-center gap-1"
              >
                Ver <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="mt-3">
              <span className="text-xs text-slate-400">Total em Oficinas & Peças</span>
              <div className="text-2xl font-black text-rose-400 mt-0.5">
                {formatCurrency(stats.totalMaintenanceSpent)}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {stats.maintenanceCount} serviço(s) registrado(s)
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800 flex justify-between text-xs">
              <span className="text-slate-400">Último serviço:</span>
              <span className="font-medium text-slate-300">
                {recentMaintenance ? recentMaintenance.title.substring(0, 20) + (recentMaintenance.title.length > 20 ? '...' : '') : 'Nenhum'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Total Real Cost Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase text-slate-400 tracking-wider">
            Custo Real Geral Investido na Moto até Hoje
          </span>
          <div className="text-3xl font-extrabold text-white mt-1">
            {formatCurrency(stats.totalMotorcycleCost)}
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Soma real de: Parcelas Pagas ({formatCurrency(stats.totalRealPaid)}) + Gasolina ({formatCurrency(stats.totalFuelSpent)}) + Manutenções ({formatCurrency(stats.totalMaintenanceSpent)})
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => onNavigateToTab('financing')}
            className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
          >
            Amortizar
          </button>
          <button
            onClick={() => onNavigateToTab('fuel')}
            className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 transition-colors"
          >
            + Gasolina
          </button>
          <button
            onClick={() => onNavigateToTab('maintenance')}
            className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-800 hover:bg-slate-700 text-rose-300 border border-slate-700 transition-colors"
          >
            + Manutenção
          </button>
        </div>
      </div>
    </div>
  );
};
