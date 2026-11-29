import { useState, useEffect, useMemo, useCallback } from 'react';
import { MotoConfig, MotoInstallment, FuelLog, MaintenanceLog } from '../types/moto';

const CONFIG_STORAGE_KEY = 'moto_config_v1';
const INSTALLMENTS_STORAGE_KEY = 'moto_installments_v1';
const FUEL_LOGS_STORAGE_KEY = 'moto_fuel_logs_v1';
const MAINTENANCE_LOGS_STORAGE_KEY = 'moto_maintenance_v1';

const DEFAULT_CONFIG: MotoConfig = {
  vehicle_name: 'Minha Moto',
  total_installments: 48,
  nominal_installment_value: 450,
  due_day: 10,
  start_date: new Date().toISOString().substring(0, 7),
};

function generateInitialInstallments(config: MotoConfig): MotoInstallment[] {
  const installments: MotoInstallment[] = [];
  const [startYearStr, startMonthStr] = config.start_date.split('-');
  const startYear = parseInt(startYearStr) || new Date().getFullYear();
  const startMonth = parseInt(startMonthStr) || (new Date().getMonth() + 1);

  for (let i = 1; i <= config.total_installments; i++) {
    const monthOffset = i - 1;
    const targetMonth = ((startMonth - 1 + monthOffset) % 12) + 1;
    const targetYear = startYear + Math.floor((startMonth - 1 + monthOffset) / 12);
    const dueDateStr = `${targetYear}-${String(targetMonth).padStart(2, '0')}-${String(config.due_day).padStart(2, '0')}`;

    installments.push({
      number: i,
      due_date: dueDateStr,
      nominal_value: config.nominal_installment_value,
      status: 'pending',
      discount: 0,
    });
  }
  return installments;
}

