import { AuditingStandardDoc } from '../types/financial';

export const ISA_STANDARDS_PART2: AuditingStandardDoc[] = [
  {
    code: 'ISA 500',
    series: '500',
    seriesLabel: '500–599 Audit Evidence',
    title: 'Audit Evidence',
    effectiveNote: 'Effective 15 Dec 2009',
    objective:
      'Design and perform audit procedures to obtain Sufficient (quantity) and Appropriate (relevance & reliability) Audit Evidence to draw reasonable conclusions supporting the opinion.',
    keyRequirements: [
      'Reliability Hierarchy: External independent sources > Internally generated under strong controls > Direct auditor observation > Oral inquiry (weakest alone).',
      'Information Produced by the Entity (IPE): Must verify BOTH Accuracy and Completeness before relying on client system reports/aging schedules.',
      'Management’s Expert: If audit evidence relies on a client-hired actuary/valuer, evaluate their competence, capability, objectivity, and reasonableness of assumptions.',
    ],
    coreProcedures: [
      '7 Fundamental Procedures: Inspection, Observation, External Confirmation, Recalculation, Reperformance, Analytical Procedures, Inquiry.',
    ],
    documentationAndReporting: [
      'When evidence from two sources contradicts each other, perform expanded testing until inconsistency is resolved.',
    ],
    practicalExample: {
      title: 'Validating Completeness & Accuracy of AR Aging Schedule (IPE)',
      scenario:
        'Auditor tests IFRS 9 ECL allowance using an Aged Accounts Receivable report exported by the CFO in Excel.',
      auditSteps: [
        'Completeness Check: Tie total of AR Aging Schedule ($1,450,000) strictly to Trial Balance / GL Control Account.',
        'Accuracy Check: Test aging bucket math by tracing a sample of invoices back to original dispatch/invoice dates.',
      ],
      opinionImpact:
        'Stops auditor from auditing tampered or incomplete client Excel extracts.',
    },
  },
  {
    code: 'ISA 501',
    series: '500',
    seriesLabel: '500–599 Audit Evidence',
    title: 'Audit Evidence—Specific Considerations for Selected Items',
    effectiveNote: 'Effective 15 Dec 2009',
    objective:
      'Obtain sufficient appropriate evidence regarding (1) Existence & Condition of Inventory, (2) Completeness of Litigation & Claims, and (3) Presentation & Disclosure of Segment Information (IFRS 8).',
    keyRequirements: [
      'Physical Inventory Attendance: MANDATORY when inventory is material (unless impracticable)—evaluate count instructions, observe procedures, inspect condition (obsolescence/damage), and perform test counts (sheet-to-floor for Existence & floor-to-sheet for Completeness).',
      'Litigation & Claims: Mandatory Inquiry of management/in-house counsel, review legal expense accounts & board minutes, AND send Direct Letter of Inquiry to External Legal Counsel if risk of material misstatement is identified.',
    ],
    coreProcedures: [
      'Perform inventory cut-off testing (record last 5 Goods Received Notes & Goods Dispatched Notes before year-end).',
      'If inventory count attendance is impossible (e.g., remote location/after date), perform alternative roll-back procedures.',
    ],
    documentationAndReporting: [
      'If attendance is impracticable and alternative procedures fail, must modify opinion under ISA 705 (Scope Limitation).',
    ],
    practicalExample: {
      title: 'Warehouse Observation & Dead-Stock Discovery',
      scenario:
        'During physical count attendance, auditor notices dust-covered electronics stacked in Corner C omitted from management’s write-down list.',
      auditSteps: [
        'Log batch serial numbers during floor-to-sheet count and cross-check post-year-end sales prices under IAS 2 NRV.',
        'Require NRV inventory write-down adjustment for damaged/obsolete batches.',
      ],
      opinionImpact:
        'Combines physical Existence proof with Valuation accuracy.',
    },
  },
  {
    code: 'ISA 505',
    series: '500',
    seriesLabel: '500–599 Audit Evidence',
    title: 'External Confirmations',
    effectiveNote: 'Effective 15 Dec 2009',
    objective:
      'Design and perform external confirmation procedures (banks, customers/AR, suppliers/AP, consignment stock) to obtain relevant and reliable direct third-party audit evidence.',
    keyRequirements: [
      'Auditor MUST maintain FULL CONTROL over confirmation requests—determine selection, draft letters, send directly (avoid letting client intercept), and receive replies directly.',
      'Positive Confirmation: Respondent replies in all cases (higher reliability). Negative Confirmation: Reply ONLY if disagreeing (permitted ONLY when RoMM is low, large homogeneous small balances, very low exception rate expected, and no disregard risk).',
    ],
    coreProcedures: [
      'For every Non-Response to a positive confirmation: MUST perform Alternative Procedures (trace subsequent cash receipts to bank statement + trace to customer PO/bill of lading).',
      'Investigate every Exception/Difference (determine timing cut-off vs disputed invoice vs fraud).',
    ],
    documentationAndReporting: [
      'Re-evaluate fraud risk if management refuses permission to send confirmations without valid legal/commercial justification.',
    ],
    practicalExample: {
      title: 'Bank Balance & Undisclosed Guarantee Confirmation',
      scenario:
        'Client holds cash across 4 banks. Bank confirmation returns $1.2M cash balance PLUS an undisclosed $800k corporate loan guarantee for a related party.',
      auditSteps: [
        'Auditor never relies on client-printed PDF bank statements—controls direct encrypted/sealed confirmation with Bank.',
        'Discovery of undisclosed guarantee triggers IAS 24 / IAS 37 / IFRS 9 financial guarantee disclosure & liability audit adjustment.',
      ],
      opinionImpact:
        'Uncovers off-balance-sheet pledges and guarantees often invisible inside the GL.',
    },
  },
  {
    code: 'ISA 510',
    series: '500',
    seriesLabel: '500–599 Audit Evidence',
    title: 'Initial Audit Engagements—Opening Balances',
    effectiveNote: 'Effective 15 Dec 2009',
    objective:
      'In an initial audit (prior year unaudited or audited by a predecessor auditor), ensure Opening Balances do not contain material misstatements affecting current statements and accounting policies are consistently applied.',
    keyRequirements: [
      'Review prior financial statements, communicate with predecessor auditor (with client permission), and test opening balances (especially prior inventory & fixed assets).',
      'If unable to verify opening inventory/balances (impacting current COGS/Income Statement), qualify or disclaim opinion on Financial Performance & Cash Flows even if Closing Balance Sheet is clean.',
    ],
    coreProcedures: [
      'Verify opening Retained Earnings agree to prior closing Equity; test roll-back of inventory from current count or verify post-opening settlement of opening AR/AP.',
    ],
    documentationAndReporting: [
      'Include Other Matter paragraph (ISA 706) noting prior-year financial statements were audited by another auditor (and date/type of prior opinion) or were unaudited.',
    ],
    practicalExample: {
      title: 'First-Year Audit Where Prior Year Inventory Was Uncounted',
      scenario:
        'Firm is appointed in Year 2 to audit a manufacturing company whose Year 1 statements were never audited and lack reliable inventory count logs.',
      auditSteps: [
        'Year 2 Closing Inventory is physically observed (Balance Sheet Unmodified possible).',
        'Year 2 COGS = Opening Inventory (unverified) + Purchases - Closing Inventory -> Cannot verify Year 2 Gross Profit or Cash Flow movements.',
      ],
      opinionImpact:
        'Issue Split Opinion under ISA 510/705: Unmodified on Closing Balance Sheet, Qualified/Disclaimer on Profit or Loss & Cash Flows.',
    },
  },
  {
    code: 'ISA 520',
    series: '500',
    seriesLabel: '500–599 Audit Evidence',
    title: 'Analytical Procedures',
    effectiveNote: 'Effective 15 Dec 2009',
    objective:
      'Use Substantive Analytical Procedures (plausible relationships across financial & non-financial data) during fieldwork and mandatory overall analytical review near completion.',
    keyRequirements: [
      '4 Steps for Substantive Analytical Procedures: (1) Determine suitability for assertion, (2) Evaluate reliability of data used, (3) Develop an independent precise Expectation within threshold, and (4) Investigate significant variances beyond acceptable threshold.',
      'Mandatory Overall Review at Completion (near end of audit): Ensure financial statements as a whole are consistent with auditor’s understanding of the business.',
    ],
    coreProcedures: [
      'Model Payroll vs headcount × average wage, Interest Expense vs average debt × weighted coupon rate, Hotel Revenue vs occupancy × ADR, and Gross Margin / Working Capital Days trends.',
    ],
    documentationAndReporting: [
      'Document expectation formula, threshold, actual vs expected variance, and corroborating evidence explaining any variance.',
    ],
    practicalExample: {
      title: 'Interest Expense Reasonableness Proof',
      scenario:
        'Average Bank Debt = $12.0M across the year at contractual 7.5% interest, yet Income Statement shows only $620k Interest Expense.',
      auditSteps: [
        'Independent Expectation = $12.0M × 7.5% = $900,000 -> Unexplained gap of -$280,000 (> $130k Performance Materiality).',
        'Investigation uncovers $280k interest improperly capitalised into Inventory or omitted via unrecorded December accrued interest.',
      ],
      opinionImpact:
        'High-efficiency audit proof catching unrecorded debt/accruals in minutes.',
    },
    corpSightLink: { nav: 'historical', label: 'Inspect Ratio & Margin Trends' },
  },
  {
    code: 'ISA 530',
    series: '500',
    seriesLabel: '500–599 Audit Evidence',
    title: 'Audit Sampling',
    effectiveNote: 'Effective 15 Dec 2009',
    objective:
      'Design and select an audit sample (statistical or non-statistical) providing a reasonable basis from which to draw conclusions about the entire population.',
    keyRequirements: [
      'Every sampling unit in the population must have a known/equal chance of selection (Random, Systematic, or Monetary Unit Sampling [MUS]—avoid biased convenience picking).',
      'For Tests of Details, MUST Project (Extrapolate) sample misstatements to the entire population (unless proven anomalous).',
      'For Tests of Controls, NO projection needed because deviation rate in sample IS projected deviation rate—if exceeded, stop relying on control.',
    ],
    coreProcedures: [
      'Stratify populations (e.g., test 100% of high-value invoices > Performance Materiality, then sample remainder).',
      'Never skip an unlocated sample item—missing documentation = misstatement/deviation.',
    ],
    documentationAndReporting: [
      'Document population completeness reconciliation, sample size rationale, selection method, exception list, and projected misstatement calculation.',
    ],
    practicalExample: {
      title: 'Extrapolating Sample Misstatement in Accounts Receivable',
      scenario:
        'Remaining AR population = $2,000,000; sample tested = $400,000; factual overstatement errors found inside sample = $16,000.',
      auditSteps: [
        'Sample Error Rate = $16,000 / $400,000 = 4.0%.',
        'Projected Population Misstatement = $2,000,000 × 4.0% = $80,000 (accumulated into ISA 450 SUD alongside any 100%-tested top stratum errors).',
      ],
      opinionImpact:
        'Quantifies total likely risk across unsampled items rather than adjusting only the $16k tested.',
    },
  },
  {
    code: 'ISA 540',
    series: '500',
    seriesLabel: '500–599 Audit Evidence',
    title: 'Auditing Accounting Estimates and Related Disclosures (Revised)',
    effectiveNote: 'Effective 15 Dec 2019',
    objective:
      'Audit complex accounting estimates (Expected Credit Losses, Goodwill Impairment, Level 3 Fair Values, Provisions, Warranty/Pension obligations) rigorously in light of estimation uncertainty, complexity, and management bias.',
    keyRequirements: [
      'Separate inherent risk evaluation considering Estimation Uncertainty, Complexity, and Subjectivity.',
      'Mandatory Retrospective Review of prior-period estimates vs actual outcomes to detect systemic management bias.',
      'Three Testing Approaches (select one or combine): (A) Obtain evidence from events occurring up to report date, (B) Test HOW management made the estimate (method, significant assumptions, underlying data), OR (C) Develop an independent Auditor’s Point Estimate or Range.',
    ],
    coreProcedures: [
      'If management’s point estimate sits outside the Auditor’s Reasonable Range, the difference to the nearest point of the range is a Judgemental Misstatement (ISA 450).',
    ],
    documentationAndReporting: [
      'Audit related estimation uncertainty & sensitivity disclosures closely under IAS 1/IFRS 13/IAS 36.',
    ],
    practicalExample: {
      title: 'Challenging Management’s ECL Estimate with Auditor Range',
      scenario:
        'Management books $120k ECL provision assuming 1% GDP growth; Auditor’s independent credit specialist constructs a reasonable range of $185k–$260k.',
      auditSteps: [
        'Because $120k sits OUTSIDE Auditor’s Range ($185k–$260k), minimum Judgemental Misstatement = $185,000 - $120,000 = $65,000.',
        'Include $65,000 in Summary of Unadjusted Differences.',
      ],
      opinionImpact:
        'Enforces disciplined quantitative challenge against overly optimistic management forecasts.',
    },
  },
  {
    code: 'ISA 550',
    series: '500',
    seriesLabel: '500–599 Audit Evidence',
    title: 'Related Parties',
    effectiveNote: 'Effective 15 Dec 2009',
    objective:
      'Understand related party relationships and transactions sufficient to recognise fraud risk factors and conclude whether statements achieve fair presentation (IAS 24 compliance).',
    keyRequirements: [
      'Remain alert when inspecting ALL records (bank confirmations, shareholder registers, legal invoices, major non-routine contracts) for UNDISCLOSED related parties.',
      'Identified Significant Related Party Transactions OUTSIDE Normal Course of Business = Mandatory Significant Risk (ISA 315/550).',
    ],
    coreProcedures: [
      'Inspect underlying contracts for circular round-trip financing, off-market pricing, or unrecorded shareholder guarantees; verify business rationale & TCWG approval.',
      'Test completeness of IAS 24 disclosure note and substantiate any claim that terms were “equivalent to arm’s length”.',
    ],
    documentationAndReporting: [
      'Communicate newly discovered undisclosed related parties IMMEDIATELY to engagement team and TCWG.',
    ],
    practicalExample: {
      title: 'Detecting an Undisclosed Director-Linked Consulting Invoice',
      scenario:
        'Company pays $350,000 on 28 Dec for “Market Research” to Apex Holdings Ltd, registered to the same residential address as the CEO.',
      auditSteps: [
        'Corporate registry search confirms CEO’s brother owns Apex Holdings -> Related Party under IAS 24 previously omitted from management list.',
        'Evaluate fraud risk (ISA 240), test whether actual services existed, escalate to Audit Committee, and require full IAS 24 disclosure.',
      ],
      opinionImpact:
        'Omission of material related party disclosures requires a Qualified Opinion under ISA 705.',
    },
  },
  {
    code: 'ISA 560',
    series: '500',
    seriesLabel: '500–599 Audit Evidence',
    title: 'Subsequent Events',
    effectiveNote: 'Effective 15 Dec 2009',
    objective:
      'Obtain sufficient appropriate evidence about whether events occurring between the date of financial statements and the date of auditor’s report requiring adjustment or disclosure (IAS 10) are properly reflected.',
    keyRequirements: [
      'Active Duty Period (Year-End -> Auditor’s Report Date): Auditor MUST perform active subsequent events procedures up to/near sign-off date.',
      'Passive Duty Period (Report Date -> FS Issued, and After FS Issued): No active obligation to search, BUT if auditor becomes aware of a fact that would have changed the report, must discuss with management and require revision/dual-dating or notify users/withdraw opinion.',
    ],
    coreProcedures: [
      'Review post-year-end board/audit committee minutes, latest monthly management accounts, cash flow forecasts, credit notes issued in Jan–Mar, and legal updates.',
    ],
    documentationAndReporting: [
      'Synchronise date of Written Representations (ISA 580) as close as practicable to (never after) Auditor’s Report date.',
    ],
    practicalExample: {
      title: 'Post-Year-End Major Sales Return Discovery',
      scenario:
        'Year-end is 31 Dec; audit work completes 25 Feb. Review of January–February credit notes reveals a $900k return of defective December shipment.',
      auditSteps: [
        'Conditions (defective goods shipped in Dec) existed at 31 Dec -> Adjusting Event under IAS 10.',
        'Require reversal of $900k Revenue & AR before dating the Auditor’s Report on 28 Feb.',
      ],
      opinionImpact:
        'Catches “channel stuffing” / reversed year-end revenue inflation before sign-off.',
    },
  },
  {
    code: 'ISA 570',
    series: '500',
    seriesLabel: '500–599 Audit Evidence',
    title: 'Going Concern (Revised)',
    effectiveNote: 'Effective 15 Dec 2016 (Further Strengthened ISA 570 Revised 2024/2026)',
    objective:
      'Evaluate management’s use of the Going Concern assumption (>= 12 months from reporting/approval date) and conclude whether a Material Uncertainty exists that may cast significant doubt on the entity’s ability to continue as a going concern.',
    keyRequirements: [
      'Look out for Financial Indicators (negative working capital, negative OCF, loan defaults, equity deficit), Operating Indicators (loss of key licence/customer/staff), and Other Indicators (pending fatal litigation).',
      'Four Reporting Outcomes: (1) Appropriate & No Material Uncertainty -> Standard Unmodified Opinion; (2) Appropriate + Material Uncertainty Adequately Disclosed -> Unmodified Opinion WITH mandatory separate “Material Uncertainty Related to Going Concern” (MURGC) section; (3) Material Uncertainty Omitted/Inadequate -> Qualified or Adverse Opinion (ISA 705); (4) Going Concern Basis Inappropriate -> Adverse Opinion.',
    ],
    coreProcedures: [
      'Stress-test management’s 12+ month cash flow forecast (sensitise sales drop, margin compression, and debt covenant headroom); inspect bank refinancing letters and binding parent Letters of Support (verify parent ability to pay!).',
    ],
    documentationAndReporting: [
      'Include explicit Going Concern responsibility statements in every audit report; elevate MURGC cleanly above Key Audit Matters.',
    ],
    practicalExample: {
      title: 'Refinancing Wall Within 6 Months & MURGC Section',
      scenario:
        'Company has $15M bank debt maturing in 5 months, negative FCF, and is negotiating refinancing not yet contractually signed at audit sign-off.',
      auditSteps: [
        'Auditors confirm management’s turnaround forecast is plausible if bank signs, creating a Material Uncertainty properly detailed in Note 2.',
        'Issue Unmodified Opinion INCLUDING prominent “Material Uncertainty Related to Going Concern” paragraph drawing investor attention to Note 2.',
      ],
      opinionImpact:
        'Alerts creditors/shareholders clearly without prematurely destroying a viable entity via an Adverse opinion.',
    },
    corpSightLink: { nav: 'intelligence', label: 'Check Solvency & Health Score' },
  },
  {
    code: 'ISA 580',
    series: '500',
    seriesLabel: '500–599 Audit Evidence',
    title: 'Written Representations',
    effectiveNote: 'Effective 15 Dec 2009',
    objective:
      'Obtain written representations from management (and where appropriate TCWG) confirming they have fulfilled their responsibilities for preparing financial statements and completeness of information provided.',
    keyRequirements: [
      'CRITICAL RULE: Written representations provide necessary audit evidence, BUT they NEVER constitute sufficient appropriate evidence ON THEIR OWN about any matter.',
      'Mandatory Representations: (1) Fulfilment of FS preparation & internal control responsibility, (2) All transactions recorded & all info/access granted, (3) Specific ISA representations (fraud ISA 240, uncorrected errors immaterial ISA 450, related parties ISA 550, subsequent events ISA 560, going concern ISA 570).',
    ],
    coreProcedures: [
      'Date Representation Letter as near as practicable to (never after) the date of Auditor’s Report, signed by CEO & CFO.',
    ],
    documentationAndReporting: [
      'If management REFUSES to sign mandatory representations -> Mandatory DISCLAIMER OF OPINION under ISA 705.',
    ],
    practicalExample: {
      title: 'Refusal to Sign Representation Letter on Subsequent Events',
      scenario:
        'Outsourced CFO refuses to sign the final ISA 580 Representation Letter claiming “you audited the books, take responsibility yourself”.',
      auditSteps: [
        'Auditor informs Audit Committee and triggers ISA 580.20 / ISA 705 scope limitation rule.',
        'Because refusal casts pervasive doubt on integrity/completeness of all management info -> Issue Disclaimer of Opinion or withdraw.',
      ],
      opinionImpact:
        'Written Representation refusal is an automatic red-line bar against issuing a clean audit opinion.',
    },
  },
  {
    code: 'ISA 600',
    series: '600',
    seriesLabel: '600–699 Using the Work of Others',
    title: 'Special Considerations—Audits of Group Financial Statements (Revised)',
    effectiveNote: 'Effective 15 Dec 2023',
    objective:
      'Apply a cohesive risk-based approach across Group Audits (recognising Group Engagement Partner holds SOLE responsibility for the Group Audit Opinion—no splitting blame with component auditors).',
    keyRequirements: [
      'Revised 2023 Risk-Based Mindset: Replaced rigid “Significant vs Non-Significant Component” tiers with targeted scoping of risks across components/locations where Group RoMM resides.',
      'Group Auditor directs, supervises, and reviews Component Auditors, verifies their independence & competence, and tests the Consolidation Process directly.',
    ],
    coreProcedures: [
      'Issue clear Group Audit Instructions specifying Component Materiality (always < Group Materiality), intercompany cut-off instructions, related parties list, and subsequent event clearance.',
    ],
    documentationAndReporting: [
      'Group Auditor’s Report MUST NOT refer to a Component Auditor unless required by local law (and even then must state it does not diminish Group Partner responsibility).',
    ],
    practicalExample: {
      title: 'Component Materiality Setting Across 3 Foreign Subsidiaries',
      scenario:
        'Group Overall Materiality = $1,000,000. Parent + 3 subsidiaries hold material revenue & inventory.',
      auditSteps: [
        'Assign Component Performance Materiality lower than Group (e.g., $400k, $350k, $250k) to control aggregation risk across subsidiaries.',
        'Review foreign component auditor’s inventory & revenue cut-off workpapers remotely/on-site prior to consolidation clearance.',
      ],
      opinionImpact:
        'Prevents errors at multiple subsidiaries from aggregating into a material Group misstatement.',
    },
  },
  {
    code: 'ISA 610',
    series: '600',
    seriesLabel: '600–699 Using the Work of Others',
    title: 'Using the Work of Internal Auditors (Revised 2013)',
    effectiveNote: 'Effective 15 Dec 2014',
    objective:
      'Determine whether, and to what extent, the External Auditor can use the work of the Internal Audit Function (or use internal auditors to provide Direct Assistance where permitted by local jurisdiction).',
    keyRequirements: [
      'Evaluate 3 Criteria BEFORE relying on Internal Audit: (1) Objectivity (does IA report functionally to Audit Committee rather than CFO?), (2) Competence (professional certifications/training), and (3) Systematic & Disciplined Approach including quality control.',
      'Prohibited Direct Assistance Areas: External auditor CANNOT rely on/use internal auditors for Significant Risks (e.g., fraud response), materiality decisions, or matters involving high judgement.',
    ],
    coreProcedures: [
      'Reperform a portion of Internal Audit’s work to verify accuracy before placing reliance; remain strictly responsible for audit conclusions.',
    ],
    documentationAndReporting: [
      'Obtain written acknowledgement from IA and entity if Direct Assistance is used ensuring confidentiality and non-interference.',
    ],
    practicalExample: {
      title: 'Rejecting Reliance When Internal Audit Reports to Finance Director',
      scenario:
        'Client suggests external auditor skip branch cash/fixed-asset testing because the Internal Auditor already tested them—though IA’s bonuses & firing authority sit with the Finance Director.',
      auditSteps: [
        'Fails Objectivity test under ISA 610.15(a). External auditor declines reliance and performs independent substantive branch testing.',
      ],
      opinionImpact:
        'Protects external audit independence from management-controlled internal teams.',
    },
  },
  {
    code: 'ISA 620',
    series: '600',
    seriesLabel: '600–699 Using the Work of Others',
    title: 'Using the Work of an Auditor’s Expert',
    effectiveNote: 'Effective 15 Dec 2009',
    objective:
      'Determine whether to use an Auditor’s Expert (in a field outside accounting/auditing—actuary, property appraiser, petroleum engineer, cybersecurity/derivatives specialist) and evaluate adequacy of that expert’s work.',
    keyRequirements: [
      'Distinguish Management’s Expert (ISA 500) vs Auditor’s Expert (ISA 620).',
      'Assess Expert’s Competence, Capabilities, and Objectivity (including independence confirmations if external expert).',
      'Auditor CANNOT blindly outsource responsibility—must agree scope in writing and evaluate reasonableness of expert’s assumptions, source data, and consistency with audit findings.',
    ],
    coreProcedures: [
      'Check expert’s valuation model source inputs back to signed leases/reserves/market quotes and challenge sensitivity to key discount rates.',
    ],
    documentationAndReporting: [
      'Do NOT reference the Auditor’s Expert in an Unmodified Report unless required by law (referencing does NOT reduce auditor responsibility).',
    ],
    practicalExample: {
      title: 'Real Estate Valuer Expert Review for IAS 40 Investment Property',
      scenario:
        'Audit firm hires independent RICS real estate appraiser to counter-check client’s $45M mall valuation uplift.',
      auditSteps: [
        'Confirm RICS credentials & zero conflicts; reconcile rental roll/occupancy inputs fed to expert; review expert’s capitalisation yield (6.25% vs client’s aggressive 5.0%).',
      ],
      opinionImpact:
        'Quantifies fair value overstatement objectively using independent domain expertise.',
    },
  },
  {
    code: 'ISA 700',
    series: '700',
    seriesLabel: '700–799 Audit Conclusions & Reporting',
    title: 'Forming an Opinion and Reporting on Financial Statements (Revised)',
    effectiveNote: 'Effective 15 Dec 2016',
    objective:
      'Form an Unmodified (“Clean”) Opinion when financial statements are prepared, in all material respects, in accordance with the applicable financial reporting framework, and prescribe clear structure of the Independent Auditor’s Report.',
    keyRequirements: [
      'Evaluate whether accounting policies are disclosed/consistent, estimates reasonable, info relevant/reliable/comparable, and Fair Presentation achieved.',
      'Mandatory Report Order: (1) Opinion (FIRST section!), (2) Basis for Opinion (explicit independence statement), (3) Going Concern (if applicable), (4) Key Audit Matters (listed entities), (5) Other Information (ISA 720), (6) Responsibilities of Management/TCWG, (7) Auditor’s Responsibilities, (8) Other Legal/Regulatory Responsibilities, (9) Name of Engagement Partner (listed), Signature, Date & Address.',
    ],
    coreProcedures: [
      'Perform final financial statement disclosure checklist completion review and verify subsequent events clearance through signature date.',
    ],
    documentationAndReporting: [
      'Name of Engagement Partner MUST be disclosed in audit reports of listed entities (unless rare documented security threat).',
    ],
    practicalExample: {
      title: 'Checking Fair Presentation Beyond Literal Compliance',
      scenario:
        'Client followed literal rule wording but buried a massive one-off asset-sale gain inside normal Gross Revenue without note clarification.',
      auditSteps: [
        'Under ISA 700.14, fair presentation requires substance & non-misleading classification—require reclassification to Other Income or refuse clean opinion.',
      ],
      opinionImpact:
        'Ensures “true and fair view / presents fairly” overrides technical loopholes.',
    },
  },
  {
    code: 'ISA 701',
    series: '700',
    seriesLabel: '700–799 Audit Conclusions & Reporting',
    title: 'Communicating Key Audit Matters in the Independent Auditor’s Report',
    effectiveNote: 'Effective 15 Dec 2016 (Mandatory for Listed Entities)',
    objective:
      'Enhance communicative value of the audit report by providing greater transparency about the audit of Listed Entities via Key Audit Matters (KAMs).',
    keyRequirements: [
      'KAM Selection Funnel: From matters communicated to TCWG (ISA 260) -> Identify areas requiring significant auditor attention (high RoMM/Significant Risks, complex estimates/judgements, major period transactions) -> Select those of MOST SIGNIFICANCE in the current audit.',
      'KAM is NOT a substitute for Modified Opinion (ISA 705) or Going Concern uncertainty paragraph (ISA 570)—though those matters are cross-referenced as highest significance.',
    ],
    coreProcedures: [
      'For every KAM, draft 3 clear elements: (1) Why it was considered a KAM, (2) How the matter was addressed in the audit (tailored procedures performed), and (3) Reference to related financial statement note.',
    ],
    documentationAndReporting: [
      'Document rationale for which TCWG matters became KAMs (or rare case of zero KAMs).',
    ],
    practicalExample: {
      title: 'Drafting a Tailored KAM on IFRS 15 Revenue Recognition',
      scenario:
        'Listed engineering firm recognises multi-year infrastructure revenue over time using Percentage-of-Completion cost estimates.',
      auditSteps: [
        'KAM Description explains high estimation subjectivity in cost-to-complete forecasts.',
        'Audit Response details testing IT controls over project cost allocation, inspecting engineer progress sign-offs, and retrospective cost-overrun analysis.',
      ],
      opinionImpact:
        'Gives equity & credit analysts immediate insight into the highest-judgement risks inside the numbers.',
    },
  },
  {
    code: 'ISA 705',
    series: '700',
    seriesLabel: '700–799 Audit Conclusions & Reporting',
    title: 'Modifications to the Opinion in the Independent Auditor’s Report (Revised)',
    effectiveNote: 'Effective 15 Dec 2016',
    objective:
      'Define the exact 3 types of Modified Opinions depending on (A) Nature of matter (Material Misstatement vs Inability to Obtain Sufficient Appropriate Evidence [Scope Limitation]) and (B) Pervasiveness across the statements.',
    keyRequirements: [
      'QUALIFIED Opinion (“Except for...”): Material but NOT Pervasive (either Material Misstatement OR Scope Limitation).',
      'ADVERSE Opinion (“Do not present fairly...”): Material Misstatement that IS Pervasive across the financial statements (confined not to single item, or represents substantial proportion, or fundamental to understanding).',
      'DISCLAIMER OF OPINION (“We do not express an opinion...”): Inability to obtain sufficient appropriate evidence (Scope Limitation) where possible effects are BOTH Material AND Pervasive (also drop KAMs & Other Info section!).',
    ],
    coreProcedures: [
      'Present Basis for Qualified/Adverse/Disclaimer Opinion immediately below Opinion section, quantifying financial effect where practicable (e.g., “Inventory overstated by $1.2M, Net Profit overstated by $0.9M”).',
    ],
    documentationAndReporting: [
      'Discuss proposed modification wording in advance with TCWG (ISA 260).',
    ],
    practicalExample: {
      title: '2×2 Modification Matrix Decision Matrix',
      scenario:
        'Compare: (1) Client omits $2M warranty provision on $8M profit (isolated line); (2) Client omits consolidation of its main operating subsidiary accounting for 70% of assets/revenue; (3) Ransomware wiped 100% of billing & GL records.',
      auditSteps: [
        'Case (1) Material Non-Pervasive Misstatement -> QUALIFIED OPINION (“Except for omission of warranty provision...”).',
        'Case (2) Material & Pervasive Misstatement -> ADVERSE OPINION.',
        'Case (3) Material & Pervasive Scope Limitation -> DISCLAIMER OF OPINION.',
      ],
      opinionImpact:
        'Provides crisp, standardised red-flag severity signal to lenders, regulators, and investors.',
    },
  },
  {
    code: 'ISA 706',
    series: '700',
    seriesLabel: '700–799 Audit Conclusions & Reporting',
    title: 'Emphasis of Matter Paragraphs and Other Matter Paragraphs (Revised)',
    effectiveNote: 'Effective 15 Dec 2016',
    objective:
      'Draw users’ attention cleanly without modifying the opinion when a matter is fundamental to understanding the financial statements or the audit itself.',
    keyRequirements: [
      'Emphasis of Matter (EoM): Refers to a matter ALREADY appropriately presented/disclosed IN THE FINANCIAL STATEMENTS that is fundamental to users’ understanding (e.g., major catastrophe post-year-end, major early adoption of standard, liquidation basis, catastrophic lawsuit uncertainty). Must NOT be used as substitute for KAM (ISA 701) or Going Concern MURGC (ISA 570).',
      'Other Matter (OM): Refers to a matter NOT presented/disclosed in the financial statements relevant to understanding the audit, auditor’s responsibilities, or auditor’s report (e.g., prior period audited by predecessor auditor, restriction on distribution).',
    ],
    coreProcedures: [
      'Verify matter does NOT require ISA 705 modification and is not already covered as a KAM before placing an EoM paragraph.',
    ],
    documentationAndReporting: [
      'Explicitly state in EoM: “Our opinion is not modified in respect of this matter.”',
    ],
    practicalExample: {
      title: 'EoM for Non-Adjusting Flood Catastrophe vs. OM for Predecessor Audit',
      scenario:
        'Factory burned down 10 Jan (properly disclosed under IAS 10 Note 31), AND prior-year figures were audited by Firm X.',
      auditSteps: [
        'Add Emphasis of Matter citing Note 31 regarding the post-year-end flood (opinion unmodified).',
        'Add Other Matter noting FY 2024 statements were audited by Firm X who expressed an Unmodified Opinion on 15 Mar 2025.',
      ],
      opinionImpact:
        'Directs reader attention cleanly while preserving clarity that financial statements comply with IFRS.',
    },
  },
  {
    code: 'ISA 710',
    series: '700',
    seriesLabel: '700–799 Audit Conclusions & Reporting',
    title: 'Comparative Information—Corresponding Figures and Comparative Financial Statements',
    effectiveNote: 'Effective 15 Dec 2009',
    objective:
      'Obtain evidence that comparative information complies with framework & consistency rules and report appropriately under either Corresponding Figures or Comparative Financial Statements model.',
    keyRequirements: [
      'Corresponding Figures (common in Europe/Commonwealth/IFRS): Auditor’s opinion refers ONLY to the current period (except when prior period modification remained unresolved or prior period was unaudited/misstated).',
      'Comparative Financial Statements (common in US/SEC-style): Auditor’s opinion explicitly covers EACH period presented.',
    ],
    coreProcedures: [
      'Verify comparative restatements (IAS 8 errors / IFRS 5 discontinued operations) are properly disclosed and tie to audited adjustments.',
    ],
    documentationAndReporting: [
      'If prior period had an unresolved Qualified Opinion affecting comparability -> Modify current opinion on Corresponding Figures.',
    ],
    practicalExample: {
      title: 'Prior-Year Unresolved Inventory Modification Impact on Year 2',
      scenario:
        'Year 1 received a Qualified Opinion due to unverified closing inventory ($500k error). Management still refuses to restate Year 1 comparative COGS.',
      auditSteps: [
        'Even if Year 2 closing inventory is clean, Year 2 Income Statement (COGS uses Year 1 closing inventory as opening inventory) & comparatives remain distorted.',
        'Qualify Year 2 Opinion regarding comparability of current vs corresponding figures.',
      ],
      opinionImpact:
        'Prevents unresolved prior-year errors from silently disappearing in Year 2.',
    },
  },
  {
    code: 'ISA 720',
    series: '700',
    seriesLabel: '700–799 Audit Conclusions & Reporting',
    title: 'The Auditor’s Responsibilities Relating to Other Information (Revised)',
    effectiveNote: 'Effective 15 Dec 2016',
    objective:
      'Read and consider “Other Information” included in the Annual Report (Chairman’s Statement, MD&A, Director’s Report, Sustainability Highlights) alongside the audited financial statements.',
    keyRequirements: [
      'Auditor does NOT audit the MD&A, BUT must read it to identify: (1) Material Inconsistencies with the Financial Statements (e.g., CEO Letter claims “EBITDA grew 25%” when statements show -4%), and (2) Material Inconsistencies with Knowledge Obtained in the Audit.',
      'Include a mandatory “Other Information” section in EVERY audit report (even if only stating whether anything remains uncorrected).',
    ],
    coreProcedures: [
      'Cross-check every financial table, KPI, Non-GAAP metric, and strategic claim in Annual Report narrative drafts back to audited figures.',
    ],
    documentationAndReporting: [
      'If material misstatement in MD&A is NOT corrected by management -> Describe uncorrected material misstatement inside the “Other Information” section of Auditor’s Report (or withdraw/notify TCWG).',
    ],
    practicalExample: {
      title: 'Catching Contradictory Margin Claim in Chairman’s Letter',
      scenario:
        'Audited Income Statement shows Net Margin declined from 12% to 8%, while draft Chairman’s Review celebrates “record margin expansion across all metrics”.',
      auditSteps: [
        'Flag contradiction under ISA 720.14 immediately to CFO & Audit Committee before printing.',
        'If Chairman refuses to amend draft narrative, report the material inconsistency in the Auditor’s Report “Other Information” section.',
      ],
      opinionImpact:
        'Protects retail investors who often read only the glossy narrative front-half of annual reports.',
    },
  },
  {
    code: 'ISA 800',
    series: '800',
    seriesLabel: '800–899 Specialized Areas',
    title: 'Special Considerations—Audits of Financial Statements Prepared in Accordance with Special Purpose Frameworks',
    effectiveNote: 'Effective 15 Dec 2016',
    objective:
      'Apply ISAs 100–700 properly when auditing financial statements prepared under a Special Purpose Framework (tax basis, cash receipts/disbursements basis, regulatory statutory solvency rules, or contract-defined covenants).',
    keyRequirements: [
      'Determine acceptability of the special purpose framework given intended users’ needs.',
      'Mandatory Emphasis of Matter Paragraph alerting readers that statements are prepared under a special purpose framework and may NOT be suitable for another purpose.',
    ],
    coreProcedures: [
      'Verify framework basis is prominently described in the notes; optionally include Restriction on Distribution or Use.',
    ],
    documentationAndReporting: [
      'Audit report explicitly names intended users or restricted distribution context.',
    ],
    practicalExample: {
      title: 'Lender-Mandated Cash-Basis Covenant Audit',
      scenario:
        'A syndicate bank requires a borrower to submit audited cash-basis project statements purely to monitor debt service covenants.',
      auditSteps: [
        'Accept under ISA 800 since bank users agreed cash-basis contract rules; verify cash disclosures and attach Emphasis of Matter alerting general readers of Special Purpose Basis.',
      ],
      opinionImpact:
        'Prevents misinterpretation that cash-basis project statements represent full IFRS accounts.',
    },
  },
  {
    code: 'ISA 805',
    series: '800',
    seriesLabel: '800–899 Specialized Areas',
    title: 'Special Considerations—Audits of Single Financial Statements and Specific Elements, Accounts or Items',
    effectiveNote: 'Effective 15 Dec 2016',
    objective:
      'Govern audits of a Single Financial Statement (e.g., Statement of Cash Flows alone) or a Specific Element/Account (e.g., Schedule of Accounts Receivable, Royalty Revenue Statement, Net Tangible Assets Schedule).',
    keyRequirements: [
      'Materiality MUST be set based strictly on the Specific Element being audited—which is usually MUCH LOWER than overall entity-wide materiality.',
      'Evaluate interrelatedness: auditing AR alone still requires examining Revenue/Cash Receipts cut-off.',
    ],
    coreProcedures: [
      'If full-set financial statements had a Modified Opinion (Adverse/Disclaimer), consider whether it prevents issuing an Unmodified Opinion on a major single statement/element (piecemeal opinion prohibition).',
    ],
    documentationAndReporting: [
      'Specify exact element, basis of preparation, and whether auditor also audited the full set.',
    ],
    practicalExample: {
      title: 'Mall Landlord Turnover-Rent Gross Sales Certificate Audit',
      scenario:
        'Retail tenant owes percentage rent based solely on Gross Store Sales ($4.2M), even though Company Total Revenue is $180M.',
      auditSteps: [
        'Apply ISA 805: compute Materiality off the $4.2M Store Sales schedule (~$42k–$84k), NOT Group Materiality ($1.8M).',
        'Perform POS register reconciliation, cash/card settlement trace, and VAT return tie-out.',
      ],
      opinionImpact:
        'Ensures granular accuracy for contract/royalty certifications without false group-level materiality dilution.',
    },
  },
  {
    code: 'ISA 810',
    series: '800',
    seriesLabel: '800–899 Specialized Areas',
    title: 'Engagements to Report on Summary Financial Statements (Revised)',
    effectiveNote: 'Effective 15 Dec 2016',
    objective:
      'Govern reporting on Summary Financial Statements (e.g., condensed 2-page financial highlights printed in annual flyers/prospectus) derived from full financial statements audited by the SAME auditor.',
    keyRequirements: [
      'Accept engagement ONLY if the auditor ALSO audited the complete financial statements from which the summary is derived.',
      'Opinion evaluates whether summary statements are “consistent, in all material respects, with (or are a fair summary of) the audited financial statements, in accordance with applied criteria”.',
    ],
    coreProcedures: [
      'Check rounding, subtotal aggregation, availability notice showing where full audited statements can be obtained, and ensure no misleading omissions.',
      'If full-set audit report had Adverse or Disclaimer opinion -> MUST state it is inappropriate to express an opinion on summary statements.',
    ],
    documentationAndReporting: [
      'Report explicitly reminds readers that Summary Statements do NOT contain all full-set IFRS disclosures and are no substitute for reading the complete audited report.',
    ],
    practicalExample: {
      title: 'Newspaper Condensed Annual Financial Summary Check',
      scenario:
        'A listed bank publishes a 1-page condensed P&L and Balance Sheet in a national newspaper omitting contingent loan guarantee notes.',
      auditSteps: [
        'Verify condensed lines sum mathematically to full audited statements, confirm applied summary criteria disclosure, and verify reference to full report containing MURGC/KAMs if applicable.',
      ],
      opinionImpact:
        'Maintains public trust in abridged corporate investor releases.',
    },
  },
];
