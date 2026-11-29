import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Clock, 
  TrendingDown, 
  Sparkles, 
  Edit3, 
  X, 
  DollarSign,
  ArrowDownCircle,
  Settings,
  Calendar
} from 'lucide-react';
import { MotoConfig, MotoInstallment } from '../types/moto';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { CurrencyInput } from './CurrencyInput';

interface MotoFinancingTabProps {
  config: MotoConfig;
  updateConfig: (cfg: Partial<MotoConfig>) => void;
  regenerateInstallments: (cfg: MotoConfig) => void;
  installments: MotoInstallment[];
  updateInstallment: (num: number, updates: Partial<MotoInstallment>) => void;
  registerAmortization: (
    targets: number[], 
    amount: number, 
    date: string, 
    type: 'anticipated' | 'amortized', 
    notes?: string
  ) => void;
  stats: any;
  formatCurrency: (v: number) => string;
}

export const MotoFinancingTab: React.FC<MotoFinancingTabProps> = ({
  config,
  updateConfig,
  regenerateInstallments,
  installments,
  updateInstallment,
  registerAmortization,
  stats,
  formatCurrency,
}) => {
  const [filter, setFilter] = useState<'all' | 'pending' | 'paid'>('all');
  const [isAmortizeModalOpen, setIsAmortizeModalOpen] = useState(false);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [editingInstallment, setEditingInstallment] = useState<MotoInstallment | null>(null);

  // Amortize Form state
  const [amortizeType, setAmortizeType] = useState<'amortized' | 'anticipated'>('amortized');
  const [selectedNumbers, setSelectedNumbers] = useState<number[]>([]);
  const [amortizePaidAmount, setAmortizePaidAmount] = useState<number>(0);
  const [amortizeDate, setAmortizeDate] = useState<string>(new Date().toISOString().substring(0, 10));
  const [amortizeNotes, setAmortizeNotes] = useState<string>('');

  // Config Form State
  const [tempConfig, setTempConfig] = useState<MotoConfig>(config);

  const handleSelectLastPending = () => {
    const pendings = installments.filter(i => i.status === 'pending');
    if (pendings.length > 0) {
      const last = pendings[pendings.length - 1];
      setSelectedNumbers([last.number]);
      setAmortizePaidAmount(0); // Starts at R$ 0,00 so user can type freely!
    }
  };

  const handleSelectFirstPending = () => {
    const pendings = installments.filter(i => i.status === 'pending');
    if (pendings.length > 0) {
      const first = pendings[0];
      setSelectedNumbers([first.number]);
      setAmortizePaidAmount(0);
    }
  };

  const handleOpenAmortizeModal = () => {
    const pendings = installments.filter(i => i.status === 'pending');
    if (pendings.length > 0) {
      const last = pendings[pendings.length - 1];
      setSelectedNumbers([last.number]);
    } else {
      setSelectedNumbers([]);
    }
    setAmortizePaidAmount(0); // Starts fresh at R$ 0,00
    setAmortizeDate(new Date().toISOString().substring(0, 10));
    setAmortizeNotes('');
    setIsAmortizeModalOpen(true);
  };

  const handleConfirmAmortization = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedNumbers.length === 0 || amortizePaidAmount <= 0) return;
    registerAmortization(selectedNumbers, amortizePaidAmount, amortizeDate, amortizeType, amortizeNotes);
    setIsAmortizeModalOpen(false);
  };

  const filteredInstallments = installments.filter(i => {
    if (filter === 'pending') return i.status === 'pending';
    if (filter === 'paid') return i.status !== 'pending';
    return true;
  });

  const nominalForSelected = installments
    .filter(i => selectedNumbers.includes(i.number))
    .reduce((acc, i) => acc + i.nominal_value, 0);

  const estimatedDiscount = Math.max(0, nominalForSelected - amortizePaidAmount);

  const chartData = [
    { name: 'Original', valor: stats.totalOriginalCost },
    { name: 'Já Pago', valor: stats.totalRealPaid },
    { name: 'Saldo', valor: stats.remainingNominal },
    { name: 'Custo Final', valor: stats.estimatedFinalCost },
  ];

  return (
    <div className="space-y-5">
      {/* Top Banner & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 sm:p-6 rounded-2xl shadow-xl">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">{config.vehicle_name}</h2>
            <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              {config.total_installments}x
            </span>
          </div>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Parcela: <strong className="text-slate-200">{formatCurrency(config.nominal_installment_value)}</strong> | Vencimento dia {config.due_day}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setTempConfig(config);
              setIsConfigModalOpen(true);
            }}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs sm:text-sm font-medium transition-colors border border-slate-700/60"
          >
            <Settings className="w-4 h-4" />
            Configurar
          </button>
          <button
            onClick={handleOpenAmortizeModal}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-emerald-500/20 transition-all active:scale-[0.98]"
          >
            <Sparkles className="w-4 h-4" />
            Amortizar
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Card 1 */}
        <div className="bg-slate-900/90 border border-slate-800 p-3.5 sm:p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-[10px] sm:text-xs font-medium uppercase">
            <span>Progresso</span>
            <span className="text-emerald-400 font-bold">{stats.percentPaid}%</span>
          </div>
          <div className="text-lg sm:text-2xl font-bold text-white mt-1.5">
            {stats.paidCount} / {installments.length}
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2.5 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${stats.percentPaid}%` }}
            />
          </div>
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1.5">{stats.pendingCount} restantes</p>
        </div>

        {/* Card 2 */}
        <div className="bg-slate-900/90 border border-slate-800 p-3.5 sm:p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-[10px] sm:text-xs font-medium uppercase">
            <span>Total Real Pago</span>
            <DollarSign className="w-3.5 h-3.5 text-sky-400" />
          </div>
          <div className="text-base sm:text-2xl font-bold text-sky-400 mt-1.5">
            {formatCurrency(stats.totalRealPaid)}
          </div>
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1.5">
            {stats.paidCount} comprovantes
          </p>
        </div>

        {/* Card 3: Descontos Ganhos */}
        <div className="bg-slate-900/90 border border-emerald-900/40 p-3.5 sm:p-5 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between text-emerald-400 text-[10px] sm:text-xs font-medium uppercase">
            <span>Economia em Juros</span>
            <TrendingDown className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-base sm:text-2xl font-bold text-emerald-400 mt-1.5">
            {formatCurrency(stats.totalDiscounts)}
          </div>
          <p className="text-[10px] sm:text-xs text-emerald-300/80 mt-1.5">
            Descontos bancários
          </p>
        </div>

        {/* Card 4: Saldo a Pagar */}
        <div className="bg-slate-900/90 border border-slate-800 p-3.5 sm:p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-[10px] sm:text-xs font-medium uppercase">
            <span>Custo Final</span>
            <ArrowDownCircle className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="text-base sm:text-2xl font-bold text-purple-400 mt-1.5">
            {formatCurrency(stats.estimatedFinalCost)}
          </div>
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1.5">
            Projetado com economias
          </p>
        </div>
      </div>

      {/* Installments List Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-white">Quadro das 48 Parcelas</h3>
            <p className="text-xs text-slate-400">
              Toque em qualquer parcela para ajustar o valor pago e a data.
            </p>
          </div>

          <div className="flex items-center gap-1 bg-slate-800/80 p-1 rounded-xl border border-slate-700/60 self-start sm:self-auto overflow-x-auto max-w-full">
            <button
              onClick={() => setFilter('all')}
              className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                filter === 'all' ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Todas ({installments.length})
            </button>
            <button
              onClick={() => setFilter('pending')}
              className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                filter === 'pending' ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Pendentes ({stats.pendingCount})
            </button>
            <button
              onClick={() => setFilter('paid')}
              className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                filter === 'paid' ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Pagas ({stats.paidCount})
            </button>
          </div>
        </div>

        {/* Grid of Installments */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
          {filteredInstallments.map((inst) => {
            const isPaid = inst.status !== 'pending';
            const isAmortized = inst.status === 'amortized';
            const isAnticipated = inst.status === 'anticipated';

            return (
              <div
                key={inst.number}
                onClick={() => setEditingInstallment(inst)}
                className={`relative p-3 sm:p-4 rounded-xl border cursor-pointer transition-all active:scale-[0.98] ${
                  isPaid
                    ? isAmortized
                      ? 'bg-purple-950/20 border-purple-500/40'
                      : isAnticipated
                      ? 'bg-teal-950/20 border-teal-500/40'
                      : 'bg-emerald-950/20 border-emerald-500/40'
                    : 'bg-slate-800/50 border-slate-700/60 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-sm sm:text-base">#{inst.number}</span>
                  {isPaid ? (
                    <span className={`text-[9px] sm:text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                      isAmortized
                        ? 'bg-purple-500/20 text-purple-300'
                        : isAnticipated
                        ? 'bg-teal-500/20 text-teal-300'
                        : 'bg-emerald-500/20 text-emerald-300'
                    }`}>
                      {isAmortized ? 'Amortizada' : isAnticipated ? 'Antecipada' : 'Paga'}
                    </span>
                  ) : (
                    <span className="text-[9px] text-slate-400 bg-slate-700/50 px-1.5 py-0.5 rounded-full">
                      Pendente
                    </span>
                  )}
                </div>

                <div className="mt-2 sm:mt-3">
                  <div className="text-[11px] text-slate-400">Contrato: {formatCurrency(inst.nominal_value)}</div>
                  {isPaid ? (
                    <div className="mt-1">
                      <div className="text-xs sm:text-sm font-bold text-white">
                        Pago: {formatCurrency(inst.paid_value || inst.nominal_value)}
                      </div>
                      {inst.discount > 0 && (
                        <div className="text-[10px] sm:text-[11px] font-semibold text-emerald-400 mt-0.5">
                          Economizou {formatCurrency(inst.discount)}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="mt-1 text-xs font-medium text-slate-500">
                      Venc. {inst.due_date}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal: Nova Amortização / Antecipação */}
      {isAmortizeModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 w-full max-w-lg shadow-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base sm:text-lg font-bold text-white">Amortização / Antecipação</h3>
              </div>
              <button 
                onClick={() => setIsAmortizeModalOpen(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmAmortization} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Tipo de Registro</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAmortizeType('amortized');
                      handleSelectLastPending();
                    }}
                    className={`py-2 px-2 text-xs font-semibold rounded-xl border text-center transition-all ${
                      amortizeType === 'amortized'
                        ? 'bg-purple-500/20 border-purple-500 text-purple-200'
                        : 'bg-slate-800 border-slate-700 text-slate-400'
                    }`}
                  >
                    Amortizar Últimas (#48...)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAmortizeType('anticipated');
                      handleSelectFirstPending();
                    }}
                    className={`py-2 px-2 text-xs font-semibold rounded-xl border text-center transition-all ${
                      amortizeType === 'anticipated'
                        ? 'bg-teal-500/20 border-teal-500 text-teal-200'
                        : 'bg-slate-800 border-slate-700 text-slate-400'
                    }`}
                  >
                    Antecipar Próxima
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-slate-300">
                    Parcela(s) Selecionada(s)
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleSelectLastPending}
                      className="text-[11px] text-purple-400 hover:underline"
                    >
                      Última (#48)
                    </button>
                    <button
                      type="button"
                      onClick={handleSelectFirstPending}
                      className="text-[11px] text-teal-400 hover:underline"
                    >
                      Próxima
                    </button>
                  </div>
                </div>
                <input
                  type="text"
                  placeholder="Ex: 48 ou 47, 48"
                  value={selectedNumbers.join(', ')}
                  onChange={(e) => {
                    const nums = e.target.value
                      .split(',')
                      .map(s => parseInt(s.trim()))
                      .filter(n => !isNaN(n) && n >= 1 && n <= config.total_installments);
                    setSelectedNumbers(nums);
                  }}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                  required
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Valor nominal: <strong className="text-white">{formatCurrency(nominalForSelected)}</strong>
                </p>
              </div>

              {/* Real Paid Amount with CurrencyInput */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Valor REAL pago no banco (digite os números)
                </label>
                <CurrencyInput
                  value={amortizePaidAmount}
                  onChange={setAmortizePaidAmount}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xl font-bold text-emerald-400 focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              {/* Live Discount */}
              <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 flex items-center justify-between">
                <div>
                  <span className="text-xs text-emerald-300 font-medium">Economia em juros:</span>
                  <div className="text-lg font-bold text-emerald-400">{formatCurrency(estimatedDiscount)}</div>
                </div>
                <Sparkles className="w-5 h-5 text-emerald-400" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Data do Pagamento</label>
                  <input
                    type="date"
                    value={amortizeDate}
                    onChange={(e) => setAmortizeDate(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Observação</label>
                  <input
                    type="text"
                    placeholder="Ex: Pelo app do banco"
                    value={amortizeNotes}
                    onChange={(e) => setAmortizeNotes(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAmortizeModalOpen(false)}
                  className="px-4 py-2.5 text-xs sm:text-sm text-slate-300 bg-slate-800 rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={selectedNumbers.length === 0 || amortizePaidAmount <= 0}
                  className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-emerald-500 hover:bg-emerald-600 rounded-xl shadow-lg shadow-emerald-500/20 disabled:opacity-50"
                >
                  Confirmar Amortização
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Editar Parcela Individual com CurrencyInput */}
      {editingInstallment && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 w-full max-w-md shadow-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white">Editar Parcela #{editingInstallment.number}</h3>
              <button 
                onClick={() => setEditingInstallment(null)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Status</label>
                <select
                  value={editingInstallment.status}
                  onChange={(e) => {
                    const newStatus = e.target.value as any;
                    setEditingInstallment({
                      ...editingInstallment,
                      status: newStatus,
                      paid_value: newStatus !== 'pending' ? (editingInstallment.paid_value || editingInstallment.nominal_value) : 0,
                    });
                  }}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                >
                  <option value="pending">Pendente (Não paga)</option>
                  <option value="paid">Paga no vencimento normal</option>
                  <option value="anticipated">Antecipada com desconto</option>
                  <option value="amortized">Amortizada (Abatida)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Valor Contratual</label>
                <CurrencyInput
                  value={editingInstallment.nominal_value}
                  onChange={(val) => setEditingInstallment({
                    ...editingInstallment,
                    nominal_value: val,
                  })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>

              {editingInstallment.status !== 'pending' && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Valor Real Pago no Banco
                    </label>
                    <CurrencyInput
                      value={editingInstallment.paid_value ?? 0}
                      onChange={(val) => setEditingInstallment({
                        ...editingInstallment,
                        paid_value: val,
                      })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-base font-bold text-emerald-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Data do Pagamento</label>
                    <input
                      type="date"
                      value={editingInstallment.paid_date || new Date().toISOString().substring(0, 10)}
                      onChange={(e) => setEditingInstallment({
                        ...editingInstallment,
                        paid_date: e.target.value,
                      })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                    />
                  </div>
                </>
              )}

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingInstallment(null)}
                  className="px-4 py-2 text-xs sm:text-sm text-slate-300 bg-slate-800 rounded-xl"
                >
                  Fechar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateInstallment(editingInstallment.number, editingInstallment);
                    setEditingInstallment(null);
                  }}
                  className="px-5 py-2 text-xs sm:text-sm font-semibold text-white bg-emerald-500 hover:bg-emerald-600 rounded-xl"
                >
                  Salvar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Configuração */}
      {isConfigModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 w-full max-w-md shadow-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white">Configurar Financiamento</h3>
              <button 
                onClick={() => setIsConfigModalOpen(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Nome/Modelo da Moto</label>
                <input
                  type="text"
                  value={tempConfig.vehicle_name}
                  onChange={(e) => setTempConfig({ ...tempConfig, vehicle_name: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Valor Contratual da Parcela</label>
                <CurrencyInput
                  value={tempConfig.nominal_installment_value}
                  onChange={(val) => setTempConfig({ ...tempConfig, nominal_installment_value: val })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Dia do Vencimento</label>
                <input
                  type="number"
                  inputMode="numeric"
                  min="1"
                  max="31"
                  value={tempConfig.due_day}
                  onChange={(e) => setTempConfig({ ...tempConfig, due_day: parseInt(e.target.value) || 1 })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>

              <div className="pt-2 flex justify-between items-center">
                <button
                  type="button"
                  onClick={() => {
                    if (confirm('Deseja recriar as 48 parcelas com este valor base?')) {
                      regenerateInstallments(tempConfig);
                      setIsConfigModalOpen(false);
                    }
                  }}
                  className="text-xs text-rose-400 hover:underline"
                >
                  Redefinir parcelas
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateConfig(tempConfig);
                    setIsConfigModalOpen(false);
                  }}
                  className="px-5 py-2 text-xs sm:text-sm font-semibold text-white bg-emerald-500 hover:bg-emerald-600 rounded-xl"
                >
                  Salvar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
