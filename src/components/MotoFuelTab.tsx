import React, { useState } from 'react';
import { 
  Fuel, 
  Gauge, 
  TrendingUp, 
  Plus, 
  Trash2, 
  X, 
  Calendar, 
  DollarSign, 
  Route
} from 'lucide-react';
import { FuelLog } from '../types/moto';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { CurrencyInput } from './CurrencyInput';

interface MotoFuelTabProps {
  fuelLogs: FuelLog[];
  addFuelLog: (log: Omit<FuelLog, 'id' | 'km_traveled' | 'km_per_liter' | 'cost_per_km'>) => void;
  deleteFuelLog: (id: string) => void;
  stats: any;
  formatCurrency: (v: number) => string;
}

export const MotoFuelTab: React.FC<MotoFuelTabProps> = ({
  fuelLogs,
  addFuelLog,
  deleteFuelLog,
  stats,
  formatCurrency,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states
  const [date, setDate] = useState<string>(new Date().toISOString().substring(0, 10));
  const [odometerKm, setOdometerKm] = useState<number>(0);
  const [liters, setLiters] = useState<number>(0);
  const [totalPrice, setTotalPrice] = useState<number>(0);
  const [pricePerLiter, setPricePerLiter] = useState<number>(0);
  const [isFullTank, setIsFullTank] = useState<boolean>(true);
  const [notes, setNotes] = useState<string>('');

  const handleLitersChange = (val: number) => {
    setLiters(val);
    if (pricePerLiter > 0) {
      setTotalPrice(Number((val * pricePerLiter).toFixed(2)));
    } else if (totalPrice > 0 && val > 0) {
      setPricePerLiter(Number((totalPrice / val).toFixed(3)));
    }
  };

  const handleTotalPriceChange = (val: number) => {
    setTotalPrice(val);
    if (liters > 0) {
      setPricePerLiter(Number((val / liters).toFixed(3)));
    }
  };

  const handlePricePerLiterChange = (val: number) => {
    setPricePerLiter(val);
    if (liters > 0) {
      setTotalPrice(Number((liters * val).toFixed(2)));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (odometerKm <= 0 || liters <= 0 || totalPrice <= 0) return;

    addFuelLog({
      date,
      odometer_km: odometerKm,
      liters,
      price_per_liter: pricePerLiter,
      total_price: totalPrice,
      is_full_tank: isFullTank,
      notes,
    });

    setIsModalOpen(false);
  };

  const chartData = fuelLogs
    .filter(l => l.km_per_liter && l.km_per_liter > 0)
    .map(l => ({
      data: l.date.substring(5),
      kmPorLitro: l.km_per_liter,
      custoPorKm: l.cost_per_km,
      odometro: l.odometer_km,
    }));

  return (
    <div className="space-y-5">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 sm:p-6 rounded-2xl shadow-xl">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-500/10 text-amber-400 rounded-xl">
              <Fuel className="w-5 h-5" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">Gasolina & Autonomia</h2>
          </div>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Consumo médio (km/L), custo por quilômetro rodado e controle financeiro.
          </p>
        </div>

        <button
          onClick={() => {
            const lastLog = fuelLogs.length > 0 ? fuelLogs[fuelLogs.length - 1] : null;
            if (lastLog) {
              setOdometerKm(lastLog.odometer_km + 150);
            } else {
              setOdometerKm(0);
            }
            setLiters(0);
            setTotalPrice(0);
            setPricePerLiter(0);
            setIsModalOpen(true);
          }}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-amber-500/20 active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          Novo Abastecimento
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Card 1 */}
        <div className="bg-slate-900/90 border border-slate-800 p-3.5 sm:p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-[10px] sm:text-xs font-medium uppercase">
            <span>Média da Moto</span>
            <Gauge className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-lg sm:text-3xl font-extrabold text-emerald-400 mt-1.5">
            {stats.averageKmPerLiter > 0 ? `${stats.averageKmPerLiter} km/L` : '--'}
          </div>
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1">
            Autonomia calculada
          </p>
        </div>

        {/* Card 2 */}
        <div className="bg-slate-900/90 border border-slate-800 p-3.5 sm:p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-[10px] sm:text-xs font-medium uppercase">
            <span>Custo por KM</span>
            <Route className="w-3.5 h-3.5 text-sky-400" />
          </div>
          <div className="text-lg sm:text-3xl font-extrabold text-sky-400 mt-1.5">
            {stats.averageCostPerKm > 0 ? `R$ ${stats.averageCostPerKm.toFixed(2)}` : '--'}
          </div>
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1">
            Custo a cada km rodado
          </p>
        </div>

        {/* Card 3 */}
        <div className="bg-slate-900/90 border border-slate-800 p-3.5 sm:p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-[10px] sm:text-xs font-medium uppercase">
            <span>Total em Gasolina</span>
            <DollarSign className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-base sm:text-2xl font-extrabold text-amber-400 mt-1.5">
            {formatCurrency(stats.totalFuelSpent)}
          </div>
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1">
            {stats.totalLiters.toFixed(1)} L abastecidos
          </p>
        </div>

        {/* Card 4 */}
        <div className="bg-slate-900/90 border border-slate-800 p-3.5 sm:p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-[10px] sm:text-xs font-medium uppercase">
            <span>KM Monitorado</span>
            <TrendingUp className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="text-lg sm:text-3xl font-extrabold text-purple-400 mt-1.5">
            {stats.totalKmTraveled > 0 ? `${stats.totalKmTraveled} km` : '--'}
          </div>
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1">
            {fuelLogs.length} abastecimentos
          </p>
        </div>
      </div>

      {/* Fuel Logs List */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6">
        <h3 className="text-base sm:text-lg font-bold text-white mb-4">Histórico de Abastecimentos</h3>

        {fuelLogs.length === 0 ? (
          <div className="text-center py-10 text-slate-400">
            <Fuel className="w-10 h-10 mx-auto text-slate-600 mb-2" />
            <p className="text-sm font-medium text-slate-300">Nenhum abastecimento registrado</p>
            <p className="text-xs text-slate-500 mt-1">
              Toque em "+ Novo Abastecimento" para registrar o KM atual e litros.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {[...fuelLogs].reverse().map((log) => (
              <div 
                key={log.id} 
                className="p-3.5 sm:p-4 rounded-xl bg-slate-800/40 border border-slate-800 flex items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm">{log.odometer_km.toLocaleString('pt-BR')} km</span>
                    {log.km_traveled && (
                      <span className="text-[11px] font-semibold text-sky-400 bg-sky-500/10 px-1.5 py-0.5 rounded">
                        +{log.km_traveled} km
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span>{log.date}</span>
                    <span>{log.liters} L</span>
                    {log.notes && <span className="text-slate-500">({log.notes})</span>}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="font-bold text-amber-400 text-sm sm:text-base">
                      {formatCurrency(log.total_price)}
                    </div>
                    {log.km_per_liter ? (
                      <div className="text-[11px] font-bold text-emerald-400">
                        {log.km_per_liter} km/L
                      </div>
                    ) : (
                      <div className="text-[10px] text-slate-500">1º ponto</div>
                    )}
                  </div>

                  <button
                    onClick={() => deleteFuelLog(log.id)}
                    className="p-2 text-slate-500 hover:text-rose-400 rounded-lg"
                    title="Excluir"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal: Novo Abastecimento */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 w-full max-w-md shadow-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Fuel className="w-5 h-5 text-amber-400" />
                <h3 className="text-base sm:text-lg font-bold text-white">Registrar Abastecimento</h3>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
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
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  KM no Painel (Hodômetro Total)
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  step="1"
                  min="0"
                  placeholder="Ex: 14500"
                  value={odometerKm || ''}
                  onChange={(e) => setOdometerKm(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-base font-bold text-white"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Litros Abastecidos</label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    min="0"
                    placeholder="Ex: 10.5"
                    value={liters || ''}
                    onChange={(e) => handleLitersChange(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white font-semibold"
                    required
                  />
                </div>

                {/* Total Price with CurrencyInput */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Valor Total (R$)</label>
                  <CurrencyInput
                    value={totalPrice}
                    onChange={handleTotalPriceChange}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-amber-400 font-bold"
                    required
                  />
                </div>
              </div>

              {/* Price per Liter with CurrencyInput */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Preço do Litro (Opcional)</label>
                <CurrencyInput
                  value={pricePerLiter}
                  onChange={handlePricePerLiterChange}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-300"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Observações (Posto, etc.)</label>
                <input
                  type="text"
                  placeholder="Ex: Shell Comum"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-300"
                />
              </div>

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
                  disabled={odometerKm <= 0 || liters <= 0 || totalPrice <= 0}
                  className="px-5 py-2 text-xs sm:text-sm font-semibold text-white bg-amber-500 hover:bg-amber-600 rounded-xl shadow-lg shadow-amber-500/20 disabled:opacity-50"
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
