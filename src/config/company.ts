/**
 * MediGo Hessen - Company & Regulatory Information Configuration
 * 
 * ACHTUNG: Niemals rechtliche, firmenbezogene, genehmigungs- oder
 * behördliche Daten erfinden. Alle Stammdaten müssen zentral hier gepflegt werden.
 * Platzhalter im Format [PLATZHALTER EINTRAGEN] sind bei Inbetriebnahme auszufüllen.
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
  name: '[FIRMENNAME EINTRAGEN]',
  legalForm: '[RECHTSFORM EINTRAGEN, Z.B. GMBH]',
  brandName: 'MediGo',
  address: {
    street: '[STRASSE UND HAUSNUMMER EINTRAGEN]',
    zip: '[POSTLEITZAHL EINTRAGEN]',
    city: '[STADT EINTRAGEN, Z.B. WIESBADEN]',
    state: 'Hessen',
    country: 'Deutschland',
  },
  contact: {
    email: '[KONTAKT-E-MAIL EINTRAGEN, Z.B. INFO@MEDIGO-HESSEN.DE]',
    phone: '[TELEFONNUMMER EINTRAGEN]',
    dispatchPhone: '[DISPOSITION-TELEFONNUMMER EINTRAGEN]',
    emergencyPhone: '[NOTFALL-TELEFONNUMMER EINTRAGEN]',
  },
  representatives: ['[GESCHÄFTSFÜHRER / VERTRETUNGSBERECHTIGTE EINTRAGEN]'],
  register: {
    court: '[AMTSGERICHT EINTRAGEN, Z.B. AMTSGERICHT WIESBADEN]',
    number: '[HANDELSREGISTERNUMMER EINTRAGEN, Z.B. HRB 12345]',
  },
  vatId: '[UST-IDNR. EINTRAGEN, Z.B. DE123456789]',
  supervisoryAuthority: {
    name: '[ZUSTÄNDIGE AUFSICHTSBEHÖRDE EINTRAGEN, Z.B. REGIERUNGSPRÄSIDIUM DARMSTADT]',
    address: '[ANSCHRIFT DER AUFSICHTSBEHÖRDE EINTRAGEN]',
  },
  serviceAreas: [
    'Wiesbaden & Rheingau-Taunus',
    'Frankfurt am Main & Main-Taunus',
    'Mainz & Rheinhessen',
    'Darmstadt & Kreis Groß-Gerau',
    'Offenbach am Main & Kreis Offenbach',
  ],
  operatingHours: {
    regular: 'Mo–Fr 07:00–19:00 Uhr',
    specimenDispatch: 'Bereitschaft für dringende Laborproben nach individueller Vereinbarung',
  },
  dataProtectionOfficer: {
    name: '[DATENSCHUTZBEAUFTRAGTER EINTRAGEN ODER ENTFERNEN]',
    email: '[DATENSCHUTZ-E-MAIL EINTRAGEN, Z.B. DATENSCHUTZ@MEDIGO-HESSEN.DE]',
    phone: '[TELEFON DATENSCHUTZBEAUFTRAGTER EINTRAGEN]',
  },
  dataProcessors: {
    hosting: {
      provider: 'Vercel Inc. (340 S Lemon Ave #4133, Walnut, CA 91789, USA)',
      location: '[SERVER-STANDORT VERCEL EINTRAGEN / EU-REGION FRANKFURT PRÜFEN]',
      contractBasis: 'Data Processing Addendum (DPA) mit Standardvertragsklauseln (SCCs)',
    },
    database: {
      provider: 'Supabase Inc. (970 Folsom St, San Francisco, CA 94107, USA)',
      location: '[SERVER-STANDORT SUPABASE EINTRAGEN / AWS FRANKFURT (eu-central-1) PRÜFEN]',
      contractBasis: 'Data Processing Agreement (DPA) mit Standardvertragsklauseln (SCCs)',
    },
  },
  // Nur offiziell vorliegende, geprüfte Zertifikate hier eintragen.
  heldCertificates: [],
};

/**
 * Scan for unfilled placeholder markers in configuration
 */
export function getUnfilledCompanyPlaceholders(): string[] {
  const unfilled: string[] = [];
  const placeholderRegex = /\[.*EINTRAGEN.*\]/;

  function inspect(obj: any, prefix = ''): void {
    if (!obj) return;
    if (typeof obj === 'string') {
      if (placeholderRegex.test(obj)) {
        unfilled.push(`${prefix}: "${obj}"`);
      }
    } else if (Array.isArray(obj)) {
      obj.forEach((item, index) => inspect(item, `${prefix}[${index}]`));
    } else if (typeof obj === 'object') {
      Object.keys(obj).forEach(key => {
        const fullKey = prefix ? `${prefix}.${key}` : key;
        inspect(obj[key], fullKey);
      });
    }
  }

  inspect(companyConfig);
  return unfilled;
}
