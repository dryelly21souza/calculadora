import React, { useState } from 'react';
import { 
  Wrench, 
  Plus, 
  Trash2, 
  X, 
  Calendar, 
  DollarSign, 
  Gauge, 
  CheckCircle2, 
  Store
} from 'lucide-react';
import { MaintenanceLog } from '../types/moto';
import { CurrencyInput } from './CurrencyInput';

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
    setCost(0); // Starts fresh at R$ 0,00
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
    <div className="space-y-5">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 sm:p-6 rounded-2xl shadow-xl">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-rose-500/10 text-rose-400 rounded-xl">
              <Wrench className="w-5 h-5" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">Manutenções & Peças</h2>
          </div>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Controle de serviços, troca de óleo, peças e o que foi ajustado na moto.
          </p>
        </div>

        <button
          onClick={handleOpenModal}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-rose-500/20 active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          Nova Manutenção
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Card 1 */}
        <div className="bg-slate-900/90 border border-slate-800 p-3.5 sm:p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-[10px] sm:text-xs font-medium uppercase">
            <span>Total Oficina</span>
            <DollarSign className="w-3.5 h-3.5 text-rose-400" />
          </div>
          <div className="text-base sm:text-2xl font-extrabold text-rose-400 mt-1.5">
            {formatCurrency(stats.totalMaintenanceSpent)}
          </div>
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1">
            Peças e serviços
          </p>
        </div>

        {/* Card 2 */}
        <div className="bg-slate-900/90 border border-slate-800 p-3.5 sm:p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-[10px] sm:text-xs font-medium uppercase">
            <span>Serviços</span>
            <Wrench className="w-3.5 h-3.5 text-sky-400" />
          </div>
          <div className="text-lg sm:text-3xl font-extrabold text-sky-400 mt-1.5">
            {stats.maintenanceCount}
          </div>
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1">
            Registros na moto
          </p>
        </div>

        {/* Card 3 */}
        <div className="bg-slate-900/90 border border-slate-800 p-3.5 sm:p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-[10px] sm:text-xs font-medium uppercase">
            <span>Último KM</span>
            <Gauge className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-lg sm:text-3xl font-extrabold text-amber-400 mt-1.5">
            {latestLog && latestLog.odometer_km > 0 ? `${latestLog.odometer_km.toLocaleString('pt-BR')} km` : '--'}
          </div>
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1">
            {latestLog ? latestLog.date : 'Sem registro'}
          </p>
        </div>

        {/* Card 4 */}
        <div className="bg-slate-900/90 border border-slate-800 p-3.5 sm:p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-[10px] sm:text-xs font-medium uppercase">
            <span>Custo Total Geral</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-base sm:text-2xl font-extrabold text-emerald-400 mt-1.5">
            {formatCurrency(stats.totalMotorcycleCost)}
          </div>
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1">
            Moto + Gasolina + Oficina
          </p>
        </div>
      </div>

      {/* Maintenance List */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6">
        <h3 className="text-base sm:text-lg font-bold text-white mb-4">Histórico de Manutenções & Ajustes</h3>

        {maintenanceLogs.length === 0 ? (
          <div className="text-center py-10 text-slate-400">
            <Wrench className="w-10 h-10 mx-auto text-slate-600 mb-2" />
            <p className="text-sm font-medium text-slate-300">Nenhuma manutenção cadastrada</p>
            <p className="text-xs text-slate-500 mt-1">
              Toque em "+ Nova Manutenção" para registrar trocas de óleo, pastilhas, corrente ou revisões.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {maintenanceLogs.map((item) => {
              const catConfig = CATEGORY_MAP[item.category] || CATEGORY_MAP.outro;

              return (
                <div
                  key={item.id}
                  className="p-4 rounded-xl bg-slate-800/40 border border-slate-800 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${catConfig.bg} ${catConfig.color} border ${catConfig.border}`}>
                          {catConfig.label}
                        </span>
                        <h4 className="text-sm sm:text-base font-bold text-white">{item.title}</h4>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-sm sm:text-base font-bold text-rose-400">
                        {formatCurrency(item.cost)}
                      </span>
                      <button
                        onClick={() => deleteMaintenanceLog(item.id)}
                        className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg"
                        title="Excluir"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {item.description && (
                    <p className="text-xs sm:text-sm text-slate-300 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/80">
                      {item.description}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 pt-1">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-500" />
                      {item.date}
                    </span>
                    {item.odometer_km > 0 && (
                      <span className="flex items-center gap-1">
                        <Gauge className="w-3 h-3 text-slate-500" />
                        {item.odometer_km.toLocaleString('pt-BR')} km
                      </span>
                    )}
                    {item.workshop && (
                      <span className="flex items-center gap-1">
                        <Store className="w-3 h-3 text-slate-500" />
                        {item.workshop}
                      </span>
                    )}
                    {item.next_odometer_km && item.next_odometer_km > 0 && (
                      <span className="text-amber-400 font-medium">
                        Próx: {item.next_odometer_km.toLocaleString('pt-BR')} km
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal: Nova Manutenção */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 w-full max-w-lg shadow-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Wrench className="w-5 h-5 text-rose-400" />
                <h3 className="text-base sm:text-lg font-bold text-white">Registrar Manutenção</h3>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              {/* Category */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Categoria do Serviço</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(Object.keys(CATEGORY_MAP) as MaintenanceLog['category'][]).map((catKey) => {
                    const c = CATEGORY_MAP[catKey];
                    const isSelected = category === catKey;
                    return (
                      <button
                        key={catKey}
                        type="button"
                        onClick={() => setCategory(catKey)}
                        className={`py-2 px-1 text-[11px] font-medium rounded-xl border text-center transition-all ${
                          isSelected
                            ? `${c.bg} ${c.color} ${c.border} font-bold shadow`
                            : 'bg-slate-800/80 border-slate-700 text-slate-400'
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
                  Título do Serviço *
                </label>
                <input
                  type="text"
                  placeholder="Ex: Troca de Óleo + Filtro"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-rose-500"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  O que foi ajustado / Peças trocadas
                </label>
                <textarea
                  rows={2}
                  placeholder="Ex: Colocado óleo Yamalube e ajustada a corrente."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-rose-500 resize-none"
                />
              </div>

              {/* Cost & KM */}
              <div className="grid grid-cols-2 gap-3">
                {/* Cost with CurrencyInput */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Valor Pago *</label>
                  <CurrencyInput
                    value={cost}
                    onChange={setCost}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-base font-bold text-rose-400 focus:outline-none focus:border-rose-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">KM no Painel</label>
                  <input
                    type="number"
                    inputMode="numeric"
                    step="1"
                    min="0"
                    placeholder="Ex: 15200"
                    value={odometerKm || ''}
                    onChange={(e) => setOdometerKm(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              {/* Date & Workshop */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Data</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Oficina (Opcional)</label>
                  <input
                    type="text"
                    placeholder="Ex: Oficina Central"
                    value={workshop}
                    onChange={(e) => setWorkshop(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              {/* Next KM */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Próxima Troca/Revisão em KM (Opcional)
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  step="1"
                  min="0"
                  placeholder="Ex: 17200"
                  value={nextOdometerKm || ''}
                  onChange={(e) => setNextOdometerKm(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-amber-300"
                />
              </div>

              {/* Actions */}
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs sm:text-sm text-slate-300 bg-slate-800 rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={!title.trim() || cost <= 0}
                  className="px-5 py-2 text-xs sm:text-sm font-semibold text-white bg-rose-500 hover:bg-rose-600 rounded-xl shadow-lg shadow-rose-500/20 disabled:opacity-50"
                >
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
