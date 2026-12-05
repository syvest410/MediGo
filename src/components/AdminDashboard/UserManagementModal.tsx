import React, { useState, useEffect } from 'react';
import { useAccessibleModal } from '../../lib/useAccessibleModal';
import { User, Role, Organization, OrganizationType } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { apiFetch, parseJsonSafe } from '../../lib/apiFetch';
import {
  Users,
  UserPlus,
  ShieldCheck,
  Building2,
  FlaskConical,
  Truck,
  Crown,
  Key,
  Copy,
  Check,
  AlertCircle,
  X,
  Database,
  Trash2,
  Power,
  FileSpreadsheet,
  ExternalLink,
  RefreshCw,
  FileCode,
} from 'lucide-react';

interface UserManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const UserManagementModal: React.FC<UserManagementModalProps> = ({ isOpen, onClose }) => {
  const { language } = useLanguage();
  const isDe = language === 'de';
  const { token, currentUser, dbStatus, refreshDbStatus } = useAuth();

  const [activeTab, setActiveTab] = useState<'LIST' | 'CREATE' | 'DATABASE'>('LIST');
  const [directoryView, setDirectoryView] = useState<'USERS' | 'FACILITIES'>('USERS');
  const [users, setUsers] = useState<User[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // SQL schema state
  const [sqlCode, setSqlCode] = useState<string>('');
  const [isSqlCopied, setIsSqlCopied] = useState<boolean>(false);
  const [isVerifyingDb, setIsVerifyingDb] = useState<boolean>(false);

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('CLIENT_CLINIC');
  const [organization, setOrganization] = useState('');
  const [contractNumber, setContractNumber] = useState('');
  const [facilityType, setFacilityType] = useState<'CLINIC' | 'LABORATORY' | 'HQ' | 'COURIER'>('CLINIC');
  const [facilityAddress, setFacilityAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [vehicleRegNumber, setVehicleRegNumber] = useState('');
  // New facility registration fields. Only actual, verified business contacts belong here.
  const [facilityNameInput, setFacilityNameInput] = useState('');
  const [facilityRecordType, setFacilityRecordType] = useState<OrganizationType>('LABORATORY');
  const [facilityAgreementRef, setFacilityAgreementRef] = useState('');
  const [facilityStreetInput, setFacilityStreetInput] = useState('');
  const [facilityPostalInput, setFacilityPostalInput] = useState('');
  const [facilityCityInput, setFacilityCityInput] = useState('');
  const [facilityContactEmailInput, setFacilityContactEmailInput] = useState('');
  const [facilityContactPhoneInput, setFacilityContactPhoneInput] = useState('');


  // Credentials copy card
  const [createdCredentials, setCreatedCredentials] = useState<{
    email: string;
    password: string;
    name: string;
    role: string;
    contractNumber?: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const fetchSqlSchema = async () => {
    try {
      const res = await apiFetch('/api/db/schema-sql');
      if (res.ok) {
        const text = await res.text();
        setSqlCode(text);
      }
    } catch (err) {
      console.warn('Could not fetch schema SQL:', err);
    }
  };

  const fetchOrganizations = async () => {
    try {
      const res = await apiFetch('/api/organizations');
      if (res.ok) {
        const data = await parseJsonSafe<Organization[]>(res);
        if (Array.isArray(data)) {
          setOrganizations(data);
        }
      }
    } catch (err) {
      console.warn('Could not fetch organizations:', err);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchUsers();
      fetchOrganizations();
      refreshDbStatus();
      fetchSqlSchema();
      setErrorMsg('');
      setSuccessMsg('');
    }
  }, [isOpen]);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const res = await apiFetch('/api/users');

      const text = await res.text();
      let parsed: any = null;
      try {
        parsed = JSON.parse(text);
      } catch {
        // Response was not JSON
      }

      if (res.ok) {
        if (Array.isArray(parsed)) {
          setUsers(parsed);
          setErrorMsg('');
        } else {
          setUsers([]);
        }
      } else {
        const msg = parsed?.message || text || `Server error (${res.status})`;
        setErrorMsg(msg);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error fetching user directory');
    } finally {
      setIsLoading(false);
    }
  };
  const handleCreateFacility = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (
      !facilityNameInput.trim() ||
      !facilityStreetInput.trim() ||
      !facilityPostalInput.trim() ||
      !facilityCityInput.trim() ||
      !facilityContactEmailInput.trim() ||
      !facilityContactPhoneInput.trim()
    ) {
      setErrorMsg(isDe
        ? 'Bitte alle tatsächlichen Einrichtungs-, Adress- und Geschäftskontaktdaten ausfüllen.'
        : 'Enter the facility name, real address and business contact details.');
      return;
    }

    try {
      const response = await apiFetch('/api/organizations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: facilityNameInput.trim(),
          type: facilityRecordType,
          contractNumber: facilityAgreementRef.trim() || undefined,
          addressStreet: facilityStreetInput.trim(),
          postalCode: facilityPostalInput.trim(),
          city: facilityCityInput.trim(),
          state: 'HE',
          contactEmail: facilityContactEmailInput.trim(),
          contactPhone: facilityContactPhoneInput.trim(),
        }),
      });
      const result = await parseJsonSafe<{ organization?: Organization; message?: string }>(response);
      if (!response.ok || !result?.organization) {
        setErrorMsg(result?.message || (isDe ? 'Einrichtung konnte nicht gespeichert werden.' : 'Facility could not be saved.'));
        return;
      }

      setOrganizations(previous => {
        const withoutDuplicate = previous.filter(item => item.id !== result.organization!.id);
        return [...withoutDuplicate, result.organization!].sort((a, b) => a.name.localeCompare(b.name));
      });
      setSuccessMsg(isDe
        ? 'Einrichtung gespeichert. Ein Benutzerkonto wird nur mit tatsächlicher Vertragsreferenz freigeschaltet.'
        : 'Facility saved. A facility login can only be provisioned with a real agreement reference.');
      setFacilityNameInput('');
      setFacilityAgreementRef('');
      setFacilityStreetInput('');
      setFacilityPostalInput('');
      setFacilityCityInput('');
      setFacilityContactEmailInput('');
      setFacilityContactPhoneInput('');
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : (isDe ? 'Netzwerkfehler.' : 'Network error.'));
    }
  };


  const [selectedOrganizationId, setSelectedOrganizationId] = useState('');

  const handleRoleChange = (newRole: Role) => {
    setRole(newRole);
    setSelectedOrganizationId('');
    setOrganization('');
    setContractNumber('');
    setFacilityAddress('');
    setVehicleRegNumber('');
    if (newRole === 'CLIENT_CLINIC') setFacilityType('CLINIC');
    else if (newRole === 'LAB_STAFF') setFacilityType('LABORATORY');
    else if (newRole === 'DRIVER') setFacilityType('COURIER');
    else setFacilityType('HQ');
  };

  const eligibleFacilities = organizations.filter(org =>
    org.active !== false &&
    Boolean(org.contractNumber) &&
    (role === 'LAB_STAFF'
      ? org.type === 'LABORATORY'
      : role === 'CLIENT_CLINIC'
        ? org.type === 'CLINIC' || org.type === 'HOSPITAL'
        : false)
  );

  const selectFacility = (id: string) => {
    setSelectedOrganizationId(id);
    const facility = organizations.find(org => org.id === id);
    if (!facility) {
      setOrganization('');
      setContractNumber('');
      setSelectedOrganizationId('');
      setFacilityAddress('');
      return;
    }
    setOrganization(facility.name);
    setContractNumber(facility.contractNumber || '');
    setFacilityAddress([facility.addressStreet, facility.postalCode, facility.city].filter(Boolean).join(', '));
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!email || !password || !name || !role) {
      setErrorMsg('Please complete all required fields.');
      return;
    }

    // Validate contract number requirement
    if ((role === 'CLIENT_CLINIC' || role === 'LAB_STAFF') && (!selectedOrganizationId || !contractNumber.trim())) {
      setErrorMsg(isDe
        ? 'Bitte zuerst eine aktive Einrichtung mit einer echten Vertragsreferenz auswählen.'
        : 'Select an active facility with its real agreement reference first.');
      return;
    }

    try {
      if (!token) {
        setErrorMsg('Authentication token missing. Please sign in again.');
        return;
      }

      const res = await apiFetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
          name: name.trim(),
          role,
          phone: phone.trim(),
          organization: organization.trim(),
          organizationId: selectedOrganizationId || undefined,
          contractNumber: contractNumber.trim(),
          facilityType,
          facilityAddress: facilityAddress.trim(),
          vehicleRegNumber: vehicleRegNumber.trim(),
        }),
      });

      const text = await res.text();
      let data: any = null;
      try {
        data = JSON.parse(text);
      } catch {
        // Not JSON
      }

      if (!res.ok) {
        setErrorMsg(data?.message || text || `Server error (${res.status})`);
        return;
      }

      setSuccessMsg(`User ${data?.user?.name || name} was successfully registered and saved.`);
      setCreatedCredentials({
        email,
        password,
        name,
        role,
        contractNumber: contractNumber || undefined,
      });

      // Clear fields
      setName('');
      setEmail('');
      setPassword('');
      setOrganization('');
      setContractNumber('');
      setFacilityAddress('');
      setPhone('');
      setVehicleRegNumber('');

      fetchUsers();
      fetchOrganizations();
    } catch (err: any) {
      setErrorMsg(err.message || 'Network error while creating user');
    }
  };

  const handleToggleActive = async (userId: string, currentActive: boolean) => {
    try {
      const res = await apiFetch(`/api/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ active: !currentActive }),
      });

      if (res.ok) {
        fetchUsers();
      }
    } catch (err) {
      console.error('Failed to toggle active status:', err);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to remove this user account?')) return;

    try {
      const res = await apiFetch(`/api/users/${userId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        fetchUsers();
      } else {
        const text = await res.text();
        let data: any = null;
        try {
          data = JSON.parse(text);
        } catch {
          // Not JSON
        }
        alert(data?.message || text || 'Could not delete user');
      }
    } catch (err) {
      console.error('Failed to delete user:', err);
    }
  };

  const copyCredentialsToClipboard = () => {
    if (!createdCredentials) return;
    const text = `--- MediGo Access Credentials ---
Name: ${createdCredentials.name}
Role: ${createdCredentials.role}
Email: ${createdCredentials.email}
Initial Password: ${createdCredentials.password}
${createdCredentials.contractNumber ? `Authorized Contract Number: ${createdCredentials.contractNumber}\n` : ''}
Login URL: ${window.location.origin}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const { dialogRef } = useAccessibleModal({ isOpen, onClose });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="user-mgmt-title">
      <div ref={dialogRef} tabIndex={-1} className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl overflow-hidden shadow-2xl text-slate-100 flex flex-col max-h-[92vh] my-auto">
        {/* Header */}
        <div className="bg-slate-800/90 border-b border-slate-700 p-4 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-950 border border-cyan-800 flex items-center justify-center text-cyan-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 id="user-mgmt-title" className="font-bold text-base text-white">
                  {isDe ? 'Personal- & Mandantenverwaltung' : 'Personnel & Facility Administration'}
                </h3>
                <span className="bg-amber-950 text-amber-400 border border-amber-800 text-[10px] font-mono px-2 py-0.5 rounded font-bold">
                  {isDe ? 'NUR ADMIN' : 'ADMIN ONLY'}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {isDe
                  ? 'Benutzer-Verifizierung, Rahmenverträge & Datenbank-Synchronisation'
                  : 'User Verification, Contract Provisioning & Supabase Persistence Control'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label={isDe ? 'Schließen' : 'Close'}
            className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-slate-800 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="bg-slate-950 border-b border-slate-800 px-4 flex items-center space-x-2 shrink-0">
          <button
            onClick={() => setActiveTab('LIST')}
            className={`py-3 px-3 text-xs font-bold border-b-2 transition-all flex items-center space-x-2 ${
              activeTab === 'LIST'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>{isDe ? 'Benutzerverzeichnis' : 'User Directory'} ({users.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('CREATE')}
            className={`py-3 px-3 text-xs font-bold border-b-2 transition-all flex items-center space-x-2 ${
              activeTab === 'CREATE'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span>{isDe ? 'Konto / Klinik anlegen' : 'Provision User or Facility'}</span>
          </button>

          <button
            onClick={() => setActiveTab('DATABASE')}
            className={`py-3 px-3 text-xs font-bold border-b-2 transition-all flex items-center space-x-2 ${
              activeTab === 'DATABASE'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Database className="w-4 h-4" />
            <span>
              {isDe ? 'Datenbank' : 'Supabase Database'} ({dbStatus?.tablesCreated ? (isDe ? 'Aktiv' : 'Active') : dbStatus?.supabaseConfigured ? (isDe ? 'Tabellen ausstehend' : 'Tables Pending') : (isDe ? 'Bereit' : 'Standby')})
            </span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4">
          {errorMsg && (
            <div className="bg-rose-950/80 border border-rose-800 text-rose-200 text-xs p-3 rounded-xl flex items-start space-x-2 animate-fade-in">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="bg-emerald-950/80 border border-emerald-800 text-emerald-200 text-xs p-3 rounded-xl flex items-start space-x-2 animate-fade-in">
              <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* TAB 1: USER & FACILITY DIRECTORY */}
          {activeTab === 'LIST' && (
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-400">
                {/* View Switcher: Personnel vs Facilities */}
                <div className="flex items-center space-x-1 bg-slate-900 border border-slate-800 p-1 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setDirectoryView('USERS')}
                    className={`px-3 py-1 rounded-md font-bold transition-all text-xs flex items-center space-x-1.5 ${
                      directoryView === 'USERS'
                        ? 'bg-cyan-500 text-slate-950 shadow'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>{isDe ? 'Personal & Fahrer' : 'Staff & Couriers'} ({users.length})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDirectoryView('FACILITIES')}
                    className={`px-3 py-1 rounded-md font-bold transition-all text-xs flex items-center space-x-1.5 ${
                      directoryView === 'FACILITIES'
                        ? 'bg-cyan-500 text-slate-950 shadow'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    <span>{isDe ? 'Kliniken & Verträge' : 'Facilities & Contracts'} ({organizations.length})</span>
                  </button>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => {
                      fetchUsers();
                      fetchOrganizations();
                    }}
                    className="text-cyan-400 hover:underline font-mono text-[11px] flex items-center space-x-1"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>{isDe ? 'Neu laden' : 'Refresh Table'}</span>
                  </button>
                </div>
              </div>

              {directoryView === 'USERS' ? (
                <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-900 text-slate-400 font-semibold border-b border-slate-800">
                      <tr>
                        <th className="p-3">User & Email</th>
                        <th className="p-3">Role</th>
                        <th className="p-3">Contract # / Vehicle</th>
                        <th className="p-3">Organization</th>
                        <th className="p-3 text-center">Status</th>
                        <th className="p-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {users.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-6 text-center text-slate-500 italic">
                            {isDe ? 'Keine Benutzer geladen.' : 'No users found.'}
                          </td>
                        </tr>
                      ) : (
                        users.map((u) => (
                          <tr key={u.id} className="hover:bg-slate-900/50 transition-colors">
                            <td className="p-3">
                              <div className="font-bold text-white flex items-center space-x-1.5">
                                <span>{u.name}</span>
                                {u.role === 'ADMIN' && <Crown className="w-3.5 h-3.5 text-amber-400" />}
                              </div>
                              <div className="text-[11px] text-slate-400 font-mono">{u.email}</div>
                            </td>
                            <td className="p-3">
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                                  u.role === 'ADMIN'
                                    ? 'bg-amber-950 text-amber-300 border border-amber-800'
                                    : u.role === 'DRIVER'
                                    ? 'bg-cyan-950 text-cyan-300 border border-cyan-800'
                                    : u.role === 'CLIENT_CLINIC'
                                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                                    : u.role === 'LAB_STAFF'
                                    ? 'bg-purple-950 text-purple-300 border border-purple-800'
                                    : 'bg-slate-800 text-slate-300 border border-slate-700'
                                }`}
                              >
                                {u.role}
                              </span>
                            </td>
                            <td className="p-3">
                              {u.contractNumber ? (
                                <span className="font-mono text-[11px] text-emerald-400 bg-emerald-950/70 border border-emerald-800 px-1.5 py-0.5 rounded font-bold">
                                  {u.contractNumber}
                                </span>
                              ) : u.vehicleRegNumber ? (
                                <span className="font-mono text-[11px] text-cyan-300 bg-cyan-950/70 border border-cyan-800 px-1.5 py-0.5 rounded">
                                  {u.vehicleRegNumber}
                                </span>
                              ) : (
                                <span className="text-slate-600 font-mono text-[11px]">N/A</span>
                              )}
                            </td>
                            <td className="p-3">
                              <div className="text-slate-300 truncate max-w-[180px]">{u.organization || '—'}</div>
                              {u.phone && <div className="text-[10px] text-slate-500 font-mono">{u.phone}</div>}
                            </td>
                            <td className="p-3 text-center">
                              <button
                                onClick={() => handleToggleActive(u.id, u.active !== false)}
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition-all ${
                                  u.active !== false
                                    ? 'bg-emerald-900/60 text-emerald-300 border border-emerald-700 hover:bg-emerald-900'
                                    : 'bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700'
                                }`}
                              >
                                {u.active !== false ? 'Active' : 'Suspended'}
                              </button>
                            </td>
                            <td className="p-3 text-right">
                              {u.id !== currentUser?.id ? (
                                <button
                                  onClick={() => handleDeleteUser(u.id)}
                                  className="text-slate-500 hover:text-rose-400 p-1 rounded hover:bg-rose-950/40 transition-colors"
                                  title={isDe ? 'Benutzerkonto löschen' : 'Delete user'}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              ) : (
                                <span className="text-[10px] text-amber-500 font-bold">{isDe ? 'Angemeldet' : 'Current user'}</span>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="space-y-4">
                  <form onSubmit={handleCreateFacility} className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3">
                    <div className="space-y-1">
                      <h4 className="font-bold text-sm text-white">{isDe ? 'Tatsächliche medizinische Einrichtung registrieren' : 'Register an actual healthcare facility'}</h4>
                      <p className="text-[11px] leading-5 text-slate-400">
                        {isDe
                          ? 'Nur echte Einrichtungen und verifizierte Geschäftskontakte eintragen. Keine Testnamen, erfundenen Vertragsnummern oder privaten Kontaktdaten verwenden.'
                          : 'Enter only real facilities and verified business contacts. Do not use sample names, invented agreement references or private contact details.'}
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      <label className="space-y-1">
                        <span className="block text-[11px] font-semibold text-slate-300">{isDe ? 'Einrichtungsname' : 'Facility name'}</span>
                        <input required value={facilityNameInput} onChange={event => setFacilityNameInput(event.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-900 p-2 text-sm text-white" placeholder={isDe ? 'Tatsächlicher Name' : 'Actual legal name'}/>
                      </label>
                      <label className="space-y-1">
                        <span className="block text-[11px] font-semibold text-slate-300">{isDe ? 'Einrichtungstyp' : 'Facility type'}</span>
                        <select value={facilityRecordType} onChange={event => setFacilityRecordType(event.target.value as OrganizationType)} className="w-full rounded-lg border border-slate-700 bg-slate-900 p-2 text-sm text-white">
                          <option value="LABORATORY">{isDe ? 'Labor' : 'Laboratory'}</option>
                          <option value="CLINIC">{isDe ? 'Klinik' : 'Clinic'}</option>
                          <option value="HOSPITAL">{isDe ? 'Krankenhaus' : 'Hospital'}</option>
                          <option value="CARE_HOME">{isDe ? 'Pflegeeinrichtung' : 'Care home'}</option>
                          <option value="PHARMACY">{isDe ? 'Apotheke' : 'Pharmacy'}</option>
                        </select>
                      </label>
                      <label className="space-y-1">
                        <span className="block text-[11px] font-semibold text-slate-300">{isDe ? 'Echte Vertragsreferenz (optional, nur falls vereinbart)' : 'Real agreement reference (optional, only if agreed)'}</span>
                        <input value={facilityAgreementRef} onChange={event => setFacilityAgreementRef(event.target.value.toUpperCase())} className="w-full rounded-lg border border-slate-700 bg-slate-900 p-2 text-sm text-white font-mono" placeholder={isDe ? 'Keine Nummer erfinden' : 'Do not invent a number'}/>
                      </label>
                      <label className="space-y-1 sm:col-span-2">
                        <span className="block text-[11px] font-semibold text-slate-300">{isDe ? 'Straße und Hausnummer' : 'Street address'}</span>
                        <input required value={facilityStreetInput} onChange={event => setFacilityStreetInput(event.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-900 p-2 text-sm text-white" placeholder={isDe ? 'Tatsächliche Anschrift' : 'Real street address'}/>
                      </label>
                      <label className="space-y-1">
                        <span className="block text-[11px] font-semibold text-slate-300">{isDe ? 'Postleitzahl' : 'Postal code'}</span>
                        <input required value={facilityPostalInput} onChange={event => setFacilityPostalInput(event.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-900 p-2 text-sm text-white"/>
                      </label>
                      <label className="space-y-1">
                        <span className="block text-[11px] font-semibold text-slate-300">{isDe ? 'Stadt' : 'City'}</span>
                        <input required value={facilityCityInput} onChange={event => setFacilityCityInput(event.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-900 p-2 text-sm text-white"/>
                      </label>
                      <label className="space-y-1">
                        <span className="block text-[11px] font-semibold text-slate-300">{isDe ? 'Geschäftliche E-Mail' : 'Business contact email'}</span>
                        <input required type="email" value={facilityContactEmailInput} onChange={event => setFacilityContactEmailInput(event.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-900 p-2 text-sm text-white"/>
                      </label>
                      <label className="space-y-1">
                        <span className="block text-[11px] font-semibold text-slate-300">{isDe ? 'Geschäftliche Telefonnummer' : 'Business phone'}</span>
                        <input required type="tel" value={facilityContactPhoneInput} onChange={event => setFacilityContactPhoneInput(event.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-900 p-2 text-sm text-white"/>
                      </label>
                    </div>
                    <div className="flex justify-end">
                      <button type="submit" className="rounded-lg bg-cyan-700 hover:bg-cyan-600 px-4 py-2 text-xs font-bold text-white">{isDe ? 'Einrichtung speichern' : 'Save facility'}</button>
                    </div>
                  </form>
                  <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-900 text-slate-400 font-semibold border-b border-slate-800">
                      <tr>
                        <th className="p-3">Facility Name</th>
                        <th className="p-3">Facility Classification</th>
                        <th className="p-3">Contract Number</th>
                        <th className="p-3">Address & Region</th>
                        <th className="p-3">Contact</th>
                        <th className="p-3 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {organizations.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-6 text-center text-slate-500 italic">
                            {isDe ? 'Keine Einrichtungen geladen.' : 'No facilities found.'}
                          </td>
                        </tr>
                      ) : (
                        organizations.map((org) => (
                          <tr key={org.id} className="hover:bg-slate-900/50 transition-colors">
                            <td className="p-3">
                              <div className="font-bold text-white flex items-center space-x-1.5">
                                <Building2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                                <span>{org.name}</span>
                              </div>
                              <div className="text-[10px] text-slate-500 font-mono">{org.id}</div>
                            </td>
                            <td className="p-3">
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                                  org.type === 'HOSPITAL' || org.type === 'CLINIC'
                                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                                    : org.type === 'LABORATORY'
                                    ? 'bg-purple-950 text-purple-300 border border-purple-800'
                                    : 'bg-blue-950 text-blue-300 border border-blue-800'
                                }`}
                              >
                                {org.type}
                              </span>
                            </td>
                            <td className="p-3">
                              {org.contractNumber ? (
                                <span className="font-mono text-[11px] text-cyan-300 bg-cyan-950/70 border border-cyan-800 px-2 py-0.5 rounded font-bold">
                                  {org.contractNumber}
                                </span>
                              ) : (
                                <span className="text-slate-600 font-mono text-[11px]">N/A</span>
                              )}
                            </td>
                            <td className="p-3 text-slate-300">
                              <div>{org.addressStreet}</div>
                              <div className="text-[11px] text-slate-400">
                                {org.postalCode} {org.city} ({org.state})
                              </div>
                            </td>
                            <td className="p-3">
                              <div className="text-slate-300 font-mono text-[11px]">{org.contactEmail}</div>
                              <div className="text-slate-500 text-[10px]">{org.contactPhone}</div>
                            </td>
                            <td className="p-3 text-center">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-900/60 text-emerald-300 border border-emerald-700">
                                {org.active ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: PROVISION NEW USER OR FACILITY */}
          {activeTab === 'CREATE' && (
            <div className="space-y-4">
              {createdCredentials && (
                <div className="bg-emerald-950/70 border border-emerald-700 p-4 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-300 flex items-center space-x-1.5">
                      <Key className="w-4 h-4" />
                      <span>Account Credentials Ready to Hand Over:</span>
                    </span>
                    <button
                      onClick={copyCredentialsToClipboard}
                      className="px-2.5 py-1 bg-emerald-800 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center space-x-1 transition-all"
                    >
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'Copied!' : 'Copy Credentials'}</span>
                    </button>
                  </div>
                  <div className="bg-slate-950/80 p-3 rounded-lg font-mono text-xs space-y-1 text-slate-200">
                    <div>
                      <span className="text-slate-400">Name:</span> {createdCredentials.name}
                    </div>
                    <div>
                      <span className="text-slate-400">Email:</span> {createdCredentials.email}
                    </div>
                    <div>
                      <span className="text-slate-400">Temporary Password:</span>{' '}
                      <span className="text-cyan-400 font-bold">{createdCredentials.password}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Role:</span> {createdCredentials.role}
                    </div>
                    {createdCredentials.contractNumber && (
                      <div>
                        <span className="text-slate-400">Contract Number:</span>{' '}
                        <span className="text-emerald-400 font-bold">{createdCredentials.contractNumber}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <form onSubmit={handleCreateUser} className="space-y-4 text-xs">
                {/* Role Selection */}
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-200 block">Select Account Classification *</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <button
                      type="button"
                      onClick={() => handleRoleChange('CLIENT_CLINIC')}
                      className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all ${
                        role === 'CLIENT_CLINIC'
                          ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <Building2 className="w-4 h-4 mb-1 text-emerald-400" />
                      <span className="font-bold">{isDe ? "Klinik / Krankenhaus" : "Clinic / hospital"}</span>
                      <span className="text-[10px] opacity-75">Requires Contract #</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRoleChange('LAB_STAFF')}
                      className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all ${
                        role === 'LAB_STAFF'
                          ? 'bg-purple-950/60 border-purple-500 text-purple-300'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <FlaskConical className="w-4 h-4 mb-1 text-purple-400" />
                      <span className="font-bold">{isDe ? "Labor" : "Laboratory"}</span>
                      <span className="text-[10px] opacity-75">Requires Contract #</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRoleChange('DRIVER')}
                      className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all ${
                        role === 'DRIVER'
                          ? 'bg-cyan-950/60 border-cyan-500 text-cyan-300'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <Truck className="w-4 h-4 mb-1 text-cyan-400" />
                      <span className="font-bold">{isDe ? "Kurier" : "Courier"}</span>
                      <span className="text-[10px] opacity-75">Driver Profile</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRoleChange('DISPATCHER')}
                      className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all ${
                        role === 'DISPATCHER'
                          ? 'bg-blue-950/60 border-blue-500 text-blue-300'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <ShieldCheck className="w-4 h-4 mb-1 text-blue-400" />
                      <span className="font-bold">{isDe ? "Disposition" : "Dispatcher"}</span>
                      <span className="text-[10px] opacity-75">Dispatch Staff</span>
                    </button>
                  </div>
                </div>

                {/* Primary Credentials */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-300">Staff / Facility Contact Name *</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={isDe ? "Tatsächlicher Name des Mitarbeiters" : "Actual staff member name"}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-300">Login Email Address *</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={isDe ? "Geschäftliche E-Mail-Adresse" : "Business email address"}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-cyan-500"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-300">Initial Password *</label>
                    <input
                      type="text"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={isDe ? "Mindestens 12 Zeichen" : "At least 12 characters"}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-cyan-500"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-300">{isDe ? 'Zugeordnete Einrichtung' : 'Linked facility'}</label>
                    {(role === 'CLIENT_CLINIC' || role === 'LAB_STAFF') ? (
                      <input
                        type="text"
                        value={organization}
                        readOnly
                        placeholder={isDe ? 'Über die verifizierte Einrichtung auswählen' : 'Select from verified facilities below'}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-400"
                      />
                    ) : (
                      <input
                        type="text"
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                        placeholder={isDe ? 'Nur tatsächliche Organisation angeben' : 'Enter an actual organization only'}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                      />
                    )}
                  </div>
                </div>

                {/* Contract Number & Facility Address (For Clinics / Labs) */}
                {(role === 'CLIENT_CLINIC' || role === 'LAB_STAFF') && (
                  <div className="bg-emerald-950/30 border border-emerald-800/80 p-3.5 rounded-xl space-y-3 animate-fade-in">
                    <div className="flex items-center space-x-2 text-emerald-300 font-bold">
                      <FileSpreadsheet className="w-4 h-4" />
                      <span>Authorized Transport Contract & Facility Specifications</span>
                    </div>

                    <div className="space-y-3">
                      <label className="block space-y-1">
                        <span className="font-semibold text-emerald-200">{isDe ? 'Aktive registrierte Einrichtung mit Vereinbarung' : 'Active registered facility with agreement'} *</span>
                        <select
                          value={selectedOrganizationId}
                          onChange={event => selectFacility(event.target.value)}
                          required
                          className="w-full bg-slate-950 border border-emerald-700/80 rounded-xl px-3 py-2 text-white"
                        >
                          <option value="">{isDe ? 'Einrichtung auswählen …' : 'Select a facility …'}</option>
                          {eligibleFacilities.map(facility => (
                            <option key={facility.id} value={facility.id}>
                              {facility.name} · {facility.contractNumber}
                            </option>
                          ))}
                        </select>
                      </label>
                      {eligibleFacilities.length === 0 && (
                        <p className="rounded-lg border border-amber-700/60 bg-amber-950/25 p-3 text-[11px] leading-5 text-amber-100/85">
                          {isDe
                            ? 'Keine aktive Einrichtung mit echter Vertragsreferenz vorhanden. Zuerst eine tatsächliche Einrichtung im Reiter „Kliniken & Verträge“ registrieren und erst nach Vereinbarung eine echte Referenz hinterlegen.'
                            : 'No active facility with a real agreement reference is available. Register the actual facility in the Facilities tab first and add an agreement reference only after it has genuinely been agreed.'}
                        </p>
                      )}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <span className="block text-[11px] font-semibold text-slate-400">{isDe ? 'Vereinbarungsreferenz (aus Einrichtungsdatensatz)' : 'Agreement reference (from facility record)'}</span>
                          <div className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-slate-300">{contractNumber || '—'}</div>
                        </div>
                        <div className="space-y-1">
                          <span className="block text-[11px] font-semibold text-slate-400">{isDe ? 'Einrichtungsanschrift (aus Datensatz)' : 'Facility address (from record)'}</span>
                          <div className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-slate-300 min-h-[38px]">{facilityAddress || '—'}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Vehicle details (For Drivers) */}
                {role === 'DRIVER' && (
                  <div className="bg-cyan-950/30 border border-cyan-800/80 p-3.5 rounded-xl space-y-3 animate-fade-in">
                    <div className="flex items-center space-x-2 text-cyan-300 font-bold">
                      <Truck className="w-4 h-4" />
                      <span>Driver & Fleet Vehicle Configuration</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="font-semibold text-cyan-200">Vehicle Registration Number</label>
                        <input
                          type="text"
                          value={vehicleRegNumber}
                          onChange={(e) => setVehicleRegNumber(e.target.value.toUpperCase())}
                          placeholder={isDe ? "Nur tatsächliches Kennzeichen" : "Actual vehicle registration only"}
                          className="w-full bg-slate-950 border border-cyan-700 rounded-xl px-3 py-2 text-white font-mono text-cyan-300 focus:outline-none focus:border-cyan-500"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="font-semibold text-slate-300">Courier Mobile Phone</label>
                        <input
                          type="text"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+49 …"
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-cyan-500"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl shadow-lg shadow-cyan-950 text-xs flex items-center space-x-2 active:scale-95 transition-all"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Create User & Issue Credentials</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 3: SUPABASE DATABASE INTEGRATION */}
          {activeTab === 'DATABASE' && (
            <div className="space-y-4 text-xs">
              {/* Connection & Table Status Header */}
              <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <Database className="w-5 h-5 text-cyan-400" />
                    <div>
                      <h4 className="font-bold text-sm text-white">Supabase PostgreSQL Connection</h4>
                      <p className="text-[11px] text-slate-400">
                        {isDe ? "Technischer Datenbankstatus – kein Nachweis einer Transportfreigabe." : "Technical database status — not evidence of transport authorisation."}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={async () => {
                        setIsVerifyingDb(true);
                        await refreshDbStatus();
                        await fetchUsers();
                        setIsVerifyingDb(false);
                      }}
                      disabled={isVerifyingDb}
                      className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs flex items-center space-x-1.5 transition-all border border-slate-700 font-medium"
                      title="Check server database tables and readiness"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${isVerifyingDb ? 'animate-spin' : ''}`} />
                      <span>{isVerifyingDb ? 'Checking...' : 'Check Connection'}</span>
                    </button>

                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-mono font-bold ${
                        dbStatus?.tablesCreated && dbStatus.existingDataReviewed !== false
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : dbStatus?.tablesCreated
                            ? 'bg-amber-950 text-amber-300 border border-amber-800'
                            : dbStatus?.supabaseConfigured
                              ? 'bg-amber-950 text-amber-300 border border-amber-800'
                              : 'bg-rose-950 text-rose-300 border border-rose-800'
                      }`}
                    >
                      {dbStatus?.tablesCreated && dbStatus.existingDataReviewed !== false
                        ? (isDe ? 'Tabellen verfügbar' : 'Tables available')
                        : dbStatus?.tablesCreated && dbStatus.existingDataReviewed === false
                          ? (isDe ? 'Datenprüfung erforderlich' : 'Existing data review required')
                          : dbStatus?.supabaseConfigured
                            ? (isDe ? 'Tabellen fehlen' : 'Tables missing')
                            : (isDe ? 'Datenbank nicht verfügbar' : 'Database unavailable')}
                    </span>
                  </div>
                </div>

                {/* Status Callout Banner */}
                {dbStatus?.supabaseConfigured && !dbStatus?.tablesCreated ? (
                  <div className="bg-amber-950/60 border border-amber-700/80 p-3 rounded-lg flex items-start space-x-3 text-amber-200">
                    <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-bold text-xs text-amber-300">
                        Supabase Project Connected, but Database Tables Have Not Been Created Yet
                      </p>
                      <p className="text-[11px] text-amber-200/90 leading-relaxed">
                        The server database is configured, but one or more required tables are missing. Review and apply the SQL migration in your Supabase SQL Editor.
                      </p>
                    </div>
                  </div>
                ) : dbStatus?.tablesCreated && dbStatus.existingDataReviewed === false ? (
                  <div className="bg-amber-950/60 border border-amber-700/80 p-3 rounded-lg flex items-start space-x-3 text-amber-200">
                    <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-bold text-xs text-amber-300">
                        {isDe ? 'Bestehende Datenprüfung nicht bestätigt' : 'Existing database data has not been reviewed'}
                      </p>
                      <p className="text-[11px] leading-relaxed">
                        {isDe
                          ? 'Die Datenbank ist erreichbar. Benutzer-, Einrichtungs-, Auftrags- und Auditdaten bleiben verborgen, bis der Betreiber echte Datensätze von alten Testdaten unterschieden und MEDIGO_EXISTING_DATA_REVIEWED=true gesetzt hat. Keine Datensätze werden automatisch gelöscht.'
                          : 'The database is reachable. User, facility, shipment and audit records remain hidden until the owner has distinguished genuine records from legacy test data and set MEDIGO_EXISTING_DATA_REVIEWED=true. No records are automatically deleted.'}
                      </p>
                    </div>
                  </div>
                ) : dbStatus?.tablesCreated ? (
                  <div className="bg-emerald-950/60 border border-emerald-700/80 p-3 rounded-lg flex items-start space-x-3 text-emerald-200">
                    <Check className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-xs text-emerald-300">
                        {isDe ? 'Erforderliche Datenbanktabellen erreichbar' : 'Required database tables are reachable'}
                      </p>
                      <p className="text-[11px] text-emerald-200/90">
                        {isDe ? 'Die erforderlichen Datenbanktabellen sind erreichbar. Bestehende Datensätze bleiben bis zur gesonderten Betreiberprüfung gesperrt.' : 'Required database tables are reachable. Existing records remain hidden until the owner completes the separate data review.'}
                      </p>
                    </div>
                  </div>
                ) : null}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                    <span className="text-[10px] text-slate-500 block">Total Users</span>
                    <span className="text-base font-bold text-white font-mono">{dbStatus?.userCount || 0}</span>
                  </div>
                  <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                    <span className="text-[10px] text-slate-500 block">Active Orders</span>
                    <span className="text-base font-bold text-white font-mono">{dbStatus?.orderCount || 0}</span>
                  </div>
                  <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 col-span-2">
                    <span className="text-[10px] text-slate-500 block">{isDe ? 'Serververbindung' : 'Server connection'}</span>
                    <span className="text-xs font-mono text-slate-300 truncate block">
                      {dbStatus?.supabaseConfigured ? (isDe ? 'Serverseitige Zugangsdaten konfiguriert' : 'Server-side credentials configured') : (isDe ? 'Nicht konfiguriert' : 'Not configured')}
                    </span>
                  </div>
                </div>
              </div>

              {/* SQL Migration Assistant */}
              <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h5 className="font-bold text-slate-200 flex items-center space-x-2">
                      <FileCode className="w-4 h-4 text-cyan-400" />
                      <span>PostgreSQL Migration Script (supabase-schema.sql)</span>
                    </h5>
                    <p className="text-[11px] text-slate-400">
                      Creates the required tables without inserting demo facilities or customer records.
                    </p>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => {
                        if (sqlCode) {
                          navigator.clipboard.writeText(sqlCode);
                          setIsSqlCopied(true);
                          setTimeout(() => setIsSqlCopied(false), 3000);
                        }
                      }}
                      className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-lg text-xs flex items-center space-x-1.5 transition-all shadow-md active:scale-95"
                    >
                      {isSqlCopied ? <Check className="w-3.5 h-3.5 text-emerald-200" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{isSqlCopied ? 'SQL Copied!' : 'Copy SQL Script'}</span>
                    </button>

                    <a
                      href="https://supabase.com/dashboard"
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-lg text-xs flex items-center space-x-1.5 transition-all border border-slate-700"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Open Supabase</span>
                    </a>
                  </div>
                </div>

                {/* Step Instructions */}
                <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-lg space-y-2 text-[11px] text-slate-300">
                  <span className="font-bold text-white text-xs block">Execution Instructions:</span>
                  <ol className="list-decimal list-inside space-y-1.5 text-slate-400">
                    <li>Click <strong>Copy SQL Script</strong> above (or copy from the box below).</li>
                    <li>Go to your Supabase project dashboard and click <strong>SQL Editor</strong> on the left.</li>
                    <li>Click <strong>New Query</strong>, paste the script, and click <strong>Run</strong> (Ctrl+Enter).</li>
                    <li>Return here and click <strong>Check Connection</strong> — your tables will immediately turn active!</li>
                  </ol>
                </div>

                {/* SQL Preview Box */}
                {sqlCode && (
                  <div className="relative">
                    <pre className="font-mono text-[10px] leading-relaxed bg-slate-900 p-3 rounded-lg border border-slate-800 text-cyan-300 max-h-48 overflow-y-auto whitespace-pre font-normal">
                      {sqlCode}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-950 border-t border-slate-800 p-3 px-5 flex items-center justify-between text-xs text-slate-500 shrink-0">
          <span>Signed in as: {currentUser?.name} ({currentUser?.role})</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
