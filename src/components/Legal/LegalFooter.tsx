import React from 'react';
import { Shield, FileText } from 'lucide-react';
import { companyConfig } from '../../config/company';

interface LegalFooterProps {
  onNavigate: (path: string) => void;
  isNightShift?: boolean;
}

export const LegalFooter: React.FC<LegalFooterProps> = ({ onNavigate, isNightShift = false }) => {
  return (
    <footer 
      role="contentinfo" 
      className={`border-t py-6 px-4 sm:px-6 transition-colors text-xs ${
        isNightShift 
          ? 'bg-slate-950 border-slate-800 text-slate-400' 
          : 'bg-white border-slate-200 text-slate-600'
      }`}
    >
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Brand & Regulatory Transport standard note */}
        <div className="flex flex-col sm:flex-row items-center gap-2 text-center sm:text-left">
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {companyConfig.brandName} • Medizinische Kurierlogistik Hessen
          </span>
          <span className="hidden sm:inline text-slate-400 dark:text-slate-600">|</span>
          <span className="text-slate-500 dark:text-slate-400">
            Transport nach ADR / UN 3373 (Verpackungsanweisung P650)
          </span>
        </div>

        {/* Public Legal Navigation links */}
        <nav aria-label="Rechtliche Navigation" className="flex items-center gap-6">
          <button
            onClick={() => onNavigate('/impressum')}
            className="hover:underline font-medium text-slate-700 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded px-2 min-h-[44px] flex items-center"
          >
            Impressum
          </button>
          <span className="text-slate-300 dark:text-slate-700 select-none">•</span>
          <button
            onClick={() => onNavigate('/datenschutz')}
            className="hover:underline font-medium text-slate-700 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded px-2 min-h-[44px] flex items-center"
          >
            Datenschutz
          </button>
        </nav>
      </div>
    </footer>
  );
};
