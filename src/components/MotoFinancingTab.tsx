import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Clock, 
  TrendingDown, 
  Sparkles, 
  Edit3, 
  X, 
  HelpCircle,
  FileText,
  DollarSign,
  ArrowDownCircle,
  Settings,
  Calendar
} from 'lucide-react';
import { MotoConfig, MotoInstallment } from '../types/moto';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';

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

  // Quick selection helpers
  const handleSelectLastPending = () => {
    const pendings = installments.filter(i => i.status === 'pending');
    if (pendings.length > 0) {
      const last = pendings[pendings.length - 1];
      setSelectedNumbers([last.number]);
      setAmortizePaidAmount(Math.round(last.nominal_value * 0.7)); // suggest 30% discount default
    }
  };

  const handleSelectFirstPending = () => {
    const pendings = installments.filter(i => i.status === 'pending');
    if (pendings.length > 0) {
      const first = pendings[0];
      setSelectedNumbers([first.number]);
      setAmortizePaidAmount(first.nominal_value);
    }
  };

  const handleOpenAmortizeModal = () => {
    const pendings = installments.filter(i => i.status === 'pending');
    if (pendings.length > 0) {
      const last = pendings[pendings.length - 1];
      setSelectedNumbers([last.number]);
      setAmortizePaidAmount(Math.round(last.nominal_value * 0.75));
    } else {
      setSelectedNumbers([]);
      setAmortizePaidAmount(0);
    }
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

  // Chart data: Monthly comparison or status distribution
  const chartData = [
    { name: 'Valor Original Contratado', valor: stats.totalOriginalCost },
    { name: 'Total Real Já Pago', valor: stats.totalRealPaid },
    { name: 'Saldo a Pagar (Sem desconto)', valor: stats.remainingNominal },
    { name: 'Custo Final Estimado com Amortizações', valor: stats.estimatedFinalCost },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-white tracking-tight">{config.vehicle_name}</h2>
            <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              {config.total_installments} Parcelas
            </span>
          </div>
          <p className="text-slate-400 text-sm mt-1">
            Parcela Contratual: <strong className="text-slate-200">{formatCurrency(config.nominal_installment_value)}</strong> | Vencimento dia {config.due_day}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setTempConfig(config);
              setIsConfigModalOpen(true);
            }}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium transition-colors border border-slate-700/60"
          >
            <Settings className="w-4 h-4" />
            Configurar
          </button>
          <button
            onClick={handleOpenAmortizeModal}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-sm font-semibold shadow-lg shadow-emerald-500/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Sparkles className="w-4 h-4" />
            Nova Amortização / Antecipação
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1 */}
        <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium uppercase tracking-wider">
            <span>Progresso Geral</span>
            <span className="text-emerald-400 font-bold">{stats.percentPaid}%</span>
          </div>
          <div className="text-2xl font-bold text-white mt-2">
            {stats.paidCount} / {installments.length}
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full mt-3 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${stats.percentPaid}%` }}
            />
          </div>
          <p className="text-xs text-slate-500 mt-2">{stats.pendingCount} parcelas restantes</p>
        </div>

        {/* Card 2 */}
        <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium uppercase tracking-wider">
            <span>Total Real Já Pago</span>
            <DollarSign className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-2xl font-bold text-sky-400 mt-2">
            {formatCurrency(stats.totalRealPaid)}
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Previsto original: {formatCurrency(stats.paidCount * config.nominal_installment_value)}
          </p>
        </div>

        {/* Card 3: Descontos Ganhos */}
        <div className="bg-slate-900/90 border border-emerald-900/40 p-5 rounded-2xl relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-emerald-500/10 rounded-full blur-xl pointer-events-none" />
          <div className="flex items-center justify-between text-emerald-400 text-xs font-medium uppercase tracking-wider">
            <span>Economia em Descontos</span>
            <TrendingDown className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400 mt-2">
            {formatCurrency(stats.totalDiscounts)}
          </div>
          <p className="text-xs text-emerald-300/80 mt-2">
            Juros que você não pagou ao banco!
          </p>
        </div>

        {/* Card 4: Saldo a Pagar */}
        <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium uppercase tracking-wider">
            <span>Custo Final Estimado</span>
            <ArrowDownCircle className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-bold text-purple-400 mt-2">
            {formatCurrency(stats.estimatedFinalCost)}
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Economia final projetada: <strong className="text-emerald-400">{formatCurrency(stats.totalDiscounts)}</strong>
          </p>
        </div>
      </div>

      {/* Comparison Chart */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
        <h3 className="text-base font-semibold text-white mb-4">Comparativo Financeiro da Quitação</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 20, left: 20, bottom: 25 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.4} />
              <XAxis dataKey="name" stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 11 }} interval={0} />
              <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={(val) => `R$ ${val}`} />
              <Tooltip 
                formatter={(val: any) => [formatCurrency(Number(val)), 'Valor']}
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
              />
              <Bar dataKey="valor" fill="#10b981" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Installments List Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-lg font-bold text-white">Quadro das 48 Parcelas</h3>
            <p className="text-sm text-slate-400">
              Clique em qualquer parcela para ajustar o valor real do comprovante do banco.
            </p>
          </div>

          <div className="flex items-center gap-1 bg-slate-800/80 p-1 rounded-xl border border-slate-700/60">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                filter === 'all' ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Todas ({installments.length})
            </button>
            <button
              onClick={() => setFilter('pending')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                filter === 'pending' ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Pendentes ({stats.pendingCount})
            </button>
            <button
              onClick={() => setFilter('paid')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                filter === 'paid' ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Pagas / Amortizadas ({stats.paidCount})
            </button>
          </div>
        </div>

        {/* Grid of Installments */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {filteredInstallments.map((inst) => {
            const isPaid = inst.status !== 'pending';
            const isAmortized = inst.status === 'amortized';
            const isAnticipated = inst.status === 'anticipated';

            return (
              <div
                key={inst.number}
                onClick={() => setEditingInstallment(inst)}
                className={`relative p-4 rounded-xl border cursor-pointer transition-all hover:scale-[1.02] hover:shadow-lg ${
                  isPaid
                    ? isAmortized
                      ? 'bg-purple-950/20 border-purple-500/40 hover:border-purple-400'
                      : isAnticipated
                      ? 'bg-teal-950/20 border-teal-500/40 hover:border-teal-400'
                      : 'bg-emerald-950/20 border-emerald-500/40 hover:border-emerald-400'
                    : 'bg-slate-800/50 border-slate-700/60 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-base">#{inst.number}</span>
                    <span className="text-xs text-slate-400">Venc. {inst.due_date}</span>
                  </div>
                  {isPaid ? (
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      isAmortized
                        ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                        : isAnticipated
                        ? 'bg-teal-500/20 text-teal-300 border border-teal-500/30'
                        : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    }`}>
                      {isAmortized ? 'Amortizada' : isAnticipated ? 'Antecipada' : 'Paga'}
                    </span>
                  ) : (
                    <span className="text-[10px] font-medium text-slate-400 bg-slate-700/50 px-2 py-0.5 rounded-full">
                      Pendente
                    </span>
                  )}
                </div>

                <div className="mt-3">
                  <div className="text-xs text-slate-400">Contrato: {formatCurrency(inst.nominal_value)}</div>
                  {isPaid ? (
                    <div className="mt-1 flex items-baseline justify-between">
                      <span className="text-sm font-bold text-white">
                        Pago: {formatCurrency(inst.paid_value || inst.nominal_value)}
                      </span>
                      {inst.discount > 0 && (
                        <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                          -{formatCurrency(inst.discount)}
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="mt-1 text-sm font-medium text-slate-500">
                      Aguardando pagamento
                    </div>
                  )}
                </div>

                {inst.paid_date && (
                  <div className="text-[11px] text-slate-400 mt-2 flex items-center justify-between pt-2 border-t border-slate-800">
                    <span>Pago em: {inst.paid_date}</span>
                    <Edit3 className="w-3.5 h-3.5 text-slate-400 hover:text-white" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal: Nova Amortização / Antecipação */}
      {isAmortizeModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-lg shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Registrar Amortização / Antecipação</h3>
                  <p className="text-xs text-slate-400">Abata parcelas e registre o desconto concedido pelo banco</p>
                </div>
              </div>
              <button 
                onClick={() => setIsAmortizeModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmAmortization} className="mt-5 space-y-4">
              {/* Type selector */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Tipo de Registro</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAmortizeType('amortized');
                      handleSelectLastPending();
                    }}
                    className={`py-2 px-3 text-xs font-semibold rounded-xl border text-center transition-all ${
                      amortizeType === 'amortized'
                        ? 'bg-purple-500/20 border-purple-500 text-purple-200'
                        : 'bg-slate-800 border-slate-700 text-slate-400'
                    }`}
                  >
                    Amortização das Últimas Parcelas (Final)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAmortizeType('anticipated');
                      handleSelectFirstPending();
                    }}
                    className={`py-2 px-3 text-xs font-semibold rounded-xl border text-center transition-all ${
                      amortizeType === 'anticipated'
                        ? 'bg-teal-500/20 border-teal-500 text-teal-200'
                        : 'bg-slate-800 border-slate-700 text-slate-400'
                    }`}
                  >
                    Antecipação da Próxima Parcela
                  </button>
                </div>
              </div>

              {/* Installment selection */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-slate-300">
                    Número(s) da(s) Parcela(s) Selecionada(s)
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleSelectLastPending}
                      className="text-[11px] text-purple-400 hover:underline"
                    >
                      Selecionar Última (#48)
                    </button>
                    <button
                      type="button"
                      onClick={handleSelectFirstPending}
                      className="text-[11px] text-teal-400 hover:underline"
                    >
                      Selecionar Próxima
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
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                  required
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Valor nominal somado: <strong className="text-white">{formatCurrency(nominalForSelected)}</strong>
                </p>
              </div>

              {/* Real Paid Amount */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Valor que você REALMENTE pagou no banco (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={amortizePaidAmount || ''}
                  onChange={(e) => setAmortizePaidAmount(parseFloat(e.target.value) || 0)}
                  placeholder="0,00"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-lg font-bold text-emerald-400 focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              {/* Live discount feedback */}
              <div className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-500/30 flex items-center justify-between">
                <div>
                  <span className="text-xs text-emerald-300 font-medium">Desconto / Juros Economizados:</span>
                  <div className="text-lg font-bold text-emerald-400">{formatCurrency(estimatedDiscount)}</div>
                </div>
                <Sparkles className="w-5 h-5 text-emerald-400" />
              </div>

              {/* Date & Notes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Data do Pagamento</label>
                  <input
                    type="date"
                    value={amortizeDate}
                    onChange={(e) => setAmortizeDate(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Observação (Opcional)</label>
                  <input
                    type="text"
                    placeholder="Ex: Pelo app do banco com desconto"
                    value={amortizeNotes}
                    onChange={(e) => setAmortizeNotes(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Submit */}
              <div className="pt-3 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAmortizeModalOpen(false)}
                  className="px-4 py-2.5 text-sm text-slate-300 hover:text-white bg-slate-800 rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={selectedNumbers.length === 0 || amortizePaidAmount <= 0}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-emerald-500 hover:bg-emerald-600 rounded-xl shadow-lg shadow-emerald-500/20 disabled:opacity-50 transition-all"
                >
                  Confirmar e Abater Parcela(s)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Editar Parcela Individual */}
      {editingInstallment && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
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
                  onChange={(e) => setEditingInstallment({
                    ...editingInstallment,
                    status: e.target.value as any,
                  })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="pending">Pendente (Não paga)</option>
                  <option value="paid">Paga no vencimento normal</option>
                  <option value="anticipated">Antecipada com desconto</option>
                  <option value="amortized">Amortizada (Abatida)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Valor Contratual</label>
                <input
                  type="number"
                  step="0.01"
                  value={editingInstallment.nominal_value}
                  onChange={(e) => setEditingInstallment({
                    ...editingInstallment,
                    nominal_value: parseFloat(e.target.value) || 0,
                  })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>

              {editingInstallment.status !== 'pending' && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Valor Real Pago no Banco (R$)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={editingInstallment.paid_value ?? editingInstallment.nominal_value}
                      onChange={(e) => setEditingInstallment({
                        ...editingInstallment,
                        paid_value: parseFloat(e.target.value) || 0,
                      })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm font-bold text-emerald-400"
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

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingInstallment(null)}
                  className="px-4 py-2 text-sm text-slate-300 bg-slate-800 rounded-xl"
                >
                  Fechar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateInstallment(editingInstallment.number, editingInstallment);
                    setEditingInstallment(null);
                  }}
                  className="px-5 py-2 text-sm font-semibold text-white bg-emerald-500 hover:bg-emerald-600 rounded-xl"
                >
                  Salvar Alterações
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Configuração do Financiamento */}
      {isConfigModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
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
                <label className="block text-xs font-medium text-slate-300 mb-1">Nome/Modelo do Veículo</label>
                <input
                  type="text"
                  value={tempConfig.vehicle_name}
                  onChange={(e) => setTempConfig({ ...tempConfig, vehicle_name: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Valor da Parcela Mensal Contratual (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={tempConfig.nominal_installment_value}
                  onChange={(e) => setTempConfig({ ...tempConfig, nominal_installment_value: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Dia do Vencimento</label>
                <input
                  type="number"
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
                  Redefinir todas as 48 parcelas
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateConfig(tempConfig);
                    setIsConfigModalOpen(false);
                  }}
                  className="px-5 py-2 text-sm font-semibold text-white bg-emerald-500 hover:bg-emerald-600 rounded-xl"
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
