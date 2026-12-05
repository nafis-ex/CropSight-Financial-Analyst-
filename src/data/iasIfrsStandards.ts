import { AccountingStandardDoc } from '../types/financial';
import { IAS_STANDARDS } from './iasStandardsPart';
import { IFRS_STANDARDS } from './ifrsStandardsPart';

export const IAS_IFRS_STANDARDS: AccountingStandardDoc[] = [
  ...IAS_STANDARDS,
  ...IFRS_STANDARDS,
];
