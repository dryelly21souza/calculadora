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
  DollarSign
} from 'lucide-react';
import { MotoConfig, MotoInstallment, FuelLog } from '../types/moto';

interface MotoDashboardTabProps {
  config: MotoConfig;
  installments: MotoInstallment[];
  fuelLogs: FuelLog[];
  stats: any;
  formatCurrency: (v: number) => string;
  onNavigateToTab: (tab: 'financing' | 'fuel') => void;
}

export const MotoDashboardTab: React.FC<MotoDashboardTabProps> = ({
  config,
  installments,
  fuelLogs,
  stats,
  formatCurrency,
  onNavigateToTab,
}) => {
  const nextPending = installments.find(i => i.status === 'pending');
  const recentFuelLog = fuelLogs.length > 0 ? fuelLogs[fuelLogs.length - 1] : null;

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
              Acompanhamento inteligente de amortizações, descontos bancários de juros e controle detalhado de consumo de combustível.
            </p>
          </div>

          <div className="bg-slate-800/80 backdrop-blur-md border border-slate-700/80 rounded-2xl p-4 min-w-[240px]">
            <span className="text-xs text-slate-400 font-medium">Economia total de juros</span>
            <div className="text-2xl font-extrabold text-emerald-400 flex items-center gap-1.5 mt-0.5">
              <Sparkles className="w-5 h-5 text-emerald-400" />
              {formatCurrency(stats.totalDiscounts)}
            </div>
            <span className="text-[11px] text-slate-400 block mt-1">
              Poupança direta no seu bolso com amortizações
            </span>
          </div>
        </div>

        {/* Background glow decoration */}
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Main Highlights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Box 1: Status do Financiamento */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">Financiamento (48x)</h3>
                  <p className="text-xs text-slate-400">Progresso de quitação</p>
                </div>
              </div>

              <button
                onClick={() => onNavigateToTab('financing')}
                className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors"
              >
                Ver parcelas <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Progress Bar */}
            <div className="mt-5 space-y-2">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-slate-400">{stats.paidCount} de {installments.length} quitadas</span>
                <span className="text-emerald-400 font-bold">{stats.percentPaid}%</span>
              </div>
              <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-700"
                  style={{ width: `${stats.percentPaid}%` }}
                />
              </div>
            </div>

            {/* Sub Stats */}
            <div className="grid grid-cols-2 gap-3 mt-6 pt-5 border-t border-slate-800/80">
              <div>
                <span className="text-xs text-slate-400">Total Pago até agora</span>
                <div className="text-lg font-bold text-white mt-0.5">
                  {formatCurrency(stats.totalRealPaid)}
                </div>
              </div>
              <div>
                <span className="text-xs text-slate-400">Próxima Parcela</span>
                <div className="text-sm font-semibold text-sky-400 mt-0.5">
                  {nextPending ? `#${nextPending.number} (${nextPending.due_date})` : 'Tudo quitado! 🎉'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Box 2: Consumo & Gasolina */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-amber-500/10 text-amber-400 rounded-xl">
                  <Fuel className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">Consumo & Autonomia</h3>
                  <p className="text-xs text-slate-400">Eficiência e custos por km</p>
                </div>
              </div>

              <button
                onClick={() => onNavigateToTab('fuel')}
                className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors"
              >
                Abastecimentos <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-4">
              <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-800">
                <span className="text-xs text-slate-400 flex items-center gap-1.5">
                  <Gauge className="w-3.5 h-3.5 text-emerald-400" />
                  Média de Consumo
                </span>
                <div className="text-2xl font-black text-emerald-400 mt-1">
                  {stats.averageKmPerLiter > 0 ? `${stats.averageKmPerLiter} km/L` : '--'}
                </div>
              </div>

              <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-800">
                <span className="text-xs text-slate-400 flex items-center gap-1.5">
                  <DollarSign className="w-3.5 h-3.5 text-sky-400" />
                  Custo por KM
                </span>
                <div className="text-2xl font-black text-sky-400 mt-1">
                  {stats.averageCostPerKm > 0 ? `R$ ${stats.averageCostPerKm.toFixed(2)}` : '--'}
                </div>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
              <span>Total abastecido: <strong className="text-slate-200">{formatCurrency(stats.totalFuelSpent)}</strong></span>
              <span>{stats.totalLiters.toFixed(1)} L</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          onClick={() => onNavigateToTab('financing')}
          className="p-5 rounded-2xl bg-gradient-to-r from-emerald-950/30 to-slate-900 border border-emerald-500/20 hover:border-emerald-500/50 text-left transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">
              Fazer Nova Amortização no Banco
            </span>
            <ArrowRight className="w-4 h-4 text-emerald-400 transform group-hover:translate-x-1 transition-transform" />
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Abata as parcelas finais ou antecipe pagamentos para cortar juros.
          </p>
        </button>

        <button
          onClick={() => onNavigateToTab('fuel')}
          className="p-5 rounded-2xl bg-gradient-to-r from-amber-950/30 to-slate-900 border border-amber-500/20 hover:border-amber-500/50 text-left transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-white group-hover:text-amber-400 transition-colors">
              Registrar Abastecimento de Gasolina
            </span>
            <ArrowRight className="w-4 h-4 text-amber-400 transform group-hover:translate-x-1 transition-transform" />
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Digite o KM atual e litros para acompanhar a autonomia exata da moto.
          </p>
        </button>
      </div>
    </div>
  );
};
