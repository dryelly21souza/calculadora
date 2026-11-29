import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { MotoConfig, MotoInstallment, FuelLog, MaintenanceLog } from '../types/moto';
import { supabase } from '../lib/supabase';

const CONFIG_STORAGE_KEY = 'moto_config_v1';
const INSTALLMENTS_STORAGE_KEY = 'moto_installments_v1';
const FUEL_LOGS_STORAGE_KEY = 'moto_fuel_logs_v1';
const MAINTENANCE_LOGS_STORAGE_KEY = 'moto_maintenance_v1';
const CLOUD_SYNC_KEY = 'MOTO_CLOUD_SYNC';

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
      if (stored) return JSON.parse(stored);
    } catch {}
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

  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing' | 'error'>('synced');
  const [isCloudLoaded, setIsCloudLoaded] = useState(false);
  const isIncomingRemoteUpdate = useRef(false);
  const syncTimeoutRef = useRef<any>(null);

  // Sync to local storage immediately
  useEffect(() => {
    try {
      localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
    } catch (e) {
      console.error(e);
    }
  }, [config]);

  useEffect(() => {
    try {
      localStorage.setItem(INSTALLMENTS_STORAGE_KEY, JSON.stringify(installments));
    } catch (e) {
      console.error(e);
    }
  }, [installments]);

  useEffect(() => {
    try {
      localStorage.setItem(FUEL_LOGS_STORAGE_KEY, JSON.stringify(fuelLogs));
    } catch (e) {
      console.error(e);
    }
  }, [fuelLogs]);

  useEffect(() => {
    try {
      localStorage.setItem(MAINTENANCE_LOGS_STORAGE_KEY, JSON.stringify(maintenanceLogs));
    } catch (e) {
      console.error(e);
    }
  }, [maintenanceLogs]);

  // Push state to Supabase
  const pushToCloud = useCallback(async (
    cfg: MotoConfig, 
    insts: MotoInstallment[], 
    fLogs: FuelLog[], 
    mLogs: MaintenanceLog[]
  ) => {
    if (isIncomingRemoteUpdate.current) return;
    setSyncStatus('syncing');

    try {
      const extraPayload = {
        config: cfg,
        fuelLogs: fLogs,
        maintenanceLogs: mLogs,
        updatedAt: new Date().toISOString(),
      };

      const payload = {
        reference_month: CLOUD_SYNC_KEY,
        vehicle_name: cfg.vehicle_name,
        vehicle_total_installments: cfg.total_installments,
        financing: cfg.nominal_installment_value,
        vehicle_due_day: cfg.due_day,
        installments_detail: insts,
        notes: JSON.stringify(extraPayload),
        base_salary: 0,
        advance_payment: 0,
        ot60_days: 0,
        ot110_days: 0,
        ot60_value: 0,
        ot110_value: 0,
        gross_salary: 0,
        inss_deduction: 0,
        fixed_deductions: 0,
        fgts_value: 0,
        net_salary: 0,
        second_payment: 0,
      };

      // Check if row exists
      const { data: existing } = await supabase
        .from('salary_calculations')
        .select('id')
        .eq('reference_month', CLOUD_SYNC_KEY)
        .limit(1);

      if (existing && existing.length > 0) {
        await supabase
          .from('salary_calculations')
          .update(payload)
          .eq('reference_month', CLOUD_SYNC_KEY);
      } else {
        await supabase
          .from('salary_calculations')
          .insert([payload]);
      }

      setSyncStatus('synced');
    } catch (err) {
      console.error('Error syncing to Supabase:', err);
      setSyncStatus('error');
    }
  }, []);

  // Debounced cloud save
  const triggerCloudSync = useCallback((
    newCfg: MotoConfig,
    newInsts: MotoInstallment[],
    newFLogs: FuelLog[],
    newMLogs: MaintenanceLog[]
  ) => {
    if (syncTimeoutRef.current) clearTimeout(syncTimeoutRef.current);
    syncTimeoutRef.current = setTimeout(() => {
      pushToCloud(newCfg, newInsts, newFLogs, newMLogs);
    }, 600);
  }, [pushToCloud]);

  // Initial load and Realtime setup
  useEffect(() => {
    let channel: any = null;

    const pullFromCloud = async () => {
      setSyncStatus('syncing');
      try {
        const { data, error } = await supabase
          .from('salary_calculations')
          .select('*')
          .eq('reference_month', CLOUD_SYNC_KEY)
          .limit(1);

        if (error) throw error;

        if (data && data.length > 0) {
          const row = data[0];
          let extra: any = {};
          if (row.notes) {
            try {
              extra = JSON.parse(row.notes);
            } catch {}
          }

          isIncomingRemoteUpdate.current = true;
          if (extra.config) setConfig(extra.config);
          if (Array.isArray(row.installments_detail) && row.installments_detail.length > 0) {
            setInstallments(row.installments_detail);
          }
          if (Array.isArray(extra.fuelLogs)) setFuelLogs(extra.fuelLogs);
          if (Array.isArray(extra.maintenanceLogs)) setMaintenanceLogs(extra.maintenanceLogs);

          setTimeout(() => {
            isIncomingRemoteUpdate.current = false;
          }, 400);
        } else {
          // Cloud empty, push initial local data
          await pushToCloud(config, installments, fuelLogs, maintenanceLogs);
        }
        setSyncStatus('synced');
      } catch (e) {
        console.error('Failed to load from cloud:', e);
        setSyncStatus('error');
      } finally {
        setIsCloudLoaded(true);
      }
    };

    pullFromCloud();

    // Setup Supabase Realtime Channel
    try {
      channel = supabase
        .channel('realtime_moto_sync')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'salary_calculations',
            filter: `reference_month=eq.${CLOUD_SYNC_KEY}`,
          },
          (payload: any) => {
            const newRecord = payload.new;
            if (!newRecord) return;

            let extra: any = {};
            if (newRecord.notes) {
              try {
                extra = JSON.parse(newRecord.notes);
              } catch {}
            }

            isIncomingRemoteUpdate.current = true;
            if (extra.config) setConfig(extra.config);
            if (Array.isArray(newRecord.installments_detail)) {
              setInstallments(newRecord.installments_detail);
            }
            if (Array.isArray(extra.fuelLogs)) setFuelLogs(extra.fuelLogs);
            if (Array.isArray(extra.maintenanceLogs)) setMaintenanceLogs(extra.maintenanceLogs);

            setTimeout(() => {
              isIncomingRemoteUpdate.current = false;
            }, 400);

            setSyncStatus('synced');
          }
        )
        .subscribe();
    } catch (e) {
      console.error('Error connecting realtime:', e);
    }

    return () => {
      if (channel) supabase.removeChannel(channel);
    };
  }, []);

  // Update Config
  const updateConfig = useCallback((newConfig: Partial<MotoConfig>) => {
    setConfig(prev => {
      const updated = { ...prev, ...newConfig };
      triggerCloudSync(updated, installments, fuelLogs, maintenanceLogs);
      return updated;
    });
  }, [installments, fuelLogs, maintenanceLogs, triggerCloudSync]);

  // Reset or regenerate installments
  const regenerateInstallments = useCallback((newConfig: MotoConfig) => {
    setConfig(newConfig);
    const generated = generateInitialInstallments(newConfig);
    setInstallments(generated);
    triggerCloudSync(newConfig, generated, fuelLogs, maintenanceLogs);
  }, [fuelLogs, maintenanceLogs, triggerCloudSync]);

  // Update a single installment
  const updateInstallment = useCallback((installmentNumber: number, updates: Partial<MotoInstallment>) => {
    setInstallments(prev => {
      const updatedList = prev.map(inst => {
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
      });

      triggerCloudSync(config, updatedList, fuelLogs, maintenanceLogs);
      return updatedList;
    });
  }, [config, fuelLogs, maintenanceLogs, triggerCloudSync]);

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

    setInstallments(prev => {
      const updatedList = prev.map(inst => {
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
      });

      triggerCloudSync(config, updatedList, fuelLogs, maintenanceLogs);
      return updatedList;
    });
  }, [config, fuelLogs, maintenanceLogs, triggerCloudSync]);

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
      triggerCloudSync(config, installments, all, maintenanceLogs);
      return all;
    });
  }, [config, installments, maintenanceLogs, triggerCloudSync]);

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
      triggerCloudSync(config, installments, filtered, maintenanceLogs);
      return filtered;
    });
  }, [config, installments, maintenanceLogs, triggerCloudSync]);

  // Add Maintenance Log
  const addMaintenanceLog = useCallback((logData: Omit<MaintenanceLog, 'id'>) => {
    const newLog: MaintenanceLog = {
      ...logData,
      id: crypto.randomUUID(),
    };
    setMaintenanceLogs(prev => {
      const updated = [newLog, ...prev];
      triggerCloudSync(config, installments, fuelLogs, updated);
      return updated;
    });
  }, [config, installments, fuelLogs, triggerCloudSync]);

  // Delete Maintenance Log
  const deleteMaintenanceLog = useCallback((id: string) => {
    setMaintenanceLogs(prev => {
      const updated = prev.filter(m => m.id !== id);
      triggerCloudSync(config, installments, fuelLogs, updated);
      return updated;
    });
  }, [config, installments, fuelLogs, triggerCloudSync]);

  // Manual Force Sync
  const forceSync = useCallback(() => {
    pushToCloud(config, installments, fuelLogs, maintenanceLogs);
  }, [config, installments, fuelLogs, maintenanceLogs, pushToCloud]);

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
    syncStatus,
    forceSync,
  };
}
