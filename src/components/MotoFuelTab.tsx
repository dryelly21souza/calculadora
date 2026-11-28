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
  Droplet,
  Route
} from 'lucide-react';
import { FuelLog } from '../types/moto';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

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

  // Handle auto calculation between liters, price per liter, total price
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
    } else if (pricePerLiter > 0 && val > 0) {
      setLiters(Number((val / pricePerLiter).toFixed(2)));
    }
  };

  const handlePricePerLiterChange = (val: number) => {
    setPricePerLiter(val);
    if (liters > 0) {
      setTotalPrice(Number((liters * val).toFixed(2)));
    } else if (totalPrice > 0 && val > 0) {
      setLiters(Number((totalPrice / val).toFixed(2)));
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

  // Chart data: Logs with consumption
  const chartData = fuelLogs
    .filter(l => l.km_per_liter && l.km_per_liter > 0)
    .map(l => ({
      data: l.date.substring(5), // MM-DD
      kmPorLitro: l.km_per_liter,
      custoPorKm: l.cost_per_km,
      odometro: l.odometer_km,
    }));

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-500/10 text-amber-400 rounded-xl">
              <Fuel className="w-5 h-5" />
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Gasolina & Autonomia (KM × Litros)</h2>
          </div>
          <p className="text-slate-400 text-sm mt-1">
            Acompanhe o consumo médio (km/L), quanto você gasta por quilômetro rodado e o histórico de abastecimentos.
          </p>
        </div>

        <button
          onClick={() => {
            // suggest odometer greater than last
            const lastLog = fuelLogs.length > 0 ? fuelLogs[fuelLogs.length - 1] : null;
            if (lastLog) {
              setOdometerKm(lastLog.odometer_km + 150);
            }
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-sm font-semibold shadow-lg shadow-amber-500/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          Novo Abastecimento
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Consumo Médio */}
        <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium uppercase tracking-wider">
            <span>Média de Consumo</span>
            <Gauge className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-emerald-400 mt-2">
            {stats.averageKmPerLiter > 0 ? `${stats.averageKmPerLiter} km/L` : '--'}
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Calculado a partir dos abastecimentos
          </p>
        </div>

        {/* Card 2: Custo por KM */}
        <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium uppercase tracking-wider">
            <span>Custo por Quilômetro</span>
            <Route className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-3xl font-extrabold text-sky-400 mt-2">
            {stats.averageCostPerKm > 0 ? `R$ ${stats.averageCostPerKm.toFixed(2)}/km` : '--'}
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Quanto custa cada quilômetro que você roda
          </p>
        </div>

        {/* Card 3: Total Gasto */}
        <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium uppercase tracking-wider">
            <span>Total Gasto em Combustível</span>
            <DollarSign className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold text-amber-400 mt-2">
            {formatCurrency(stats.totalFuelSpent)}
          </div>
          <p className="text-xs text-slate-500 mt-2">
            {stats.totalLiters.toFixed(1)} Litros abastecidos no total
          </p>
        </div>

        {/* Card 4: Distância Total */}
        <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium uppercase tracking-wider">
            <span>Distância Monitorada</span>
            <TrendingUp className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-3xl font-extrabold text-purple-400 mt-2">
            {stats.totalKmTraveled > 0 ? `${stats.totalKmTraveled} km` : '--'}
          </div>
          <p className="text-xs text-slate-500 mt-2">
            {fuelLogs.length} abastecimento(s) registrado(s)
          </p>
        </div>
      </div>

      {/* Chart: Consumo por abastecimento */}
      {chartData.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
          <h3 className="text-base font-semibold text-white mb-4">Evolução do Consumo (km/L)</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 20, left: 10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.4} />
                <XAxis dataKey="data" stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={(val) => `${val} km/L`} />
                <Tooltip 
                  formatter={(val: any, name: string) => [name === 'kmPorLitro' ? `${val} km/L` : `R$ ${val}/km`, name === 'kmPorLitro' ? 'Autonomia' : 'Custo/KM']}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                />
                <Line type="monotone" dataKey="kmPorLitro" stroke="#10b981" strokeWidth={3} dot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Fuel Logs List */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">Histórico de Abastecimentos</h3>

        {fuelLogs.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <Fuel className="w-12 h-12 mx-auto text-slate-600 mb-3" />
            <p className="text-base font-medium text-slate-300">Nenhum abastecimento registrado ainda</p>
            <p className="text-xs text-slate-500 mt-1">
              Clique em "+ Novo Abastecimento" para registrar o primeiro hodômetro e começar a medir a média!
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="text-xs text-slate-400 uppercase bg-slate-800/60 border-b border-slate-700">
                <tr>
                  <th className="py-3 px-4">Data</th>
                  <th className="py-3 px-4">Hodômetro (KM)</th>
                  <th className="py-3 px-4">Distância</th>
                  <th className="py-3 px-4">Litros</th>
                  <th className="py-3 px-4">Total Pago</th>
                  <th className="py-3 px-4">Média (km/L)</th>
                  <th className="py-3 px-4">Custo/KM</th>
                  <th className="py-3 px-4 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {[...fuelLogs].reverse().map((log) => (
                  <tr key={log.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3.5 px-4 font-medium text-white">{log.date}</td>
                    <td className="py-3.5 px-4 font-semibold text-slate-200">{log.odometer_km.toLocaleString('pt-BR')} km</td>
                    <td className="py-3.5 px-4">
                      {log.km_traveled ? (
                        <span className="text-sky-400 font-medium">+{log.km_traveled} km</span>
                      ) : (
                        <span className="text-slate-500 text-xs">Ponto inicial</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">{log.liters} L</td>
                    <td className="py-3.5 px-4 font-bold text-amber-400">{formatCurrency(log.total_price)}</td>
                    <td className="py-3.5 px-4">
                      {log.km_per_liter ? (
                        <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          {log.km_per_liter} km/L
                        </span>
                      ) : (
                        <span className="text-slate-500 text-xs">--</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      {log.cost_per_km ? (
                        <span className="text-slate-300 font-medium">R$ {log.cost_per_km.toFixed(2)}/km</span>
                      ) : (
                        <span className="text-slate-500 text-xs">--</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => deleteFuelLog(log.id)}
                        className="text-slate-500 hover:text-rose-400 p-1 transition-colors"
                        title="Excluir abastecimento"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal: Novo Abastecimento */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Fuel className="w-5 h-5 text-amber-400" />
                <h3 className="text-lg font-bold text-white">Registrar Abastecimento</h3>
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
                  Quilometragem no Painel (Hodômetro Total)
                </label>
                <input
                  type="number"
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
                    step="0.01"
                    min="0"
                    placeholder="Ex: 10.5"
                    value={liters || ''}
                    onChange={(e) => handleLitersChange(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white font-semibold"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Valor Total Pago (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="Ex: 60.00"
                    value={totalPrice || ''}
                    onChange={(e) => handleTotalPriceChange(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-amber-400 font-bold"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Preço do Litro (R$/L)</label>
                <input
                  type="number"
                  step="0.001"
                  min="0"
                  placeholder="Ex: 5.89"
                  value={pricePerLiter || ''}
                  onChange={(e) => handlePricePerLiterChange(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-300"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Observações (Posto, etc.)</label>
                <input
                  type="text"
                  placeholder="Ex: Shell V-Power"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-300"
                />
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm text-slate-300 bg-slate-800 rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={odometerKm <= 0 || liters <= 0 || totalPrice <= 0}
                  className="px-5 py-2 text-sm font-semibold text-white bg-amber-500 hover:bg-amber-600 rounded-xl shadow-lg shadow-amber-500/20 disabled:opacity-50"
                >
                  Salvar Abastecimento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
