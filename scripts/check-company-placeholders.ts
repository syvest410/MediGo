import { getUnfilledCompanyPlaceholders } from '../src/config/company';

const unfilled = getUnfilledCompanyPlaceholders();

if (unfilled.length > 0) {
  console.warn('\n======================================================================');
  console.warn('⚠️  [BUILD WARNING] UNFILLED LEGAL & COMPANY PLACEHOLDERS DETECTED:');
  console.warn('   The following fields in src/config/company.ts contain placeholders');
  console.warn('   and must be completed with verified corporate data before production:');
  console.warn('======================================================================');
  unfilled.forEach(item => {
    console.warn(` - ${item}`);
  });
  console.warn('======================================================================\n');
} else {
  console.log('✓ All company and legal placeholders in src/config/company.ts are complete.');
}
