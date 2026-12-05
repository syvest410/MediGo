// MediGo operational settings and local UI state. No demo users, facilities or shipments are seeded.

import { BaseTariffSettings, OperationalMode, VacationWindow, SubcontractorEmergencyLog } from '../types';
import { DEFAULT_TARIFF_SETTINGS } from './billingEngine';


import { BaseTariffSettings, OperationalMode, VacationWindow, SubcontractorEmergencyLog } from '../types';
import { DEFAULT_TARIFF_SETTINGS } from './billingEngine';

let currentTariffSettings: BaseTariffSettings = { ...DEFAULT_TARIFF_SETTINGS };
let currentOperationalMode: OperationalMode = 'SOLO';

let vacationWindows: VacationWindow[] = [];

let subcontractorEmergencyLogs: SubcontractorEmergencyLog[] = [];

export function getTariffSettings(): BaseTariffSettings {
  return currentTariffSettings;
}

export function updateTariffSettings(newSettings: Partial<BaseTariffSettings>): BaseTariffSettings {
  currentTariffSettings = { ...currentTariffSettings, ...newSettings };
  return currentTariffSettings;
}

export function getOperationalMode(): OperationalMode {
  return currentOperationalMode;
}

export function setOperationalMode(mode: OperationalMode): OperationalMode {
  currentOperationalMode = mode;
  return currentOperationalMode;
}

export function getVacationWindows(): VacationWindow[] {
  return vacationWindows;
}

export function addVacationWindow(win: Omit<VacationWindow, 'id'>): VacationWindow {
  const newWin: VacationWindow = {
    ...win,
    id: `VAC-${Date.now().toString().slice(-6)}`
  };
  vacationWindows.push(newWin);
  return newWin;
}

export function deleteVacationWindow(id: string): void {
  vacationWindows = vacationWindows.filter(v => v.id !== id);
}

export function isCurrentlyInVacationWindow(checkDateStr?: string): { inVacation: boolean; activeWindow?: VacationWindow } {
  const checkTime = checkDateStr ? new Date(checkDateStr).getTime() : Date.now();
  
  for (const win of vacationWindows) {
    const start = new Date(win.startDate).getTime();
    const end = new Date(win.endDate).getTime() + (86400000 - 1); // include full end day
    if (checkTime >= start && checkTime <= end) {
      return { inVacation: true, activeWindow: win };
    }
  }
  return { inVacation: false };
}

export function getSubcontractorLogs(): SubcontractorEmergencyLog[] {
  return subcontractorEmergencyLogs;
}

export function logSubcontractorEmergency(log: Omit<SubcontractorEmergencyLog, 'id' | 'createdAt'>): SubcontractorEmergencyLog {
  const entry: SubcontractorEmergencyLog = {
    ...log,
    id: `SUB-EMG-${Date.now().toString().slice(-6)}`,
    createdAt: new Date().toISOString()
  };
  subcontractorEmergencyLogs.unshift(entry);
  return entry;
}