export function useMotoData() {
  const [config, setConfig] = useState<MotoConfig>(() => {
    try {
      const stored = localStorage.getItem(CONFIG_STORAGE_KEY);
      return stored ? JSON.parse(stored) : DEFAULT_CONFIG;
    } catch {
      return DEFAULT_CONFIG;
    }
  });

  const [installments, setInstallments] = useState<MotoInstallment[]>(() => {
    try {
      const stored = localStorage.getItem(INSTALLMENTS_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {
      // fallback
    }
    return generateInitialInstallments(DEFAULT_CONFIG);
  });

  const [fuelLogs, setFuelLogs] = useState<FuelLog[]>(() => {
    try {
      const stored = localStorage.getItem(FUEL_LOGS_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [maintenanceLogs, setMaintenanceLogs] = useState<MaintenanceLog[]>(() => {
    try {
      const stored = localStorage.getItem(MAINTENANCE_LOGS_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Save changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
    } catch (e) {
      console.error('Error saving config', e);
    }
  }, [config]);

  useEffect(() => {
    try {
      localStorage.setItem(INSTALLMENTS_STORAGE_KEY, JSON.stringify(installments));
    } catch (e) {
      console.error('Error saving installments', e);
    }
  }, [installments]);

  useEffect(() => {
    try {
      localStorage.setItem(FUEL_LOGS_STORAGE_KEY, JSON.stringify(fuelLogs));
    } catch (e) {
      console.error('Error saving fuel logs', e);
    }
  }, [fuelLogs]);

  useEffect(() => {
    try {
      localStorage.setItem(MAINTENANCE_LOGS_STORAGE_KEY, JSON.stringify(maintenanceLogs));
    } catch (e) {
      console.error('Error saving maintenance logs', e);
    }
  }, [maintenanceLogs]);

  // Update Config
  const updateConfig = useCallback((newConfig: Partial<MotoConfig>) => {
    setConfig(prev => {
      const updated = { ...prev, ...newConfig };
      return updated;
    });
  }, []);

  // Reset or regenerate installments
  const regenerateInstallments = useCallback((newConfig: MotoConfig) => {
    setConfig(newConfig);
    const generated = generateInitialInstallments(newConfig);
    setInstallments(generated);
  }, []);

  // Update a single installment
  const updateInstallment = useCallback((installmentNumber: number, updates: Partial<MotoInstallment>) => {
    setInstallments(prev => prev.map(inst => {
      if (inst.number !== installmentNumber) return inst;
      const updated = { ...inst, ...updates };

      if (updated.paid_value !== undefined && updated.paid_value !== null && updated.paid_value > 0) {
        updated.discount = Math.max(0, updated.nominal_value - updated.paid_value);
      } else if (updated.status === 'pending') {
        updated.discount = 0;
        updated.paid_value = undefined;
        updated.paid_date = undefined;
      }
      return updated;
    }));
  }, []);

  // Register an amortization
  const registerAmortization = useCallback((
    targetNumbers: number[],
    totalAmountPaid: number,
    paymentDate: string,
    type: 'anticipated' | 'amortized',
    notes?: string
  ) => {
    if (targetNumbers.length === 0) return;
    const splitPaid = totalAmountPaid / targetNumbers.length;

    setInstallments(prev => prev.map(inst => {
      if (!targetNumbers.includes(inst.number)) return inst;
      const paidVal = Number(splitPaid.toFixed(2));
      const disc = Math.max(0, inst.nominal_value - paidVal);

      return {
        ...inst,
        status: type,
        paid_value: paidVal,
        paid_date: paymentDate,
        discount: disc,
        notes: notes || (type === 'amortized' ? 'Amortização extraordinária' : 'Antecipação com desconto'),
      };
    }));
  }, []);

  // Add Fuel Log
  const addFuelLog = useCallback((logData: Omit<FuelLog, 'id' | 'km_traveled' | 'km_per_liter' | 'cost_per_km'>) => {
    const newLog: FuelLog = {
      ...logData,
      id: crypto.randomUUID(),
    };

    setFuelLogs(prev => {
      const all = [...prev, newLog].sort((a, b) => a.odometer_km - b.odometer_km);
      for (let i = 0; i < all.length; i++) {
        if (i > 0) {
          const prevLog = all[i - 1];
          const dist = all[i].odometer_km - prevLog.odometer_km;
          if (dist > 0 && all[i].liters > 0) {
            all[i].km_traveled = dist;
            all[i].km_per_liter = Number((dist / all[i].liters).toFixed(2));
            all[i].cost_per_km = Number((all[i].total_price / dist).toFixed(3));
          }
        }
      }
      return all;
    });
  }, []);

  // Delete fuel log
  const deleteFuelLog = useCallback((id: string) => {
    setFuelLogs(prev => {
      const filtered = prev.filter(l => l.id !== id).sort((a, b) => a.odometer_km - b.odometer_km);
      for (let i = 0; i < filtered.length; i++) {
        if (i === 0) {
          filtered[i].km_traveled = undefined;
          filtered[i].km_per_liter = undefined;
          filtered[i].cost_per_km = undefined;
        } else {
          const prevLog = filtered[i - 1];
          const dist = filtered[i].odometer_km - prevLog.odometer_km;
          if (dist > 0 && filtered[i].liters > 0) {
            filtered[i].km_traveled = dist;
            filtered[i].km_per_liter = Number((dist / filtered[i].liters).toFixed(2));
            filtered[i].cost_per_km = Number((filtered[i].total_price / dist).toFixed(3));
          }
        }
      }
      return filtered;
    });
  }, []);

  // Add Maintenance Log
  const addMaintenanceLog = useCallback((logData: Omit<MaintenanceLog, 'id'>) => {
    const newLog: MaintenanceLog = {
      ...logData,
      id: crypto.randomUUID(),
    };
    setMaintenanceLogs(prev => [newLog, ...prev]);
  }, []);

  // Delete Maintenance Log
  const deleteMaintenanceLog = useCallback((id: string) => {
    setMaintenanceLogs(prev => prev.filter(m => m.id !== id));
  }, []);

  // Financing & Operations Calculations
  const stats = useMemo(() => {
    const totalOriginalCost = installments.reduce((acc, i) => acc + i.nominal_value, 0);
    const paidInstallments = installments.filter(i => i.status !== 'pending');
    const pendingInstallments = installments.filter(i => i.status === 'pending');

    const totalRealPaid = paidInstallments.reduce((acc, i) => acc + (i.paid_value || i.nominal_value), 0);
    const totalDiscounts = paidInstallments.reduce((acc, i) => acc + (i.discount || 0), 0);

    const remainingNominal = pendingInstallments.reduce((acc, i) => acc + i.nominal_value, 0);
    const estimatedFinalCost = totalRealPaid + remainingNominal;

    const percentPaid = installments.length > 0
      ? Math.round((paidInstallments.length / installments.length) * 100)
      : 0;

    // Fuel Stats
    const totalFuelSpent = fuelLogs.reduce((acc, l) => acc + l.total_price, 0);
    const totalLiters = fuelLogs.reduce((acc, l) => acc + l.liters, 0);
    
    let totalKmTraveled = 0;
    if (fuelLogs.length >= 2) {
      const sorted = [...fuelLogs].sort((a, b) => a.odometer_km - b.odometer_km);
      totalKmTraveled = sorted[sorted.length - 1].odometer_km - sorted[0].odometer_km;
    }

    const logsWithConsumption = fuelLogs.filter(l => l.km_per_liter && l.km_per_liter > 0);
    const averageKmPerLiter = logsWithConsumption.length > 0
      ? Number((logsWithConsumption.reduce((acc, l) => acc + (l.km_per_liter || 0), 0) / logsWithConsumption.length).toFixed(1))
      : 0;

    const averageCostPerKm = totalKmTraveled > 0 && totalFuelSpent > 0
      ? Number((totalFuelSpent / totalKmTraveled).toFixed(2))
      : 0;

    // Maintenance Stats
    const totalMaintenanceSpent = maintenanceLogs.reduce((acc, m) => acc + m.cost, 0);
    const totalMotorcycleCost = totalRealPaid + totalFuelSpent + totalMaintenanceSpent;

    return {
      totalOriginalCost,
      totalRealPaid,
      totalDiscounts,
      remainingNominal,
      estimatedFinalCost,
      paidCount: paidInstallments.length,
      pendingCount: pendingInstallments.length,
      percentPaid,
      totalFuelSpent,
      totalLiters,
      totalKmTraveled,
      averageKmPerLiter,
      averageCostPerKm,
      totalMaintenanceSpent,
      maintenanceCount: maintenanceLogs.length,
      totalMotorcycleCost,
    };
  }, [installments, fuelLogs, maintenanceLogs]);

  return {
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
  };
}
