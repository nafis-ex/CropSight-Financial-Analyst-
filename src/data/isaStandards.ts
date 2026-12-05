import { AuditingStandardDoc } from '../types/financial';
import { ISA_STANDARDS_PART1 } from './isaStandardsPart1';
import { ISA_STANDARDS_PART2 } from './isaStandardsPart2';

export const ISA_STANDARDS: AuditingStandardDoc[] = [
  ...ISA_STANDARDS_PART1,
  ...ISA_STANDARDS_PART2,
];
