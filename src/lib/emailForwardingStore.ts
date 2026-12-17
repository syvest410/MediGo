import { EmailForwardingSettings, ForwardedEmailLog, Order, MonthlyInvoice } from '../types';

const SETTINGS_STORAGE_KEY = 'medigo_ceo_email_forwarding_settings';
const LOGS_STORAGE_KEY = 'medigo_ceo_email_forwarding_logs';

export const DEFAULT_EMAIL_SETTINGS: EmailForwardingSettings = {
  ceoEmail: '',
  ceoName: '',
  ccAccountingEmail: '',
  autoForwardCompletedOrders: false,
  autoForwardInvoices: false,
  attachTelemetryPdf: false,
  attachChainOfCustodyPdf: false,
  forwardingMode: 'INSTANT',
  digestTimeOfDay: '18:00',
  lastUpdated: new Date().toISOString()
};

export const INITIAL_FORWARDED_LOGS: ForwardedEmailLog[] = [];

export class EmailForwardingStore {
  private settings: EmailForwardingSettings;
  private logs: ForwardedEmailLog[];

  constructor() {
    this.settings = this.loadSettings();
    this.logs = this.loadLogs();
  }

  private loadSettings(): EmailForwardingSettings {
    try {
      const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Could not load email settings from localStorage:', e);
    }
    return DEFAULT_EMAIL_SETTINGS;
  }

  private loadLogs(): ForwardedEmailLog[] {
    try {
      const saved = localStorage.getItem(LOGS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Could not load email logs from localStorage:', e);
    }
    return INITIAL_FORWARDED_LOGS;
  }

  public getSettings(): EmailForwardingSettings {
    return { ...this.settings };
  }

  public updateSettings(newSettings: Partial<EmailForwardingSettings>): EmailForwardingSettings {
    this.settings = {
      ...this.settings,
      ...newSettings,
      lastUpdated: new Date().toISOString()
    };
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(this.settings));
    } catch (e) {
      console.error('Failed to save email settings:', e);
    }
    return { ...this.settings };
  }

  public getLogs(): ForwardedEmailLog[] {
    return [...this.logs];
  }

  public addLog(log: Omit<ForwardedEmailLog, 'id' | 'sentAt'>): ForwardedEmailLog {
    const fullLog: ForwardedEmailLog = {
      ...log,
      id: `FWD-${Date.now()}`,
      sentAt: new Date().toISOString()
    };
    this.logs = [fullLog, ...this.logs];
    try {
      localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(this.logs));
    } catch (e) {
      console.error('Failed to save email log:', e);
    }
    return fullLog;
  }

  public triggerOrderCompletedForwarding(_order: Order): ForwardedEmailLog | null {
    // No provider is connected; never create a local record that implies delivery.
    return null;
  }

  public triggerInvoiceForwarding(_invoice: MonthlyInvoice): ForwardedEmailLog | null {
    // No provider is connected; never create a local record that implies delivery.
    return null;
  }

  public sendTestEmail(_targetEmailOverride?: string): never {
    throw new Error('EMAIL_PROVIDER_NOT_CONFIGURED: No email was sent.');
  }
}

export const emailForwardingStore = new EmailForwardingStore();
