import React, { useState } from 'react';
import { 
  Wrench, 
  Plus, 
  Trash2, 
  X, 
  Calendar, 
  DollarSign, 
  Gauge, 
  Clock, 
  AlertTriangle,
  CheckCircle2,
  Tag,
  Store
} from 'lucide-react';
import { MaintenanceLog } from '../types/moto';

interface MotoMaintenanceTabProps {
  maintenanceLogs: MaintenanceLog[];
  addMaintenanceLog: (log: Omit<MaintenanceLog, 'id'>) => void;
  deleteMaintenanceLog: (id: string) => void;
  stats: any;
  formatCurrency: (v: number) => string;
}

const CATEGORY_MAP: Record<MaintenanceLog['category'], { label: string; color: string; bg: string; border: string }> = {
  oleo: { label: 'Troca de Óleo', color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/30' },
  pneu: { label: 'Pneus / Rodas', color: 'text-sky-400', bg: 'bg-sky-500/10', border: 'border-sky-500/30' },
  freio: { label: 'Freios / Pastilhas', color: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/30' },
  relacao: { label: 'Relação / Corrente', color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/30' },
  revisao: { label: 'Revisão Geral', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30' },
  eletrica: { label: 'Elétrica / Bateria', color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/30' },
  outro: { label: 'Outros Reparos', color: 'text-slate-300', bg: 'bg-slate-700/40', border: 'border-slate-600' },
};

export const MotoMaintenanceTab: React.FC<MotoMaintenanceTabProps> = ({
  maintenanceLogs,
  addMaintenanceLog,
  deleteMaintenanceLog,
  stats,
  formatCurrency,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [date, setDate] = useState<string>(new Date().toISOString().substring(0, 10));
  const [odometerKm, setOdometerKm] = useState<number>(0);
  const [category, setCategory] = useState<MaintenanceLog['category']>('oleo');
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [cost, setCost] = useState<number>(0);
  const [workshop, setWorkshop] = useState<string>('');
  const [nextOdometerKm, setNextOdometerKm] = useState<number>(0);

  const handleOpenModal = () => {
    setDate(new Date().toISOString().substring(0, 10));
    setCategory('oleo');
    setTitle('');
    setDescription('');
    setCost(0);
    setWorkshop('');
    setNextOdometerKm(0);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || cost <= 0) return;

    addMaintenanceLog({
      date,
      odometer_km: odometerKm,
      category,
      title: title.trim(),
      description: description.trim(),
      cost,
      workshop: workshop.trim() || undefined,
      next_odometer_km: nextOdometerKm > 0 ? nextOdometerKm : undefined,
    });

    setIsModalOpen(false);
  };

  const latestLog = maintenanceLogs.length > 0 ? maintenanceLogs[0] : null;

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-rose-500/10 text-rose-400 rounded-xl">
              <Wrench className="w-5 h-5" />
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Manutenções & Peças</h2>
          </div>
          <p className="text-slate-400 text-sm mt-1">
            Controle de serviços, troca de óleo, peças substituídas e o que foi ajustado na moto com os respectivos valores.
          </p>
        </div>

        <button
          onClick={handleOpenModal}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white text-sm font-semibold shadow-lg shadow-rose-500/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          Nova Manutenção
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1 */}
        <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium uppercase tracking-wider">
            <span>Total Gasto em Manutenção</span>
            <DollarSign className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-3xl font-extrabold text-rose-400 mt-2">
            {formatCurrency(stats.totalMaintenanceSpent)}
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Peças, serviços e revisões acumuladas
          </p>
        </div>

        {/* Card 2 */}
        <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium uppercase tracking-wider">
            <span>Serviços Realizados</span>
            <Wrench className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-3xl font-extrabold text-sky-400 mt-2">
            {stats.maintenanceCount}
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Registros no histórico da moto
          </p>
        </div>

        {/* Card 3 */}
        <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium uppercase tracking-wider">
            <span>Último KM com Serviço</span>
            <Gauge className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold text-amber-400 mt-2">
            {latestLog && latestLog.odometer_km > 0 ? `${latestLog.odometer_km.toLocaleString('pt-BR')} km` : '--'}
          </div>
          <p className="text-xs text-slate-500 mt-2">
            {latestLog ? `Em ${latestLog.date}` : 'Nenhum registro ainda'}
          </p>
        </div>

        {/* Card 4: Custo Operacional Geral */}
        <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium uppercase tracking-wider">
            <span>Custo Total Geral da Moto</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-emerald-400 mt-2">
            {formatCurrency(stats.totalMotorcycleCost)}
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Parcelas + Gasolina + Manutenções
          </p>
        </div>
      </div>

      {/* Maintenance List */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">Histórico de Manutenções & Ajustes</h3>

        {maintenanceLogs.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <Wrench className="w-12 h-12 mx-auto text-slate-600 mb-3" />
            <p className="text-base font-medium text-slate-300">Nenhuma manutenção cadastrada ainda</p>
            <p className="text-xs text-slate-500 mt-1">
              Clique em "+ Nova Manutenção" para registrar trocas de óleo, pastilhas, pneus ou revisões com o que foi ajustado.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {maintenanceLogs.map((item) => {
              const catConfig = CATEGORY_MAP[item.category] || CATEGORY_MAP.outro;

              return (
                <div
                  key={item.id}
                  className="p-5 rounded-2xl bg-slate-800/40 border border-slate-800 hover:border-slate-700 transition-all flex flex-col md:flex-row md:items-start justify-between gap-4"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${catConfig.bg} ${catConfig.color} border ${catConfig.border}`}>
                        {catConfig.label}
                      </span>
                      <h4 className="text-base font-bold text-white">{item.title}</h4>
                    </div>

                    {item.description && (
                      <p className="text-sm text-slate-300 whitespace-pre-line bg-slate-900/60 p-3 rounded-xl border border-slate-800/80">
                        {item.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-1">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-500" />
                        {item.date}
                      </span>
                      {item.odometer_km > 0 && (
                        <span className="flex items-center gap-1.5">
                          <Gauge className="w-3.5 h-3.5 text-slate-500" />
                          {item.odometer_km.toLocaleString('pt-BR')} km
                        </span>
                      )}
                      {item.workshop && (
                        <span className="flex items-center gap-1.5">
                          <Store className="w-3.5 h-3.5 text-slate-500" />
                          {item.workshop}
                        </span>
                      )}
                      {item.next_odometer_km && item.next_odometer_km > 0 && (
                        <span className="text-amber-400 font-medium">
                          Próxima troca prevista: {item.next_odometer_km.toLocaleString('pt-BR')} km
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center md:flex-col md:items-end justify-between md:justify-start gap-3 border-t md:border-t-0 pt-3 md:pt-0 border-slate-800">
                    <div className="text-right">
                      <span className="text-xs text-slate-400 block">Valor Pago</span>
                      <span className="text-xl font-bold text-rose-400">
                        {formatCurrency(item.cost)}
                      </span>
                    </div>

                    <button
                      onClick={() => deleteMaintenanceLog(item.id)}
                      className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                      title="Excluir manutenção"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal: Nova Manutenção */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Wrench className="w-5 h-5 text-rose-400" />
                <h3 className="text-lg font-bold text-white">Registrar Manutenção ou Ajuste</h3>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              {/* Category selector */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Categoria do Serviço</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(Object.keys(CATEGORY_MAP) as MaintenanceLog['category'][]).map((catKey) => {
                    const c = CATEGORY_MAP[catKey];
                    const isSelected = category === catKey;
                    return (
                      <button
                        key={catKey}
                        type="button"
                        onClick={() => setCategory(catKey)}
                        className={`py-2 px-2.5 text-xs font-medium rounded-xl border text-center transition-all ${
                          isSelected
                            ? `${c.bg} ${c.color} ${c.border} font-bold shadow`
                            : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-white'
                        }`}
                      >
                        {c.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Título do Serviço / Resumo *
                </label>
                <input
                  type="text"
                  placeholder="Ex: Troca de Óleo + Filtro de Combustível"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-rose-500"
                  required
                />
              </div>

              {/* Description / What was adjusted */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  O que foi ajustado / Peças trocadas / Detalhes
                </label>
                <textarea
                  rows={3}
                  placeholder="Ex: Foi colocado óleo Yamalube 10W40, trocado o anel de vedação e regulada a folga da manete de embreagem."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-rose-500 resize-none"
                />
              </div>

              {/* Cost & KM */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Valor Total Pago (R$) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0,00"
                    value={cost || ''}
                    onChange={(e) => setCost(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-base font-bold text-rose-400 focus:outline-none focus:border-rose-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Quilometragem (KM no Painel)
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    placeholder="Ex: 15200"
                    value={odometerKm || ''}
                    onChange={(e) => setOdometerKm(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              {/* Date & Workshop */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Data do Serviço</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-rose-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Oficina / Mecânico (Opcional)</label>
                  <input
                    type="text"
                    placeholder="Ex: Moto Peças Central"
                    value={workshop}
                    onChange={(e) => setWorkshop(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              {/* Next KM */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Próxima Troca / Revisão Prevista em KM (Opcional)
                </label>
                <input
                  type="number"
                  step="1"
                  min="0"
                  placeholder="Ex: 17200 (daqui a 2000 km)"
                  value={nextOdometerKm || ''}
                  onChange={(e) => setNextOdometerKm(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-amber-300 focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Actions */}
              <div className="pt-3 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm text-slate-300 bg-slate-800 rounded-xl hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={!title.trim() || cost <= 0}
                  className="px-5 py-2 text-sm font-semibold text-white bg-rose-500 hover:bg-rose-600 rounded-xl shadow-lg shadow-rose-500/20 disabled:opacity-50 transition-all"
                >
                  Salvar Manutenção
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
