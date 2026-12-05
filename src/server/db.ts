import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { User, Order, AuditLog, TemperatureTelemetry, Role, CreateUserPayload, Organization, LoginAttemptRecord, RefreshTokenRecord } from '../types';
import { INITIAL_ORDERS } from '../lib/db';
import { getSupabase, checkSupabaseStatus, verifySupabaseTables, SupabaseDetailedStatus } from './supabase';

export interface StoredUser extends User {
  passwordHash: string;
  mustChangePassword?: boolean;
  tokenVersion?: number;
}

const IS_PRODUCTION_RUNTIME = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
const ALLOW_DEMO_DATA = !IS_PRODUCTION_RUNTIME && process.env.ALLOW_DEMO_DATA === 'true';
const EXISTING_PRODUCTION_DATA_REVIEWED = process.env.MEDIGO_EXISTING_DATA_REVIEWED === 'true';
const isVercel = Boolean(process.env.VERCEL);
const DATA_DIR = isVercel ? path.join('/tmp', 'data') : path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'medigo_store.json');

interface SeedAccountConfig {
  id: string;
  email: string;
  name: string;
  role: Role;
  phone?: string;
  organization?: string;
  facilityType?: 'HQ' | 'COURIER' | 'CLINIC' | 'LABORATORY';
  contractNumber?: string;
  facilityAddress?: string;
  vehicleRegNumber?: string;
  envVar: string;
  createdAt: string;
}

const SEED_CONFIGS: SeedAccountConfig[] = [
  {
    id: 'USR-ADMIN-01',
    email: 'nsansvester89@gmail.com',
    name: 'Admin (nsansvester89)',
    role: 'ADMIN',
    phone: '+49 170 0000000',
    organization: 'BioDispatch / MediGo Zentrale',
    facilityType: 'HQ',
    envVar: 'SEED_ADMIN_PASSWORD',
    createdAt: new Date('2026-01-01T08:00:00Z').toISOString(),
  },
  {
    id: 'USR-DISPATCHER-01',
    email: 'dispatch@medigo-hessen.de',
    name: 'Katrin Weber (Dispatch Zentrale Wiesbaden)',
    role: 'DISPATCHER',
    phone: '+49 611 9882 100',
    organization: 'MediGo Hauptstandort & Dispatch Zentrale (Wiesbaden)',
    facilityType: 'HQ',
    envVar: 'SEED_DISPATCHER_PASSWORD',
    createdAt: new Date('2026-01-01T08:00:00Z').toISOString(),
  },
  {
    id: 'USR-DRIVER-01',
    email: 'hans.schmidt@medigo-hessen.de',
    name: 'Hans Schmidt (MediGo Kurier WI-MG 7741)',
    role: 'DRIVER',
    phone: '+49 171 9882310',
    organization: 'MediGo Wiesbaden Fleet & Hessen Express Logistics',
    vehicleRegNumber: 'F-MG 7741 (Thermo Van)',
    facilityType: 'COURIER',
    envVar: 'SEED_DRIVER_PASSWORD',
    createdAt: new Date('2026-01-05T08:00:00Z').toISOString(),
  },
  {
    id: 'USR-CLINIC-01',
    email: 'probeneingang@kgu.de',
    name: 'Dr. Martin Hoffmann',
    role: 'CLIENT_CLINIC',
    phone: '+49 69 6301 0',
    organization: 'Universitätsklinikum Frankfurt am Main (Hessen)',
    contractNumber: 'CTR-2026-UKF-HE-01',
    facilityType: 'CLINIC',
    facilityAddress: 'Theodor-Stern-Kai 7, 60590 Frankfurt am Main, Hessen',
    envVar: 'SEED_CLINIC_PASSWORD',
    createdAt: new Date('2026-01-10T08:00:00Z').toISOString(),
  },
  {
    id: 'USR-LAB-01',
    email: 'empfang@synlab-hessen.de',
    name: 'Sabine Neumann (Laborleitung)',
    role: 'LAB_STAFF',
    phone: '+49 69 7000 88',
    organization: 'Synlab Medizinisches Versorgungszentrum Frankfurt-Hessen',
    contractNumber: 'CTR-2026-SYNLAB-04',
    facilityType: 'LABORATORY',
    facilityAddress: 'Paul-Ehrlich-Straße 51, 60596 Frankfurt am Main',
    envVar: 'SEED_LAB_PASSWORD',
    createdAt: new Date('2026-01-12T08:00:00Z').toISOString(),
  },
];

/**
 * Generates initial seed accounts without storing hardcoded password literals in source.
 * In production: accounts without env passwords are not created.
 * In development/test: secure random 20-character passwords are generated, logged once, and never persisted plaintext.
 */
export function generateSeedUsers(): StoredUser[] {
  const isProd = process.env.NODE_ENV === 'production';
  const seeds: StoredUser[] = [];

  for (const cfg of SEED_CONFIGS) {
    const envPassword = process.env[cfg.envVar];
    let passwordPlaintext: string | null = null;

    if (envPassword && envPassword.trim()) {
      passwordPlaintext = envPassword.trim();
    } else if (isProd) {
      console.warn(`[Security Notice] Seed account for ${cfg.email} was omitted in production because ${cfg.envVar} is not set.`);
      continue;
    } else {
      // In development/test, generate random 20-char password and print once
      const generated = crypto.randomBytes(15).toString('base64url').slice(0, 20);
      console.log(`[SECURITY SEED] Generated random initial password for ${cfg.email}: ${generated}`);
      passwordPlaintext = generated;
    }

    if (passwordPlaintext) {
      const salt = bcrypt.genSaltSync(12);
      const passwordHash = bcrypt.hashSync(passwordPlaintext, salt);

      seeds.push({
        id: cfg.id,
        email: cfg.email,
        name: cfg.name,
        role: cfg.role,
        phone: cfg.phone,
        organization: cfg.organization,
        contractNumber: cfg.contractNumber,
        facilityType: cfg.facilityType,
        facilityAddress: cfg.facilityAddress,
        vehicleRegNumber: cfg.vehicleRegNumber,
        active: true,
        mustChangePassword: true,
        tokenVersion: 0,
        passwordHash,
        createdAt: cfg.createdAt,
      });
    }
  }

  return seeds;
}

