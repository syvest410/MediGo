// Legacy local queue compatibility only. MediGo does not capture or replay operational custody events offline.
import { PendingOfflineAction } from '../types';

const QUEUE_STORAGE_KEY = 'biodispatch_offline_queue_v1';

export class OfflineQueueManager {
  private static instance: OfflineQueueManager;
  private queue: PendingOfflineAction[] = [];
  private listeners: Array<() => void> = [];

  private constructor() {
    this.loadQueue();
  }

  public static getInstance(): OfflineQueueManager {
    if (!OfflineQueueManager.instance) OfflineQueueManager.instance = new OfflineQueueManager();
    return OfflineQueueManager.instance;
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => { this.listeners = this.listeners.filter(current => current !== listener); };
  }

  private notify(): void {
    this.listeners.forEach(listener => listener());
  }

  /** Force-offline simulation is deliberately disabled in the pre-launch build. */
  public isForceOffline(): boolean {
    return false;
  }

  public isOnline(): boolean {
    return typeof navigator === 'undefined' ? true : navigator.onLine;
  }

  private loadQueue(): void {
    try {
      if (typeof localStorage !== 'undefined') {
        const saved = localStorage.getItem(QUEUE_STORAGE_KEY);
        const parsed = saved ? JSON.parse(saved) : [];
        this.queue = Array.isArray(parsed) ? parsed : [];
      }
    } catch (error) {
      console.warn('Legacy offline queue could not be read. It was not replayed.');
      this.queue = [];
    }
  }

  public getQueue(): PendingOfflineAction[] {
    return [...this.queue];
  }

  public getPendingCount(): number {
    return this.queue.length;
  }

  /** New offline custody capture is rejected; there is no local persistence of shipment actions. */
  public enqueueAction(
    _orderId: string,
    _actionType: PendingOfflineAction['actionType'],
    _payload: any,
    _coords: { lat: number; lng: number },
  ): never {
    throw new Error('OFFLINE_CUSTODY_DISABLED: shipment events must not be stored in a browser queue.');
  }

  /** Legacy entries are never uploaded, either automatically or manually. */
  public async syncQueue(): Promise<{ syncedCount: number; errors: string[] }> {
    return {
      syncedCount: 0,
      errors: ['Legacy browser entries are not transmitted. Review and clear them locally only after deciding they are no longer required.'],
    };
  }

  /** Explicitly clears legacy entries on this device after the operator has reviewed them. */
  public clearQueue(): void {
    this.queue = [];
    try {
      if (typeof localStorage !== 'undefined') localStorage.removeItem(QUEUE_STORAGE_KEY);
    } catch {
      console.warn('Legacy browser queue could not be removed from local storage.');
    }
    this.notify();
  }
}

export const offlineQueue = OfflineQueueManager.getInstance();
