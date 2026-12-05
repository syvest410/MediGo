/**
 * MediGo pre-launch company profile.
 *
 * Do not turn the planned Wiesbaden base into a registered-office address.
 * Do not invent an operator name, legal form, contacts, registrations,
 * tax status, authority approvals, data protection officer or certificates.
 * Complete this profile from the actual business registration and signed provider records.
 */

export interface CompanyCertificate {
  name: string;
  issuer: string;
  number: string;
  validUntil: string;
}

export interface CompanyConfig {
  name: string;
  legalForm: string;
  brandName: string;
  preLaunch: boolean;
  operatingBase: string;
  address: {
    street: string;
    zip: string;
    city: string;
    state: string;
    country: string;
  };
  contact: {
    email: string;
    phone: string;
    dispatchPhone: string;
    emergencyPhone?: string;
  };
  representatives: string[];
  register: {
    court: string;
    number: string;
  };
  vatId: string;
  wirtschaftId: string;
  supervisoryAuthority: {
    name: string;
    address: string;
  };
  serviceAreas: string[];
  operatingHours: {
    regular: string;
    specimenDispatch: string;
  };
  dataProtectionOfficer?: {
    name: string;
    email: string;
    phone?: string;
  };
  dataProcessors: {
    hosting: {
      provider: string;
      location: string;
      contractBasis: string;
    };
    database: {
      provider: string;
      location: string;
      contractBasis: string;
    };
  };
  heldCertificates: CompanyCertificate[];
}

export const companyConfig: CompanyConfig = {
  name: '',
  legalForm: '',
  brandName: 'MediGo',
  preLaunch: true,
  operatingBase: 'Wiesbaden, Hessen (planned pilot base; not a registered business address)',
  address: {
    street: '',
    zip: '',
    city: '',
    state: 'Hessen',
    country: 'Deutschland',
  },
  contact: {
    email: '',
    phone: '',
    dispatchPhone: '',
  },
  representatives: [],
  register: {
    court: '',
    number: '',
  },
  vatId: '',
  wirtschaftId: '',
  supervisoryAuthority: {
    name: '',
    address: '',
  },
  serviceAreas: [
    'Wiesbaden, Hessen (planned starting area only; no service radius or operating hours are promised)',
  ],
  operatingHours: {
    regular: 'Noch kein Geschäftsbetrieb; keine Aufträge werden angenommen.',
    specimenDispatch: 'Nicht verfügbar – Pilotbetrieb noch nicht freigegeben.',
  },
  // Add a data protection officer only if one is legally required or appointed.
  dataProtectionOfficer: undefined,
  dataProcessors: {
    hosting: {
      provider: 'Vercel (deployment integration in this repository; actual project configuration and legal terms must be verified)',
      location: 'Not verified – check the actual project region, logs, backups and subprocessors',
      contractBasis: 'Not verified – do not claim a signed Art. 28 GDPR agreement or transfer safeguards until checked',
    },
    database: {
      provider: 'Supabase PostgreSQL (database integration in this repository; actual project and region must be verified)',
      location: 'Not verified – check the actual project region, backups and subprocessors',
      contractBasis: 'Not verified – do not claim a signed Art. 28 GDPR agreement or transfer safeguards until checked',
    },
  },
  heldCertificates: [],
};

/**
 * Missing information required to prepare a proper provider notice.
 * Optional fields (e.g. register number, VAT ID, DPO and supervisory authority)
 * must be shown only when they genuinely apply.
 */
export function getUnfilledCompanyPlaceholders(): string[] {
  const required: Array<[string, string]> = [
    ['name', companyConfig.name],
    ['address.street', companyConfig.address.street],
    ['address.zip', companyConfig.address.zip],
    ['address.city', companyConfig.address.city],
    ['contact.email', companyConfig.contact.email],
  ];

  const missing = required
    .filter(([, value]) => !value || !value.trim() || /\[.*\]/.test(value))
    .map(([field]) => field);

  if (companyConfig.contact.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(companyConfig.contact.email.trim())) {
    missing.push('contact.email: invalid format');
  }
  if (Boolean(companyConfig.register.court.trim()) !== Boolean(companyConfig.register.number.trim())) {
    missing.push('register_details: incomplete pair');
  }
  if (Boolean(companyConfig.supervisoryAuthority.name.trim()) !== Boolean(companyConfig.supervisoryAuthority.address.trim())) {
    missing.push('supervisory_authority: incomplete name/address');
  }

  if (companyConfig.preLaunch) missing.push('business_status: pre-launch only');
  if (
    companyConfig.dataProcessors.hosting.location.startsWith('Not verified')
    || companyConfig.dataProcessors.database.location.startsWith('Not verified')
  ) {
    missing.push('data_processor_locations_and_transfer_review');
  }
  if (
    companyConfig.dataProcessors.hosting.contractBasis.startsWith('Not verified')
    || companyConfig.dataProcessors.database.contractBasis.startsWith('Not verified')
  ) {
    missing.push('data_processing_agreements_and_transfer_safeguards');
  }

  return missing;
}

export function isCompanyProfileReadyForPublication(): boolean {
  return getUnfilledCompanyPlaceholders().length === 0;
}