const SEED_ORGANIZATIONS: Organization[] = [
  {
    id: 'ORG-UKF-01',
    name: 'Universitätsklinikum Frankfurt am Main',
    type: 'HOSPITAL',
    contractNumber: 'CTR-2026-UKF-HE-01',
    addressStreet: 'Theodor-Stern-Kai 7',
    postalCode: '60590',
    city: 'Frankfurt am Main',
    state: 'HE',
    contactPhone: '+49 69 6301 5120',
    contactEmail: 'probeneingang@kgu.de',
    active: true,
  },
  {
    id: 'ORG-SYNLAB-01',
    name: 'Biosammlungszentrum Hessen - Synlab MVZ',
    type: 'LABORATORY',
    contractNumber: 'CTR-2026-SYNLAB-04',
    addressStreet: 'Paul-Ehrlich-Straße 51',
    postalCode: '60596',
    city: 'Frankfurt am Main',
    state: 'HE',
    contactPhone: '+49 69 7000 881',
    contactEmail: 'empfang@synlab-hessen.de',
    active: true,
  },
  {
    id: 'ORG-UKGM-01',
    name: 'Universitätsklinikum Gießen und Marburg',
    type: 'HOSPITAL',
    contractNumber: 'CTR-2026-UKGM-02',
    addressStreet: 'Rudolf-Buchheim-Straße 8',
    postalCode: '35392',
    city: 'Gießen',
    state: 'HE',
    contactPhone: '+49 641 9854 3000',
    contactEmail: 'zentrallabor@ukgm.de',
    active: true,
  },
  {
    id: 'ORG-MEDIGO-HQ',
    name: 'MediGo Hessen Zentrale & Leitstand',
    type: 'CLINIC',
    contractNumber: 'CTR-MEDIGO-INTERNAL',
    addressStreet: 'Gustav-Stresemann-Ring 1',
    postalCode: '65189',
    city: 'Wiesbaden',
    state: 'HE',
    contactPhone: '+49 611 9900 100',
    contactEmail: 'dispatch@medigo-hessen.de',
    active: true,
  },
];

interface DatabaseState {
  users: StoredUser[];
  orders: Order[];
  auditLogs: AuditLog[];
  organizations: Organization[];
  loginAttempts: LoginAttemptRecord[];
  refreshTokens: RefreshTokenRecord[];
}

class DatabaseService {
  private state: DatabaseState = {
    users: [],
    orders: [],
    auditLogs: [],
    organizations: [],
    loginAttempts: [],
    refreshTokens: [],
  };

  constructor() {
    this.initDatabase();
  }

