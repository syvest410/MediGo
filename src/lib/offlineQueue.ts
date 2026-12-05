// Offline Queue Manager for Medical Driver Resilience (Basements & Blindspots)

import { PendingOfflineAction } from '../types';
import { apiFetch, getMemoryToken, refreshSession, parseJsonSafe } from './apiFetch';

const QUEUE_STORAGE_KEY = 'biodispatch_offline_queue_v1';
const SIMULATED_OFFLINE_KEY = 'biodispatch_force_offline';

export class OfflineQueueManager {
  private static instance: OfflineQueueManager;
  private queue: PendingOfflineAction[] = [];
  private listeners: Array<() => void> = [];
  private isProcessing = false;

  private constructor() {
    this.loadQueue();
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => this.syncQueue());
    }
  }

  public static getInstance(): OfflineQueueManager {
    if (!OfflineQueueManager.instance) {
      OfflineQueueManager.instance = new OfflineQueueManager();
    }
    return OfflineQueueManager.instance;
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach(l => l());
  }

  public isForceOffline(): boolean {
    if (typeof localStorage === 'undefined') return false;
    return localStorage.getItem(SIMULATED_OFFLINE_KEY) === 'true';
  }

  public setForceOffline(offline: boolean) {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(SIMULATED_OFFLINE_KEY, offline ? 'true' : 'false');
    }
    this.notify();
    if (!offline && this.isOnline()) {
      this.syncQueue();
    }
  }

  public isOnline(): boolean {
    if (typeof navigator === 'undefined') return true;
    if (this.isForceOffline()) return false;
    return navigator.onLine;
  }

  private loadQueue() {
    try {
      if (typeof localStorage !== 'undefined') {
        const data = localStorage.getItem(QUEUE_STORAGE_KEY);
        if (data) {
          this.queue = JSON.parse(data);
        }
      }
    } catch (e) {
      console.error('Failed to load offline queue:', e);
      this.queue = [];
    }
  }

  private saveQueue() {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(this.queue));
      }
    } catch (e) {
      console.error('Failed to save offline queue:', e);
    }
    this.notify();
  }

  public enqueueAction(
    orderId: string,
    actionType: PendingOfflineAction['actionType'],
    payload: any,
    coords: { lat: number; lng: number }
  ): PendingOfflineAction {
    const nowIso = new Date().toISOString();
    const action: PendingOfflineAction = {
      id: `OFFLINE-ACT-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      orderId,
      actionType,
      payload,
      timestamp: nowIso,
      clientRecordedAt: nowIso,
      gpsLatitude: coords.lat,
      gpsLongitude: coords.lng,
      deviceId: 'MOB-GER-DRIVER-APP-09',
      retryCount: 0
    };

    this.queue.push(action);
    this.saveQueue();

    // If online, attempt immediate flush
    if (this.isOnline()) {
      this.syncQueue();
    }

    return action;
  }

  public getQueue(): PendingOfflineAction[] {
    return [...this.queue];
  }

  public getPendingCount(): number {
    return this.queue.length;
  }

  public async syncQueue(): Promise<{ syncedCount: number; errors: string[] }> {
    // Shipment custody events are not safe to persist in browser localStorage and replay later.
    // Keep any legacy queue visible for manual review, but never transmit it automatically.
    return {
      syncedCount: 0,
      errors: ['Automatische Offline-Synchronisierung ist deaktiviert. Ausstehende Einträge müssen manuell geprüft und serverseitig abgeglichen werden.'],
    };
  }

  public clearQueue() {
    this.queue = [];
    this.saveQueue();
  }
}

export const offlineQueue = OfflineQueueManager.getInstance();