  private initDatabase() {
    // Serverless / production processes never treat ephemeral files or seeded
    // memory as the authoritative operational database.
    if (IS_PRODUCTION_RUNTIME) {
      this.state = { users: [], orders: [], auditLogs: [], organizations: [], loginAttempts: [], refreshTokens: [] };
      return;
    }

    try {
      if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
      const parsed = fs.existsSync(DB_FILE) ? JSON.parse(fs.readFileSync(DB_FILE, 'utf-8')) : {};
      const useDemoData = ALLOW_DEMO_DATA || process.env.SEED_ON_START === 'true';
      const shouldSeedUsers = useDemoData && (
        !Array.isArray(parsed.users) ||
        parsed.users.length === 0 ||
        process.env.SEED_ON_START === 'true'
      );

      this.state = {
        users: useDemoData
          ? (shouldSeedUsers ? generateSeedUsers() : (Array.isArray(parsed.users) ? parsed.users : []))
          : [],
        orders: useDemoData && Array.isArray(parsed.orders)
          ? parsed.orders
          : useDemoData ? JSON.parse(JSON.stringify(INITIAL_ORDERS)) : [],
        auditLogs: useDemoData && Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
        organizations: useDemoData && Array.isArray(parsed.organizations)
          ? parsed.organizations
          : useDemoData ? JSON.parse(JSON.stringify(SEED_ORGANIZATIONS)) : [],
        loginAttempts: Array.isArray(parsed.loginAttempts) ? parsed.loginAttempts : [],
        refreshTokens: Array.isArray(parsed.refreshTokens) ? parsed.refreshTokens : [],
      };
      if (shouldSeedUsers || !fs.existsSync(DB_FILE)) this.saveToFile();
    } catch (err) {
      console.warn('[Database] Local development store could not be loaded; starting empty:', err);
      this.state = { users: [], orders: [], auditLogs: [], organizations: [], loginAttempts: [], refreshTokens: [] };
    }
  }
  private saveToFile() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(this.state, null, 2), 'utf-8');
    } catch (err) {
      console.error('[Database] Failed to write database to disk:', err);
    }
  }

  private assertExistingProductionDataReviewed(): void {
    if (IS_PRODUCTION_RUNTIME && !EXISTING_PRODUCTION_DATA_REVIEWED) {
      throw new Error('Production data is hidden until existing Supabase users, organizations and orders have been reviewed. Set MEDIGO_EXISTING_DATA_REVIEWED=true only after that review.');
    }
  }

  // --- USER OPERATIONS ---

  private mapStoredUser(data: any): StoredUser {
    return {
      id: data.id,
      email: data.email,
      name: data.name,
      role: data.role,
      phone: data.phone || '',
      organization: data.organization || '',
      organizationId: data.organization_id || undefined,
      contractNumber: data.contract_number || undefined,
      facilityType: data.facility_type || undefined,
      facilityAddress: data.facility_address || '',
      vehicleRegNumber: data.vehicle_reg_number || undefined,
      active: data.active !== undefined ? Boolean(data.active) : true,
      mustChangePassword: Boolean(data.must_change_password),
      tokenVersion: Number(data.token_version || 0),
      passwordHash: data.password_hash || '',
      createdAt: data.created_at || new Date().toISOString(),
    };
  }

  public async getAllUsers(): Promise<User[]> {
    this.assertExistingProductionDataReviewed();
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) {
        console.error('[Database] User list query failed.', error.code || 'UNKNOWN');
        if (IS_PRODUCTION_RUNTIME) throw new Error('User records could not be read from the durable database.');
      } else if (Array.isArray(data)) {
        return data.map((row: any) => {
          const { passwordHash, ...user } = this.mapStoredUser(row);
          return user;
        });
      }
    } else if (IS_PRODUCTION_RUNTIME) {
      throw new Error('Durable server database is unavailable. User reads are blocked.');
    }

    return this.state.users.map(({ passwordHash, ...user }) => ({
      ...user,
      tokenVersion: user.tokenVersion ?? 0,
    }));
  }

  public async getUserById(id: string): Promise<User | null> {
    this.assertExistingProductionDataReviewed();
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (error) {
        console.error('[Database] User lookup by ID failed.', error.code || 'UNKNOWN');
        if (IS_PRODUCTION_RUNTIME) throw new Error('User record could not be read from the durable database.');
      } else if (data) {
        const { passwordHash, ...user } = this.mapStoredUser(data);
        return user;
      } else if (IS_PRODUCTION_RUNTIME) {
        return null;
      }
    } else if (IS_PRODUCTION_RUNTIME) {
      throw new Error('Durable server database is unavailable. User reads are blocked.');
    }

    const localUser = this.state.users.find(user => user.id === id);
    if (!localUser) return null;
    const { passwordHash, ...sanitized } = localUser;
    return { ...sanitized, tokenVersion: localUser.tokenVersion ?? 0 };
  }

  public async getUserByEmail(email: string): Promise<User | null> {
    const userWithHash = await this.getUserByEmailWithPassword(email);
    if (!userWithHash) return null;
    const { passwordHash, ...sanitized } = userWithHash;
    return sanitized;
  }

  public async getUserByEmailWithPassword(email: string): Promise<StoredUser | null> {
    this.assertExistingProductionDataReviewed();
    const normalized = email.toLowerCase().trim();
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', normalized)
        .maybeSingle();
      if (error) {
        console.error('[Database] User lookup by email failed.', error.code || 'UNKNOWN');
        if (IS_PRODUCTION_RUNTIME) throw new Error('Authentication records could not be read from the durable database.');
      } else if (data) {
        const user = this.mapStoredUser(data);
        if (!user.passwordHash) {
          throw new Error('The stored user account has no password hash.');
        }
        return user;
      } else if (IS_PRODUCTION_RUNTIME) {
        return null;
      }
    } else if (IS_PRODUCTION_RUNTIME) {
      throw new Error('Durable server database is unavailable. Authentication is blocked.');
    }

    const localUser = this.state.users.find(user => user.email.toLowerCase() === normalized);
    return localUser ? { ...localUser, tokenVersion: localUser.tokenVersion ?? 0 } : null;
  }

  public async createUser(payload: CreateUserPayload): Promise<User> {
    const normalizedEmail = payload.email.toLowerCase().trim();

    const isFacilityUser = payload.role === 'CLIENT_CLINIC' || payload.role === 'LAB_STAFF';
    if (isFacilityUser && (!payload.organizationId || !payload.organizationId.trim() || !payload.contractNumber || !payload.contractNumber.trim())) {
      throw new Error('Select an existing, verified facility with its real agreement reference before creating a clinic or laboratory account.');
    }

    const supabase = getSupabase();
    if (IS_PRODUCTION_RUNTIME && !supabase) {
      throw new Error('Durable server database is unavailable. User creation is blocked.');
    }

    if (supabase) {
      const { data: existing, error: lookupError } = await supabase
        .from('users')
        .select('id')
        .eq('email', normalizedEmail)
        .maybeSingle();
      if (lookupError) {
        console.error('[Database] Duplicate account check failed.', lookupError.code || 'UNKNOWN');
        throw new Error('The account could not be checked against the durable database.');
      }
      if (existing) throw new Error(`A user with email ${payload.email} already exists.`);
    } else if (this.state.users.some(user => user.email.toLowerCase() === normalizedEmail)) {
      throw new Error(`A user with email ${payload.email} already exists.`);
    }

    let verifiedFacility: Organization | undefined;
    if (isFacilityUser) {
      if (supabase) {
        const { data, error } = await supabase.from('organizations')
          .select('id,name,type,contract_number,address_street,postal_code,city,state,active')
          .eq('id', payload.organizationId)
          .maybeSingle();
        if (error || !data) {
          throw new Error('The selected facility could not be verified in the database.');
        }
        const expectedType = payload.role === 'LAB_STAFF'
          ? data.type === 'LABORATORY'
          : data.type === 'CLINIC' || data.type === 'HOSPITAL';
        if (!expectedType || data.active === false || data.contract_number !== payload.contractNumber) {
          throw new Error('The selected facility is inactive, has the wrong type or does not match the entered agreement reference.');
        }
        verifiedFacility = {
          id: data.id,
          name: data.name,
          type: data.type,
          contractNumber: data.contract_number || undefined,
          addressStreet: data.address_street || '',
          postalCode: data.postal_code || '',
          city: data.city || '',
          state: data.state || 'HE',
          contactPhone: '',
          contactEmail: '',
          active: data.active !== false,
        };
      } else {
        verifiedFacility = this.state.organizations.find(item =>
          item.id === payload.organizationId &&
          item.active !== false &&
          item.contractNumber === payload.contractNumber &&
          (payload.role === 'LAB_STAFF'
            ? item.type === 'LABORATORY'
            : item.type === 'CLINIC' || item.type === 'HOSPITAL')
        );
        if (!verifiedFacility) {
          throw new Error('The selected facility is not present as an active, verified local organization with the same agreement reference.');
        }
      }
    }

    const passwordHash = await bcrypt.hash(payload.password, 12);
    const randomSuffix = crypto.randomBytes(6).toString('hex').toUpperCase();
    const rolePrefix =
      payload.role === 'ADMIN' ? 'USR-ADM' :
      payload.role === 'DRIVER' ? 'USR-DRV' :
      payload.role === 'CLIENT_CLINIC' ? 'USR-CLN' :
      payload.role === 'LAB_STAFF' ? 'USR-LAB' : 'USR-DSP';

    const newUser: StoredUser = {
      id: `${rolePrefix}-${randomSuffix}`,
      email: normalizedEmail,
      name: payload.name.trim(),
      role: payload.role,
      phone: payload.phone?.trim() || '',
      organization: verifiedFacility?.name || payload.organization?.trim() || '',
      organizationId: verifiedFacility?.id || payload.organizationId?.trim() || undefined,
      contractNumber: verifiedFacility?.contractNumber || (isFacilityUser ? undefined : payload.contractNumber?.trim() || undefined),
      facilityType: payload.facilityType || (payload.role === 'CLIENT_CLINIC' ? 'CLINIC' : payload.role === 'LAB_STAFF' ? 'LABORATORY' : 'HQ'),
      facilityAddress: verifiedFacility
        ? [verifiedFacility.addressStreet, verifiedFacility.postalCode, verifiedFacility.city].filter(Boolean).join(', ')
        : payload.facilityAddress?.trim() || '',
      vehicleRegNumber: payload.vehicleRegNumber?.trim() || undefined,
      active: true,
      mustChangePassword: payload.mustChangePassword !== undefined ? payload.mustChangePassword : false,
      tokenVersion: payload.tokenVersion ?? 0,
      passwordHash,
      createdAt: new Date().toISOString(),
    };

    if (supabase) {
      const { error } = await supabase.from('users').insert({
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role,
        phone: newUser.phone || null,
        organization: newUser.organization || null,
        organization_id: newUser.organizationId || null,
        contract_number: newUser.contractNumber || null,
        facility_type: newUser.facilityType || null,
        facility_address: newUser.facilityAddress || null,
        vehicle_reg_number: newUser.vehicleRegNumber || null,
        active: newUser.active !== false,
        password_hash: newUser.passwordHash,
        must_change_password: Boolean(newUser.mustChangePassword),
        token_version: newUser.tokenVersion ?? 0,
        created_at: newUser.createdAt,
      });
      if (error) {
        console.error('[Database] User insert failed.', error.code || 'UNKNOWN');
        throw new Error('The user account could not be durably created.');
      }
    } else {
      this.state.users.push(newUser);
      this.saveToFile();
    }

    const { passwordHash: _passwordHash, ...sanitized } = newUser;
    return sanitized;
  }

  public async updateUser(id: string, updates: Partial<User & { password?: string; passwordHash?: string }>): Promise<User> {
    const supabase = getSupabase();
    let user: StoredUser | undefined = this.state.users.find(candidate => candidate.id === id);

    if (supabase) {
      const { data, error } = await supabase.from('users').select('*').eq('id', id).maybeSingle();
      if (error) {
        console.error('[Database] User update preflight failed.', error.code || 'UNKNOWN');
        throw new Error('The user record could not be loaded from the durable database.');
      }
      if (!data) throw new Error(`User with ID ${id} not found.`);
      user = this.mapStoredUser(data);
    } else if (IS_PRODUCTION_RUNTIME) {
      throw new Error('Durable server database is unavailable. User updates are blocked.');
    }

    if (!user) throw new Error(`User with ID ${id} not found.`);
    const updatedUser: StoredUser = { ...user };

    const isPasswordChange = Boolean(updates.passwordHash || (updates.password && updates.password.trim().length >= 12));
    const isDeactivation = updates.active === false && updatedUser.active !== false;
    const isRoleChange = Boolean(updates.role && updates.role !== updatedUser.role);

    if (updates.name !== undefined) updatedUser.name = updates.name.trim();
    if (updates.phone !== undefined) updatedUser.phone = updates.phone.trim();
    if (updates.organization !== undefined) updatedUser.organization = updates.organization.trim();
    if (updates.organizationId !== undefined) updatedUser.organizationId = updates.organizationId.trim();
    if (updates.contractNumber !== undefined) updatedUser.contractNumber = updates.contractNumber.trim();
    if (updates.facilityAddress !== undefined) updatedUser.facilityAddress = updates.facilityAddress.trim();
    if (updates.vehicleRegNumber !== undefined) updatedUser.vehicleRegNumber = updates.vehicleRegNumber.trim();
    if (updates.facilityType !== undefined) updatedUser.facilityType = updates.facilityType;
    if (updates.role !== undefined) updatedUser.role = updates.role;
    if (updates.active !== undefined) updatedUser.active = updates.active;
    if (updates.mustChangePassword !== undefined) updatedUser.mustChangePassword = updates.mustChangePassword;

    if (updates.tokenVersion !== undefined) {
      updatedUser.tokenVersion = updates.tokenVersion;
    } else if (isPasswordChange || isDeactivation || isRoleChange) {
      updatedUser.tokenVersion = (updatedUser.tokenVersion ?? 0) + 1;
    }

    if (updates.passwordHash) {
      updatedUser.passwordHash = updates.passwordHash;
    } else if (updates.password && updates.password.trim().length >= 12) {
      updatedUser.passwordHash = await bcrypt.hash(updates.password.trim(), 12);
    }

    if (user.role === 'ADMIN' && user.active !== false && (isDeactivation || (updates.role !== undefined && updates.role !== 'ADMIN'))) {
      let activeAdminCount = 0;
      if (supabase) {
        const { count, error } = await supabase.from('users')
          .select('id', { count: 'exact', head: true })
          .eq('role', 'ADMIN')
          .eq('active', true);
        if (error || count === null) {
          throw new Error('The active administrator count could not be verified.');
        }
        activeAdminCount = count;
      } else {
        activeAdminCount = this.state.users.filter(candidate => candidate.role === 'ADMIN' && candidate.active !== false).length;
      }
      if (activeAdminCount <= 1) {
        throw new Error('The last active administrator cannot be deactivated or demoted.');
      }
    }

    if (isPasswordChange || isDeactivation || isRoleChange) {
      // Revoke sessions first. If this fails, do not report a role/password
      // change as complete while old refresh tokens could still be active.
      await this.revokeAllUserRefreshTokens(id);
    }

    if (supabase) {
      const sbUpdates: Record<string, unknown> = {
        name: updatedUser.name,
        phone: updatedUser.phone || null,
        organization: updatedUser.organization || null,
        organization_id: updatedUser.organizationId || null,
        contract_number: updatedUser.contractNumber || null,
        facility_type: updatedUser.facilityType || null,
        facility_address: updatedUser.facilityAddress || null,
        vehicle_reg_number: updatedUser.vehicleRegNumber || null,
        role: updatedUser.role,
        active: updatedUser.active !== false,
        must_change_password: Boolean(updatedUser.mustChangePassword),
        token_version: updatedUser.tokenVersion ?? 0,
      };
      if (isPasswordChange) sbUpdates.password_hash = updatedUser.passwordHash;

      const { data, error } = await supabase.from('users').update(sbUpdates).eq('id', id).select('id').maybeSingle();
      if (error || !data) {
        console.error('[Database] User update failed.', error?.code || 'NO_RESULT');
        throw new Error('The user account could not be durably updated.');
      }
    } else {
      const index = this.state.users.findIndex(candidate => candidate.id === id);
      if (index < 0) throw new Error(`User with ID ${id} not found.`);
      this.state.users[index] = updatedUser;
      this.saveToFile();
    }

    const { passwordHash: _passwordHash, ...sanitized } = updatedUser;
    return { ...sanitized, tokenVersion: updatedUser.tokenVersion ?? 0 };
  }

  public async incrementTokenVersion(userId: string): Promise<number> {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from('users')
        .select('token_version')
        .eq('id', userId)
        .maybeSingle();
      if (error || !data) {
        console.error('[Database] Token version lookup failed.', error?.code || 'NO_RESULT');
        throw new Error('The account session version could not be verified.');
      }
      const newVersion = Number(data.token_version || 0) + 1;
      const { data: updated, error: updateError } = await supabase
        .from('users')
        .update({ token_version: newVersion })
        .eq('id', userId)
        .select('id')
        .maybeSingle();
      if (updateError || !updated) {
        console.error('[Database] Token version update failed.', updateError?.code || 'NO_RESULT');
        throw new Error('The account session version could not be saved.');
      }
      return newVersion;
    }
    if (IS_PRODUCTION_RUNTIME) throw new Error('Durable server database is unavailable. Session invalidation is blocked.');

    const user = this.state.users.find(candidate => candidate.id === userId);
    if (!user) throw new Error(`User with ID ${userId} not found.`);
    user.tokenVersion = (user.tokenVersion ?? 0) + 1;
    this.saveToFile();
    return user.tokenVersion;
  }

  // ==========================================
  // PERSISTENT BRUTE-FORCE RATE LIMIT STORAGE
  // ==========================================

  public async getLoginAttempt(key: string): Promise<LoginAttemptRecord | null> {
    const normalizedKey = key.toLowerCase().trim();
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from('login_attempts')
        .select('*')
        .eq('key', normalizedKey)
        .maybeSingle();
      if (error) {
        console.error('[Database] Login rate-limit read failed.', error.code || 'UNKNOWN');
        if (IS_PRODUCTION_RUNTIME) throw new Error('Login protection state could not be read from the durable database.');
      } else if (data) {
        return {
          id: data.id,
          key: data.key,
          type: data.type as 'EMAIL' | 'IP',
          identifier: data.identifier,
          attempts: Number(data.attempts || 0),
          firstAttemptAt: data.first_attempt_at,
          lockedUntil: data.locked_until || null,
          lockoutDurationMinutes: Number(data.lockout_duration_minutes || 0),
          updatedAt: data.updated_at,
        };
      } else if (IS_PRODUCTION_RUNTIME) {
        return null;
      }
    } else if (IS_PRODUCTION_RUNTIME) {
      throw new Error('Durable server database is unavailable. Login protection is blocked.');
    }
    const localRecord = this.state.loginAttempts.find(record => record.key === normalizedKey);
    return localRecord ? { ...localRecord } : null;
  }

  public async upsertLoginAttempt(record: LoginAttemptRecord): Promise<void> {
    const normalizedKey = record.key.toLowerCase().trim();
    const updatedRecord: LoginAttemptRecord = {
      ...record,
      key: normalizedKey,
      updatedAt: new Date().toISOString(),
    };
    const supabase = getSupabase();
    if (supabase) {
      const { error } = await supabase.from('login_attempts').upsert({
        id: updatedRecord.id,
        key: updatedRecord.key,
        type: updatedRecord.type,
        identifier: updatedRecord.identifier,
        attempts: updatedRecord.attempts,
        first_attempt_at: updatedRecord.firstAttemptAt,
        locked_until: updatedRecord.lockedUntil || null,
        lockout_duration_minutes: updatedRecord.lockoutDurationMinutes,
        updated_at: updatedRecord.updatedAt,
      }, { onConflict: 'key' });
      if (error) {
        console.error('[Database] Login rate-limit write failed.', error.code || 'UNKNOWN');
        throw new Error('Login protection state could not be saved.');
      }
      return;
    }
    if (IS_PRODUCTION_RUNTIME) throw new Error('Durable server database is unavailable. Login protection writes are blocked.');

    const index = this.state.loginAttempts.findIndex(item => item.key === normalizedKey);
    if (index >= 0) this.state.loginAttempts[index] = updatedRecord;
    else this.state.loginAttempts.push(updatedRecord);
    this.saveToFile();
  }

  public async clearLoginAttempt(key: string): Promise<void> {
    const normalizedKey = key.toLowerCase().trim();
    const supabase = getSupabase();
    if (supabase) {
      const { error } = await supabase.from('login_attempts').delete().eq('key', normalizedKey);
      if (error) {
        console.error('[Database] Login rate-limit reset failed.', error.code || 'UNKNOWN');
        throw new Error('Login protection state could not be reset.');
      }
      return;
    }
    if (IS_PRODUCTION_RUNTIME) throw new Error('Durable server database is unavailable. Login protection writes are blocked.');
    this.state.loginAttempts = this.state.loginAttempts.filter(item => item.key !== normalizedKey);
    this.saveToFile();
  }

  // ==========================================
  // REFRESH TOKEN OPERATIONS
  // ==========================================

  public async createRefreshToken(record: RefreshTokenRecord): Promise<RefreshTokenRecord> {
    const supabase = getSupabase();
    if (supabase) {
      const { error } = await supabase.from('refresh_tokens').insert({
        id: record.id,
        user_id: record.userId,
        token_hash: record.tokenHash,
        family_id: record.familyId,
        expires_at: record.expiresAt,
        revoked_at: record.revokedAt || null,
        replaced_by_id: record.replacedById || null,
        created_at: record.createdAt,
        ip: record.ip || null,
        user_agent: record.userAgent || null,
      });
      if (error) {
        console.error('[Database] Refresh token insert failed.', error.code || 'UNKNOWN');
        throw new Error('The secure session could not be durably created.');
      }
      return record;
    }
    if (IS_PRODUCTION_RUNTIME) throw new Error('Durable server database is unavailable. Secure session creation is blocked.');
    this.state.refreshTokens.push(record);
    this.saveToFile();
    return record;
  }

  public async findRefreshTokenByHash(tokenHash: string): Promise<RefreshTokenRecord | null> {
    this.assertExistingProductionDataReviewed();
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from('refresh_tokens')
        .select('*')
        .eq('token_hash', tokenHash)
        .maybeSingle();
      if (error) {
        console.error('[Database] Refresh token lookup failed.', error.code || 'UNKNOWN');
        if (IS_PRODUCTION_RUNTIME) throw new Error('The secure session could not be verified.');
      } else if (data) {
        return {
          id: data.id,
          userId: data.user_id,
          tokenHash: data.token_hash,
          familyId: data.family_id,
          expiresAt: data.expires_at,
          revokedAt: data.revoked_at || null,
          replacedById: data.replaced_by_id || null,
          createdAt: data.created_at,
          ip: data.ip || undefined,
          userAgent: data.user_agent || undefined,
        };
      } else if (IS_PRODUCTION_RUNTIME) {
        return null;
      }
    } else if (IS_PRODUCTION_RUNTIME) {
      throw new Error('Durable server database is unavailable. Secure session verification is blocked.');
    }
    const found = this.state.refreshTokens.find(record => record.tokenHash === tokenHash);
    return found ? { ...found } : null;
  }

  public async revokeRefreshToken(id: string, replacedById?: string): Promise<void> {
    const nowIso = new Date().toISOString();
    const supabase = getSupabase();
    if (supabase) {
      const updates: Record<string, string> = { revoked_at: nowIso };
      if (replacedById) updates.replaced_by_id = replacedById;
      const { error } = await supabase.from('refresh_tokens').update(updates).eq('id', id);
      if (error) {
        console.error('[Database] Refresh token revocation failed.', error.code || 'UNKNOWN');
        throw new Error('The secure session could not be revoked.');
      }
      return;
    }
    if (IS_PRODUCTION_RUNTIME) throw new Error('Durable server database is unavailable. Session revocation is blocked.');
    const token = this.state.refreshTokens.find(record => record.id === id);
    if (token) {
      token.revokedAt = nowIso;
      if (replacedById) token.replacedById = replacedById;
      this.saveToFile();
    }
  }

  public async revokeRefreshTokenFamily(familyId: string): Promise<void> {
    const nowIso = new Date().toISOString();
    const supabase = getSupabase();
    if (supabase) {
      const { error } = await supabase.from('refresh_tokens')
        .update({ revoked_at: nowIso })
        .eq('family_id', familyId)
        .is('revoked_at', null);
      if (error) {
        console.error('[Database] Refresh token family revocation failed.', error.code || 'UNKNOWN');
        throw new Error('The secure session family could not be revoked.');
      }
      return;
    }
    if (IS_PRODUCTION_RUNTIME) throw new Error('Durable server database is unavailable. Session revocation is blocked.');
    let changed = false;
    for (const token of this.state.refreshTokens) {
      if (token.familyId === familyId && !token.revokedAt) {
        token.revokedAt = nowIso;
        changed = true;
      }
    }
    if (changed) this.saveToFile();
  }

  public async revokeAllUserRefreshTokens(userId: string): Promise<void> {
    const nowIso = new Date().toISOString();
    const supabase = getSupabase();
    if (supabase) {
      const { error } = await supabase.from('refresh_tokens')
        .update({ revoked_at: nowIso })
        .eq('user_id', userId)
        .is('revoked_at', null);
      if (error) {
        console.error('[Database] User refresh token revocation failed.', error.code || 'UNKNOWN');
        throw new Error('The user sessions could not be revoked.');
      }
      return;
    }
    if (IS_PRODUCTION_RUNTIME) throw new Error('Durable server database is unavailable. Session revocation is blocked.');
    let changed = false;
    for (const token of this.state.refreshTokens) {
      if (token.userId === userId && !token.revokedAt) {
        token.revokedAt = nowIso;
        changed = true;
      }
    }
    if (changed) this.saveToFile();
  }

  public async cleanupExpiredRefreshTokens(): Promise<number> {
    const nowIso = new Date().toISOString();
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('refresh_tokens')
        .delete()
        .lt('expires_at', nowIso)
        .select('id');
      if (error) {
        console.error('[Database] Expired refresh token cleanup failed.', error.code || 'UNKNOWN');
        if (IS_PRODUCTION_RUNTIME) throw new Error('Expired sessions could not be cleaned from the durable database.');
        return 0;
      }
      return data?.length || 0;
    }
    if (IS_PRODUCTION_RUNTIME) throw new Error('Durable server database is unavailable. Session cleanup is blocked.');
    const before = this.state.refreshTokens.length;
    this.state.refreshTokens = this.state.refreshTokens.filter(token => new Date(token.expiresAt).getTime() > Date.now());
    const removed = before - this.state.refreshTokens.length;
    if (removed > 0) this.saveToFile();
    return removed;
  }

  public async deleteUser(id: string): Promise<boolean> {
    const supabase = getSupabase();
    let user: User | null = null;
    if (supabase) {
      user = await this.getUserById(id);
    } else {
      if (IS_PRODUCTION_RUNTIME) throw new Error('Durable server database is unavailable. User deletion is blocked.');
      user = this.state.users.find(candidate => candidate.id === id) || null;
    }
    if (!user) return false;

    if (user.role === 'ADMIN' && user.active !== false) {
      let activeAdminCount = 0;
      if (supabase) {
        const { count, error } = await supabase.from('users')
          .select('id', { count: 'exact', head: true })
          .eq('role', 'ADMIN')
          .eq('active', true);
        if (error || count === null) {
          throw new Error('The active administrator count could not be verified.');
        }
        activeAdminCount = count;
      } else {
        activeAdminCount = this.state.users.filter(candidate => candidate.role === 'ADMIN' && candidate.active !== false).length;
      }
      if (activeAdminCount <= 1) throw new Error('The last active administrator cannot be deleted.');
    }

    await this.revokeAllUserRefreshTokens(id);
    if (supabase) {
      const { data, error } = await supabase.from('users').delete().eq('id', id).select('id').maybeSingle();
      if (error) {
        console.error('[Database] User delete failed.', error.code || 'UNKNOWN');
        throw new Error('The user account could not be durably deleted.');
      }
      return Boolean(data);
    }

    this.state.users = this.state.users.filter(candidate => candidate.id !== id);
    this.saveToFile();
    return true;
  }

  // --- ORGANIZATION / FACILITY OPERATIONS ---

  public async getAllOrganizations(): Promise<Organization[]> {
    this.assertExistingProductionDataReviewed();
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from('organizations')
        .select('*')
        .order('name', { ascending: true });
      if (error) {
        console.error('[Database] Organization list query failed.', error.code || 'UNKNOWN');
        if (IS_PRODUCTION_RUNTIME) throw new Error('Facility records could not be read from the durable database.');
      } else if (Array.isArray(data)) {
        return data.map((row: any) => ({
          id: row.id,
          name: row.name,
          type: row.type,
          contractNumber: row.contract_number || undefined,
          addressStreet: row.address_street || '',
          postalCode: row.postal_code || '',
          city: row.city || '',
          state: row.state || 'HE',
          contactPhone: row.contact_phone || '',
          contactEmail: row.contact_email || '',
          active: row.active !== false,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
        }));
      }
    } else if (IS_PRODUCTION_RUNTIME) {
      throw new Error('Durable server database is unavailable. Facility reads are blocked.');
    }
    return [...(this.state.organizations || [])];
  }

  public async upsertOrganization(org: Partial<Organization> & { name: string }): Promise<Organization> {
    const supabase = getSupabase();
    if (IS_PRODUCTION_RUNTIME && !supabase) {
      throw new Error('Durable server database is unavailable. Facility writes are blocked.');
    }

    const requiredFields = {
      addressStreet: org.addressStreet?.trim() || '',
      postalCode: org.postalCode?.trim() || '',
      city: org.city?.trim() || '',
      contactPhone: org.contactPhone?.trim() || '',
      contactEmail: org.contactEmail?.trim() || '',
    };
    let existing: Organization | undefined;
    if (supabase) {
      let lookup = supabase.from('organizations').select('*');
      if (org.id) lookup = lookup.eq('id', org.id);
      else if (org.contractNumber) lookup = lookup.eq('contract_number', org.contractNumber);
      else lookup = lookup.eq('name', org.name.trim());
      const { data, error } = await lookup.maybeSingle();
      if (error) {
        console.error('[Database] Facility lookup failed.', error.code || 'UNKNOWN');
        throw new Error('The facility record could not be checked in the durable database.');
      }
      if (data) {
        existing = {
          id: data.id,
          name: data.name,
          type: data.type,
          contractNumber: data.contract_number || undefined,
          addressStreet: data.address_street || '',
          postalCode: data.postal_code || '',
          city: data.city || '',
          state: data.state || 'HE',
          contactPhone: data.contact_phone || '',
          contactEmail: data.contact_email || '',
          active: data.active !== false,
          createdAt: data.created_at,
          updatedAt: data.updated_at,
        };
      }
    } else {
      existing = this.state.organizations.find(item =>
        (org.id && item.id === org.id) ||
        (org.contractNumber && item.contractNumber === org.contractNumber) ||
        item.name.toLowerCase() === org.name.trim().toLowerCase()
      );
    }

    const now = new Date().toISOString();
    const fullOrg: Organization = {
      id: existing?.id || org.id || `ORG-${crypto.randomUUID()}`,
      name: org.name.trim(),
      type: org.type || existing?.type || 'CLINIC',
      contractNumber: org.contractNumber?.trim() || existing?.contractNumber || undefined,
      // Never substitute another facility's address or contact details.
      addressStreet: requiredFields.addressStreet || existing?.addressStreet || '',
      postalCode: requiredFields.postalCode || existing?.postalCode || '',
      city: requiredFields.city || existing?.city || '',
      state: org.state || existing?.state || 'HE',
      contactPhone: requiredFields.contactPhone || existing?.contactPhone || '',
      contactEmail: requiredFields.contactEmail || existing?.contactEmail || '',
      active: org.active !== undefined ? org.active : (existing?.active !== false),
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };

    if (IS_PRODUCTION_RUNTIME && [
      fullOrg.addressStreet,
      fullOrg.postalCode,
      fullOrg.city,
      fullOrg.contactPhone,
      fullOrg.contactEmail,
    ].some(value => !value.trim())) {
      throw new Error('A real facility address, telephone number and contact email are required before the facility can be registered.');
    }

    if (supabase) {
      const { error } = await supabase.from('organizations').upsert({
        id: fullOrg.id,
        name: fullOrg.name,
        type: fullOrg.type,
        contract_number: fullOrg.contractNumber || null,
        address_street: fullOrg.addressStreet,
        postal_code: fullOrg.postalCode,
        city: fullOrg.city,
        state: fullOrg.state,
        contact_phone: fullOrg.contactPhone,
        contact_email: fullOrg.contactEmail,
        active: fullOrg.active,
        updated_at: fullOrg.updatedAt,
      }, { onConflict: 'id' });
      if (error) {
        console.error('[Database] Facility write failed.', error.code || 'UNKNOWN');
        throw new Error('The facility record could not be durably saved.');
      }
      return fullOrg;
    }

    const list = this.state.organizations || [];
    const index = list.findIndex(item => item.id === fullOrg.id);
    if (index >= 0) list[index] = fullOrg;
    else list.push(fullOrg);
    this.state.organizations = list;
    this.saveToFile();
    return fullOrg;
  }

  // --- ORDER OPERATIONS ---

  // --- ORDER OPERATIONS ---

  private normalizeOrderPayload(value: any): Order {
    const payload = value?.data_payload && typeof value.data_payload === 'object' ? value.data_payload : value;
    if (!payload || typeof payload !== 'object' || Array.isArray(payload) || typeof payload.id !== 'string') {
      throw new Error('Stored shipment payload is invalid; refusing to treat it as an order.');
    }
    return {
      ...payload,
      trackingNumber: payload.trackingNumber || value?.tracking_number,
      status: payload.status || value?.status,
      driverId: payload.driverId || value?.driver_id || undefined,
      chainOfCustodyLogs: Array.isArray(payload.chainOfCustodyLogs) ? payload.chainOfCustodyLogs : [],
      telemetryLogs: Array.isArray(payload.telemetryLogs) ? payload.telemetryLogs : [],
      auditLogs: Array.isArray(payload.auditLogs) ? payload.auditLogs : [],
    } as Order;
  }

  private buildAuditLog(log: Partial<AuditLog> & { orderId: string; actionDescription: string }): AuditLog {
    const now = new Date().toISOString();
    return {
      id: log.id || `LOG-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`,
      orderId: log.orderId,
      previousState: log.previousState ?? null,
      newState: log.newState || 'SCHEDULED',
      actionDescription: log.actionDescription,
      conflictResolution: log.conflictResolution || 'NONE',
      userId: log.userId || 'SYSTEM',
      userName: log.userName || 'System',
      userRole: log.userRole || 'ADMIN',
      // Missing location/device evidence stays missing; do not manufacture coordinates.
      deviceId: log.deviceId || 'SERVER',
      gpsLatitude: log.gpsLatitude,
      gpsLongitude: log.gpsLongitude,
      offlineSynced: Boolean(log.offlineSynced),
      syncedAt: log.syncedAt,
      createdAt: log.createdAt || now,
    };
  }

  private async persistOrder(operation: 'create' | 'update', order: Order, auditLog?: AuditLog, expectedUpdatedAt?: string): Promise<Order> {
    if (IS_PRODUCTION_RUNTIME && !auditLog) {
      throw new Error('A server-generated audit event is required for every production shipment mutation.');
    }
    const supabase = getSupabase();
    if (supabase) {
      const orderToSave: Order = {
        ...order,
        auditLogs: auditLog
          ? [...(Array.isArray(order.auditLogs) ? order.auditLogs : []), auditLog]
          : (Array.isArray(order.auditLogs) ? order.auditLogs : []),
      };
      const { data, error } = await supabase.rpc('medigo_persist_order_with_audit', {
        p_operation: operation,
        p_order: orderToSave,
        p_audit: auditLog || null,
        p_expected_updated_at: expectedUpdatedAt || null,
      });
      if (error || !data) {
        console.error('[Database] Atomic shipment persistence failed.', error?.code || 'NO_RESULT');
        throw new Error('Shipment data and its audit record could not be durably saved. No success was reported.');
      }
      return this.normalizeOrderPayload(data);
    }

    if (IS_PRODUCTION_RUNTIME) {
      throw new Error('Durable server database is unavailable. Shipment operations are blocked.');
    }

    // Local storage is retained only for automated tests and explicit local development.
    const localOrder: Order = {
      ...order,
      auditLogs: auditLog
        ? [...(Array.isArray(order.auditLogs) ? order.auditLogs : []), auditLog]
        : (Array.isArray(order.auditLogs) ? order.auditLogs : []),
    };
    if (operation === 'create') {
      if (this.state.orders.some(o => o.id === order.id || o.trackingNumber === order.trackingNumber)) {
        throw new Error('A shipment with this ID or tracking number already exists.');
      }
      this.state.orders.unshift(localOrder);
    } else {
      const index = this.state.orders.findIndex(o => o.id === order.id);
      if (index < 0) throw new Error('Shipment not found; no update was saved.');
      this.state.orders[index] = localOrder;
    }
    if (auditLog) this.state.auditLogs.unshift(auditLog);
    this.saveToFile();
    return localOrder;
  }

  public async getOrders(userRole?: Role, userOrganization?: string, driverId?: string, userId?: string, contractNumber?: string): Promise<Order[]> {
    this.assertExistingProductionDataReviewed();
    let list: Order[];
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from('orders')
        .select('id,tracking_number,status,driver_id,data_payload,created_at')
        .order('created_at', { ascending: false });
      if (error) {
        console.error('[Database] Shipment list query failed.', error.code || 'UNKNOWN');
        throw new Error('Shipment records could not be read from the durable database.');
      }
      list = (data || []).map(row => this.normalizeOrderPayload(row));
    } else {
      if (IS_PRODUCTION_RUNTIME) throw new Error('Durable server database is unavailable. Shipment reads are blocked.');
      list = [...this.state.orders];
    }

    // Role-based isolation uses explicit identity/organization matches.
    if (userRole === 'CLIENT_CLINIC') {
      const orgLower = (userOrganization || '').toLowerCase().trim();
      list = list.filter(o =>
        Boolean(userId && o.createdById === userId) ||
        Boolean(orgLower && (
          (o.createdByOrg || '').toLowerCase().trim() === orgLower ||
          (o.pickupClinicName || '').toLowerCase().trim() === orgLower
        ))
      );
    } else if (userRole === 'LAB_STAFF') {
      const orgLower = (userOrganization || '').toLowerCase().trim();
      list = list.filter(o => Boolean(orgLower && (o.deliveryLabName || '').toLowerCase().trim() === orgLower));
    } else if (userRole === 'DRIVER') {
      list = list.filter(o => o.driverId === driverId || (!o.driverId && o.status === 'SCHEDULED'));
    }
    return list;
  }

  public async getOrderById(id: string): Promise<Order | null> {
    this.assertExistingProductionDataReviewed();
    const supabase = getSupabase();
    if (supabase) {
      const byId = await supabase.from('orders')
        .select('id,tracking_number,status,driver_id,data_payload,created_at')
        .eq('id', id).maybeSingle();
      if (byId.error) {
        console.error('[Database] Shipment lookup by ID failed.', byId.error.code || 'UNKNOWN');
        throw new Error('Shipment record could not be read from the durable database.');
      }
      if (byId.data) return this.normalizeOrderPayload(byId.data);

      const byTracking = await supabase.from('orders')
        .select('id,tracking_number,status,driver_id,data_payload,created_at')
        .eq('tracking_number', id).maybeSingle();
      if (byTracking.error) {
        console.error('[Database] Shipment lookup by tracking number failed.', byTracking.error.code || 'UNKNOWN');
        throw new Error('Shipment record could not be read from the durable database.');
      }
      return byTracking.data ? this.normalizeOrderPayload(byTracking.data) : null;
    }
    if (IS_PRODUCTION_RUNTIME) throw new Error('Durable server database is unavailable. Shipment reads are blocked.');
    return this.state.orders.find(o => o.id === id || o.trackingNumber === id) || null;
  }

  public async createOrder(
    order: Order,
    auditLogInput?: Partial<AuditLog> & { orderId: string; actionDescription: string },
  ): Promise<Order> {
    return this.persistOrder('create', order, auditLogInput ? this.buildAuditLog(auditLogInput) : undefined);
  }

  public async updateOrder(
    id: string,
    updatedOrder: Order,
    auditLogInput?: Partial<AuditLog> & { orderId: string; actionDescription: string },
    expectedUpdatedAt?: string,
  ): Promise<Order> {
    if (updatedOrder.id !== id) throw new Error('Shipment ID mismatch; no update was saved.');
    if (IS_PRODUCTION_RUNTIME && (!expectedUpdatedAt || !Number.isFinite(Date.parse(expectedUpdatedAt)))) {
      throw new Error('A valid expected shipment version is required for every production update.');
    }
    return this.persistOrder(
      'update',
      updatedOrder,
      auditLogInput ? this.buildAuditLog(auditLogInput) : undefined,
      expectedUpdatedAt,
    );
  }

  public async getAllOrders(): Promise<Order[]> {
    return this.getOrders();
  }

  public async appendChainOfCustody(
    orderId: string,
    log: any,
    auditLog?: Partial<AuditLog> & { orderId: string; actionDescription: string },
  ): Promise<Order> {
    const order = await this.getOrderById(orderId);
    if (!order) throw new Error(`Order ${orderId} not found`);
    const expectedUpdatedAt = order.updatedAt;
    if (!order.chainOfCustodyLogs) order.chainOfCustodyLogs = [];
    order.chainOfCustodyLogs.push(log);
    order.updatedAt = new Date().toISOString();
    return this.updateOrder(orderId, order, auditLog, expectedUpdatedAt);
  }

  public async appendTemperatureReading(
    orderId: string,
    telemetry: TemperatureTelemetry,
    auditLog?: Partial<AuditLog> & { orderId: string; actionDescription: string },
  ): Promise<Order> {
    const order = await this.getOrderById(orderId);
    if (!order) throw new Error(`Order ${orderId} not found`);
    const expectedUpdatedAt = order.updatedAt;
    if (!order.telemetryLogs) order.telemetryLogs = [];
    order.telemetryLogs.push(telemetry);
    order.updatedAt = new Date().toISOString();
    return this.updateOrder(orderId, order, auditLog, expectedUpdatedAt);
  }

  public async createAuditLog(log: Partial<AuditLog> & { orderId: string; actionDescription: string }): Promise<AuditLog> {
    const newLog = this.buildAuditLog(log);
    const supabase = getSupabase();
    if (supabase) {
      const { error } = await supabase.from('audit_logs').insert({
        id: newLog.id,
        order_id: newLog.orderId,
        action: newLog.actionDescription,
        performed_by_id: newLog.userId,
        performed_by_name: newLog.userName,
        performed_by_role: newLog.userRole,
        details: newLog,
        conflict_resolution: newLog.conflictResolution || 'NONE',
        timestamp: newLog.createdAt,
      });
      if (error) {
        console.error('[Database] Audit record insert failed.', error.code || 'UNKNOWN');
        throw new Error('The audit record could not be durably saved.');
      }
      return newLog;
    }
    if (IS_PRODUCTION_RUNTIME) throw new Error('Durable server database is unavailable. Audit writes are blocked.');
    this.state.auditLogs.unshift(newLog);
    const order = this.state.orders.find(o => o.id === newLog.orderId);
    if (order) order.auditLogs = [...(order.auditLogs || []), newLog];
    this.saveToFile();
    return newLog;
  }

  public async getAuditLogs(orderId?: string): Promise<AuditLog[]> {
    this.assertExistingProductionDataReviewed();
    const supabase = getSupabase();
    if (supabase) {
      let query = supabase.from('audit_logs').select('*').order('timestamp', { ascending: false });
      if (orderId) query = query.eq('order_id', orderId);
      const { data, error } = await query;
      if (error) {
        console.error('[Database] Audit log query failed.', error.code || 'UNKNOWN');
        throw new Error('Audit records could not be read from the durable database.');
      }
      return (data || []).map((row: any) => {
        const details = row.details && typeof row.details === 'object' ? row.details : {};
        return {
          ...details,
          id: row.id,
          orderId: row.order_id || details.orderId,
          actionDescription: row.action || details.actionDescription || '',
          userId: row.performed_by_id || details.userId || 'SYSTEM',
          userName: row.performed_by_name || details.userName || 'System',
          userRole: row.performed_by_role || details.userRole || 'ADMIN',
          createdAt: row.timestamp || details.createdAt,
        } as AuditLog;
      });
    }
    if (IS_PRODUCTION_RUNTIME) throw new Error('Durable server database is unavailable. Audit reads are blocked.');
    return orderId ? this.state.auditLogs.filter(log => log.orderId === orderId) : [...this.state.auditLogs];
  }

  public async getDetailedStatus(): Promise<{
    provider: 'supabase' | 'unavailable';
    supabaseConfigured: boolean;
    supabaseConnected: boolean;
    tablesCreated: boolean;
    missingTables: string[];
    supabaseUrl?: string;
    userCount: number;
    orderCount: number;
    message?: string;
    existingDataReviewed: boolean;
    existingOrderRowsFound: number;
    existingOrganizationRowsFound: number;
  }> {
    const sb = await verifySupabaseTables();
    let userCount = 0;
    let orderCount = 0;
    let organizationCount = 0;
    const client = getSupabase();

    if (client && sb.connected && sb.tablesExist) {
      const [users, orders, organizations] = await Promise.all([
        client.from('users').select('id', { count: 'exact', head: true }),
        client.from('orders').select('id', { count: 'exact', head: true }),
        client.from('organizations').select('id', { count: 'exact', head: true }),
      ]);
      if (!users.error) userCount = users.count || 0;
      if (!orders.error) orderCount = orders.count || 0;
      if (!organizations.error) organizationCount = organizations.count || 0;
    }

    const ready = sb.configured && sb.connected && sb.tablesExist;
    const existingDataReviewed = !IS_PRODUCTION_RUNTIME || EXISTING_PRODUCTION_DATA_REVIEWED;
    return {
      provider: ready ? 'supabase' : 'unavailable',
      supabaseConfigured: sb.configured,
      supabaseConnected: sb.connected,
      tablesCreated: sb.tablesExist,
      missingTables: sb.missingTables,
      supabaseUrl: sb.url,
      userCount: existingDataReviewed ? userCount : 0,
      orderCount: existingDataReviewed ? orderCount : 0,
      existingDataReviewed,
      existingOrderRowsFound: existingDataReviewed ? orderCount : 0,
      existingOrganizationRowsFound: existingDataReviewed ? organizationCount : 0,
      message: !existingDataReviewed
        ? 'Database is connected, but authentication and existing operational records are hidden until the owner reviews users, organizations and orders in Supabase and explicitly confirms the review.'
        : ready
          ? 'Server-only database credential, required tables and existing-data review are available.'
          : sb.errorMessage || 'Durable database unavailable; shipment operations are blocked.',
    };
  }

  public getStatus(): {
    provider: 'supabase' | 'unavailable';
    supabaseConfigured: boolean;
    userCount: number;
    orderCount: number;
    supabaseUrl?: string;
    tablesCreated?: boolean;
    notice?: string;
  } {
    const sbStatus = checkSupabaseStatus();
    return {
      provider: sbStatus.configured && sbStatus.serviceRoleAvailable ? 'supabase' : 'unavailable',
      supabaseConfigured: sbStatus.configured,
      supabaseUrl: sbStatus.url,
      userCount: 0,
      orderCount: 0,
      notice: sbStatus.configured
        ? undefined
        : 'A server-only Supabase service role key is required; local fallback is not a production storage option.',
    };
  }
}

export const dbService = new DatabaseService();
