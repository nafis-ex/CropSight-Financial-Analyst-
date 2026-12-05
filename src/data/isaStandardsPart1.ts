import { AuditingStandardDoc } from '../types/financial';

export const ISA_STANDARDS_PART1: AuditingStandardDoc[] = [
  {
    code: 'ISQM 1',
    series: 'QM',
    seriesLabel: 'Quality Management',
    title: 'Quality Management for Firms that Perform Audits or Reviews of Financial Statements',
    effectiveNote: 'Effective 15 Dec 2022 (Replaced ISQC 1)',
    objective:
      'Requires the audit firm to design, implement, and operate a proactive, risk-based System of Quality Management (SOQM) that provides reasonable assurance that the firm and its personnel fulfil their professional responsibilities and issue appropriate engagement reports.',
    keyRequirements: [
      '8 Integrated Components: Firm Risk Assessment Process, Governance & Leadership, Relevant Ethical Requirements (Independence), Acceptance & Continuance of Client Relationships, Engagement Performance, Resources (Human, Technological, Intellectual), Information & Communication, and Monitoring & Remediation Process.',
      'Annual evaluation by ultimate leadership (e.g., Managing Partner) concluding whether SOQM achieves its objectives.',
    ],
    coreProcedures: [
      'Maintain live independence conflict checks across network firms prior to onboarding or continuing listed audit clients.',
      'Perform root-cause analysis (RCA) for every inspection deficiency and implement timely remedial actions.',
    ],
    documentationAndReporting: [
      'Document quality objectives, assessed quality risks, designed responses, monitoring findings, and annual leadership sign-off.',
    ],
    practicalExample: {
      title: 'Client Continuance & Tech Resource Risk Assessment',
      scenario:
        'A mid-tier firm evaluates accepting a high-growth crypto-exchange audit whose complex wallet ledger exceeds existing staff IT skills.',
      auditSteps: [
        'Under ISQM 1 Acceptance & Continuance + Resources: Firm must NOT accept unless it can deploy qualified blockchain IT specialists and engagement quality review (EQR) capacity.',
        'If commercial fee pressure overrides competence, SOQM flags a severe Governance quality risk.',
      ],
      opinionImpact:
        'Prevents defective audits before engagement work begins by aligning client risk with firm capability.',
    },
  },
  {
    code: 'ISQM 2',
    series: 'QM',
    seriesLabel: 'Quality Management',
    title: 'Engagement Quality Reviews',
    effectiveNote: 'Effective 15 Dec 2022',
    objective:
      'Governs appointment, eligibility, and performance of the Engagement Quality Reviewer (EQR) who conducts an objective evaluation of significant judgements made by the engagement team and conclusions reached.',
    keyRequirements: [
      'Mandatory EQR for audits of Listed Entities, audits required by law/regulation, and engagements selected by firm risk criteria.',
      '2-Year Cooling-Off Period: A former Engagement Partner CANNOT serve as EQR for the same client until at least 2 years have elapsed.',
    ],
    coreProcedures: [
      'Reviewer inspects key workpapers covering significant risks, fraud responses, materiality, Key Audit Matters (KAMs), going concern, and proposed audit report wording.',
      'Audit report CANNOT be dated or released until EQR explicitly signs off completion.',
    ],
    documentationAndReporting: [
      'Document EQR eligibility confirmation, discussions held with engagement partner, and resolution of every significant judgement challenged.',
    ],
    practicalExample: {
      title: 'EQR Challenge on Goodwill Impairment Assumption',
      scenario:
        'Engagement team accepted client’s 9% perpetual terminal growth rate in IAS 36 Value-in-Use calculation to avoid goodwill impairment.',
      auditSteps: [
        'ISQM 2 Reviewer challenges economic plausibility (long-term GDP growth ~2.5%–3%) and places an EQR hold on report sign-off.',
        'Team re-runs sensitivity at 3% growth, revealing a $2.1M impairment shortfall requiring audit adjustment.',
      ],
      opinionImpact:
        'Stops an inappropriate Unmodified Opinion from being issued without correcting or qualifying the misstatement.',
    },
  },
  {
    code: 'ISA 200',
    series: '200',
    seriesLabel: '200–299 Principles & Responsibilities',
    title: 'Overall Objectives of the Independent Auditor and the Conduct of an Audit',
    effectiveNote: 'Effective 15 Dec 2009 (Conforming QM Amendments 2022)',
    objective:
      'Obtain reasonable assurance about whether the financial statements as a whole are free from material misstatement, whether due to fraud or error, enabling the auditor to express an opinion under the applicable financial reporting framework.',
    keyRequirements: [
      'Maintain Professional Scepticism (questioning mind, alertness to fraud/contradictory evidence) and Professional Judgement throughout.',
      'Comply with Ethical Requirements (Integrity, Objectivity, Professional Competence, Confidentiality, Professional Behaviour) & Independence.',
      'Audit Risk Model: Audit Risk = Inherent Risk × Control Risk × Detection Risk.',
    ],
    coreProcedures: [
      'Obtain Sufficient Appropriate Audit Evidence (quantity = sufficiency; relevance + reliability = appropriateness) to reduce audit risk to an acceptably low level.',
      'Comply with ALL ISAs relevant to the audit unless an entire ISA or specific requirement is not relevant.',
    ],
    documentationAndReporting: [
      'Report in accordance with auditor’s findings or modify/withdraw when reasonable assurance cannot be obtained.',
    ],
    practicalExample: {
      title: 'Applying Professional Scepticism on Year-End Revenue Spike',
      scenario:
        'Management explains a 32% December sales surge as “normal holiday demand” and offers signed internal shipping memos as proof.',
      auditSteps: [
        'Under ISA 200.15, auditor does NOT rely solely on management honesty—corroborates December dispatches against independent third-party carrier waybills and January credit notes.',
      ],
      opinionImpact:
        'Ensures sufficient appropriate external evidence anchors the audit opinion rather than management assertions.',
    },
  },
  {
    code: 'ISA 210',
    series: '200',
    seriesLabel: '200–299 Principles & Responsibilities',
    title: 'Agreeing the Terms of Audit Engagements',
    effectiveNote: 'Effective 15 Dec 2009',
    objective:
      'Accept or continue an audit engagement ONLY when the basis upon which it is to be performed has been agreed by establishing preconditions and confirming a common understanding via an Engagement Letter.',
    keyRequirements: [
      'Preconditions: (1) Acceptable Financial Reporting Framework (e.g., IFRS), and (2) Management acknowledges responsibility for preparing FS, maintaining internal controls, and providing unrestricted access to information and personnel.',
      'Do NOT accept if management imposes a scope limitation beforehand likely to result in a Disclaimer of Opinion (unless required by law).',
    ],
    coreProcedures: [
      'Issue written Engagement Letter before fieldwork detailing objective, scope, management responsibilities, auditor responsibilities, expected report form, and fee/timeline terms.',
      'Assess whether recurring audits require revised engagement letters upon management/ownership or framework changes.',
    ],
    documentationAndReporting: [
      'Retain signed Engagement Letter in permanent audit file.',
    ],
    practicalExample: {
      title: 'Client Switching from Audit to Review Mid-Engagement',
      scenario:
        'After auditor discovers questionable inventory records, management asks to downgrade the statutory audit into a limited-scope review.',
      auditSteps: [
        'Under ISA 210.14, auditor CANNOT agree to change engagement terms without reasonable justification (avoiding modified opinion is NOT reasonable).',
        'Either continue the full audit or withdraw and notify governance/regulators if legally required.',
      ],
      opinionImpact:
        'Prevents “opinion shopping” or scope suppression during live engagements.',
    },
  },
  {
    code: 'ISA 220',
    series: '200',
    seriesLabel: '200–299 Principles & Responsibilities',
    title: 'Quality Management for an Audit of Financial Statements (Revised)',
    effectiveNote: 'Effective 15 Dec 2022',
    objective:
      'Places ultimate responsibility on the Engagement Partner for managing and achieving quality at the engagement level.',
    keyRequirements: [
      'Engagement Partner must remain actively involved throughout the audit—planning, direction, supervision, and timely review of significant judgements.',
      'Ensure engagement team (including component auditors & experts) holds adequate competence, time, and independence.',
    ],
    coreProcedures: [
      'Review critical audit documentation (fraud risk discussions, going concern, estimates, uncorrected misstatements) on or before audit report date.',
      'Take responsibility for difficult/contentious consultations and resolve differences of opinion before signing.',
    ],
    documentationAndReporting: [
      'Document partner reviews, independence conclusions, consultations, and EQR sign-off confirmation.',
    ],
    practicalExample: {
      title: 'Partner Direction & Review of Junior Staff Work on Complex Leases',
      scenario:
        'A first-year associate audited IFRS 16 lease modifications across 45 retail stores using unverified client spreadsheets.',
      auditSteps: [
        'Under ISA 220 (Revised), Engagement Partner must direct structured recalculation sampling, coach staff on IBR discount-rate validation, and review working paper conclusions before sign-off.',
      ],
      opinionImpact:
        'Eliminates rubber-stamping of complex accounting areas.',
    },
  },
  {
    code: 'ISA 230',
    series: '200',
    seriesLabel: '200–299 Principles & Responsibilities',
    title: 'Audit Documentation',
    effectiveNote: 'Effective 15 Dec 2009',
    objective:
      'Prepare documentation providing a sufficient and appropriate record of the basis for the auditor’s report and evidence that the audit was planned and performed in accordance with ISAs.',
    keyRequirements: [
      'Experienced Auditor Standard: Working papers must enable an experienced auditor (with no prior connection to the audit) to understand nature, timing, extent of procedures, results, audit evidence obtained, and significant judgements.',
      'Timely assembly of final audit file: Within <= 60 DAYS after the date of the auditor’s report (never delete/discard existing workpapers before retention end).',
    ],
    coreProcedures: [
      'Record identifying characteristics of items tested (invoice #s, sample IDs), who performed work + date, and who reviewed work + date.',
      'Document how inconsistencies with final conclusions were resolved.',
    ],
    documentationAndReporting: [
      '“If it isn’t documented, it wasn’t done.” Any post-assembly modification requires written log stating when, by whom, and why.',
    ],
    practicalExample: {
      title: 'Resolving Contradictory Inventory Count Evidence in File',
      scenario:
        'Initial cycle count test showed 8% quantity variance, yet final audit summary states “Inventory fairly stated” with no explanation.',
      auditSteps: [
        'Under ISA 230.11, workpaper MUST document the expansion of sample testing, follow-up reconciliation of unposted dispatch notes, or recorded adjustment explaining why the initial variance did not create material error.',
      ],
      opinionImpact:
        'Protects audit defensibility during regulatory inspection or litigation.',
    },
  },
  {
    code: 'ISA 240',
    series: '200',
    seriesLabel: '200–299 Principles & Responsibilities',
    title: 'The Auditor’s Responsibilities Relating to Fraud in an Audit of Financial Statements',
    effectiveNote: 'Effective 15 Dec 2009 (Revised ISA 240 updates underway)',
    objective:
      'Identify and assess risks of material misstatement due to Fraud (Fraudulent Financial Reporting vs Misappropriation of Assets), design appropriate responses, and respond properly to suspected/identified fraud.',
    keyRequirements: [
      'Two Presumed Fraud Risks in EVERY audit: (1) Revenue Recognition fraud (rebuttable only with documented rationale), and (2) Management Override of Controls (NEVER rebuttable).',
      'Mandatory Engagement Team Fraud Brainstorming discussing how/where FS may be susceptible to fraud (Fraud Triangle: Incentive/Pressure, Opportunity, Rationalisation).',
    ],
    coreProcedures: [
      'Mandatory responses to Management Override: (a) Test appropriateness of manual Journal Entries & post-closing adjustments (especially weekends/round numbers/unusual users), (b) Review Accounting Estimates for management bias (retrospective review), and (c) Evaluate business rationale of Significant Unusual Transactions.',
      'Incorporate Element of Unpredictability in audit procedures (e.g., surprise branch cash/inventory counts).',
    ],
    documentationAndReporting: [
      'Communicate identified/suspected fraud promptly to appropriate management and TCWG; assess impact on written representations and regulatory whistleblowing duties.',
    ],
    practicalExample: {
      title: 'Journal Entry Testing & Revenue Cut-off Unpredictability',
      scenario:
        'CFO bonus hinges on hitting $50M Revenue; company books $1.8M manual top-side revenue entries at 11:45 PM on 31 Dec.',
      auditSteps: [
        'Extract 100% of Trial Balance & Journal Entry Dump and filter for top-side entries touching Revenue, posted on holidays/year-end close by executive users.',
        'Trace $1.8M to shipping documents—discover bills of lading dated 3 Jan -> Reversing cut-off adjustment proposed.',
      ],
      opinionImpact:
        'Directly links to Corp Sight’s Trial Balance / Journal Entry automation & Red Flag triggers.',
    },
    corpSightLink: { nav: 'intelligence', label: 'Inspect Fraud & Red Flags' },
  },
  {
    code: 'ISA 250',
    series: '200',
    seriesLabel: '200–299 Principles & Responsibilities',
    title: 'Consideration of Laws and Regulations in an Audit of Financial Statements',
    effectiveNote: 'Effective 15 Dec 2017 (NOCLAR Amendments)',
    objective:
      'Distinguish auditor responsibilities across (A) laws with direct effect on FS amounts/disclosures (tax, pension, corporate dividend laws) and (B) other laws whose breach carries material fines/licence revocation (environmental, AML, data privacy, banking licences).',
    keyRequirements: [
      'Category A (Direct Effect): Obtain sufficient appropriate audit evidence of compliance.',
      'Category B (Indirect Effect): Perform specified procedures (inquire management/TCWG, inspect correspondence with licensing/regulatory authorities) to identify non-compliance (NOCLAR).',
    ],
    coreProcedures: [
      'Inspect legal fee expense ledgers, regulatory inspection notices, tax authority assessments, and board minutes for potential fines or unrecorded IAS 37 provisions.',
    ],
    documentationAndReporting: [
      'Evaluate NOCLAR impact on FS, audit opinion (if management refuses to adjust/disclose material fine -> Qualified/Adverse), and statutory/public-interest external reporting duties.',
    ],
    practicalExample: {
      title: 'Environmental Regulator Show-Cause Notice',
      scenario:
        'Legal expense analysis reveals invoices from environmental defence counsel following factory effluent inspection.',
      auditSteps: [
        'Inspect regulator correspondence under ISA 250.15; discover $600k statutory penalty risk -> Require IAS 37 provision/contingency disclosure and communicate to Audit Committee.',
      ],
      opinionImpact:
        'If entity omits material penalty liability, modify opinion under ISA 705.',
    },
  },
  {
    code: 'ISA 260',
    series: '200',
    seriesLabel: '200–299 Principles & Responsibilities',
    title: 'Communication with Those Charged with Governance (Revised)',
    effectiveNote: 'Effective 15 Dec 2016',
    objective:
      'Establish two-way communication between the auditor and Those Charged with Governance (TCWG—e.g., Audit Committee / Board of Directors) regarding audit scope, timing, significant findings, and independence.',
    keyRequirements: [
      'Must communicate: Auditor’s responsibilities, planned scope/timing & significant risks identified, auditor’s views on significant qualitative aspects of accounting practices (policies, estimates, disclosures), significant difficulties encountered, uncorrected misstatements, and independence confirmation (for listed entities).',
    ],
    coreProcedures: [
      'Conduct pre-audit planning briefing and pre-sign-off Audit Committee closing presentation; obtain feedback from TCWG on fraud risks or disputes.',
    ],
    documentationAndReporting: [
      'Communicate significant findings and listed-entity independence in WRITING.',
    ],
    practicalExample: {
      title: 'Escalating Aggressive Accounting Policy Selection to Audit Committee',
      scenario:
        'Management’s software development capitalisation rate jumped from 25% to 75% of IT payroll while still technically within an arguable range.',
      auditSteps: [
        'Under ISA 260.16(a), even if technically acceptable, auditor communicates qualitative concern about earnings-boosting bias directly to the Audit Committee.',
      ],
      opinionImpact:
        'Strengthens corporate governance oversight alongside Key Audit Matters (ISA 701).',
    },
  },
  {
    code: 'ISA 265',
    series: '200',
    seriesLabel: '200–299 Principles & Responsibilities',
    title: 'Communicating Deficiencies in Internal Control to TCWG and Management',
    effectiveNote: 'Effective 15 Dec 2009',
    objective:
      'Communicate appropriately to Those Charged with Governance and management deficiencies in internal control identified during the audit that merit their attention.',
    keyRequirements: [
      'Significant Deficiency: A deficiency (or combination) of sufficient importance to merit the attention of TCWG (e.g., lack of segregation of duties, CFO overriding ERP approvals, absent bank reconciliations).',
      'Must communicate Significant Deficiencies in WRITING on a timely basis (Management Letter / Internal Control Report).',
    ],
    coreProcedures: [
      'Evaluate severity based on likelihood and magnitude of potential misstatement—NOT merely whether a misstatement actually occurred this year.',
    ],
    documentationAndReporting: [
      'Written letter describes deficiency, explains potential effect, and clarifies audit tested controls only to express FS opinion (not separate opinion on internal control effectiveness).',
    ],
    practicalExample: {
      title: 'Lack of Bank Payment Dual-Authorisation Segregation of Duties',
      scenario:
        'Single Finance Officer can create vendors in ERP, upload bank payment batch, and approve wire release without second signatory.',
      auditSteps: [
        'Even if no fraud was found in sample testing, auditor classifies control gap as a Significant Deficiency under ISA 265 and expands substantive cash/vendor testing.',
      ],
      opinionImpact:
        'Delivers formal Governance Letter recommendation to enforce dual-control approval.',
    },
  },
  {
    code: 'ISA 300',
    series: '300-450',
    seriesLabel: '300–450 Risk Assessment & Response',
    title: 'Planning an Audit of Financial Statements',
    effectiveNote: 'Effective 15 Dec 2009',
    objective:
      'Plan the audit so that it will be performed in an effective manner through an Overall Audit Strategy and a detailed Audit Plan.',
    keyRequirements: [
      'Overall Audit Strategy establishes Scope, Timing, Reporting Objectives, Materiality direction, and Resource allocation (experts, component teams).',
      'Audit Plan translates strategy into detailed Nature, Timing, and Extent (NTE) of risk assessment and further audit procedures.',
      'Planning is continual and iterative—update strategy & plan whenever audit evidence contradicts expectations.',
    ],
    coreProcedures: [
      'Perform preliminary engagement activities (ISA 220/210), assign specialised staff, coordinate inventory count attendance dates, and set milestone deadlines.',
    ],
    documentationAndReporting: [
      'Document Overall Audit Strategy, Audit Plan, and any significant mid-audit revisions + rationale.',
    ],
    practicalExample: {
      title: 'Mid-Audit Strategy Pivot After New Subsidiary Acquisition',
      scenario:
        'During interim work, auditor learns the client secretly acquired a 65% foreign manufacturing subsidiary on 1 Oct.',
      auditSteps: [
        'Update ISA 300 Strategy immediately: revise group materiality, integrate component auditor instructions (ISA 600), and schedule PPA fair-value specialist review (IFRS 3).',
      ],
      opinionImpact:
        'Prevents last-minute year-end coverage gaps in complex consolidation areas.',
    },
  },
  {
    code: 'ISA 315',
    series: '300-450',
    seriesLabel: '300–450 Risk Assessment & Response',
    title: 'Identifying and Assessing the Risks of Material Misstatement (Revised 2019)',
    effectiveNote: 'Effective 15 Dec 2021',
    objective:
      'Identify and assess Risks of Material Misstatement (RoMM), whether due to fraud or error, at the Financial Statement Level and Assertion Level to provide a basis for designing and implementing responses.',
    keyRequirements: [
      'Assess Inherent Risk and Control Risk SEPARATELY along the Spectrum of Inherent Risk using 5 Inherent Risk Factors: Complexity, Subjectivity, Change, Uncertainty, and Susceptibility to Bias/Fraud.',
      'Identify Significant Risks (those sitting near upper end of spectrum of inherent risk) requiring dedicated substantive audit focus.',
      'Understand the Entity & Environment, Applicable Framework, and all 5 Internal Control Components (Control Environment, Risk Assessment, Monitoring, Information System & IT General Controls [ITGCs], Control Activities).',
      'Stand-Back Requirement: Re-evaluate whether material classes/balances were omitted from RoMM assessment.',
    ],
    coreProcedures: [
      'Inquiries of management & operations, Preliminary Analytical Procedures (ratio shifts, margin anomalies), Observation & Walkthroughs tracing transactions end-to-end from initiation to Trial Balance.',
    ],
    documentationAndReporting: [
      'Document assessed RoMM at FS & Assertion levels (Occurrence, Completeness, Accuracy, Cut-off, Classification, Existence, Rights & Obligations, Valuation), Significant Risks, and ITGC reliability.',
    ],
    practicalExample: {
      title: 'Evaluating ITGCs & Spectrum of Inherent Risk on Valuation',
      scenario:
        'Client migrated ERP mid-year with weak user-access logs, and holds Level 3 unquoted investments valued via DCF.',
      auditSteps: [
        'Weak ITGCs -> Control Risk assessed at MAXIMUM (cannot rely on automated ERP controls).',
        'High Subjectivity + Uncertainty in Level 3 DCF -> Significant Inherent Risk on Valuation assertion.',
      ],
      opinionImpact:
        'Drives 100% substantive testing strategy and specialist involvement under ISA 330.',
    },
    corpSightLink: { nav: 'ratios', label: 'Run Risk Analytical Ratios' },
  },
  {
    code: 'ISA 320',
    series: '300-450',
    seriesLabel: '300–450 Risk Assessment & Response',
    title: 'Materiality in Planning and Performing an Audit',
    effectiveNote: 'Effective 15 Dec 2009',
    objective:
      'Apply the concept of Materiality appropriately in planning and performing the audit across Overall Materiality, Performance Materiality, and Specific Materiality.',
    keyRequirements: [
      'Overall (Planning) Materiality: Typically anchored to user-relevant benchmarks (e.g., 5% of Profit Before Tax for profit-oriented companies, 0.5%–1% of Revenue, or 1%–2% of Total Assets for asset-heavy/loss-making entities).',
      'Performance Materiality: Set LOWER than Overall Materiality (commonly 50%–75% of Overall Materiality) to reduce aggregation risk that uncorrected + undetected misstatements exceed Overall Materiality.',
      'Clearly Trivial Threshold (CTT / SUM posting threshold): Commonly 3%–5% of Overall Materiality.',
    ],
    coreProcedures: [
      'Revise materiality downward during the audit if actual full-year PBT comes in substantially lower than initial interim planning budget.',
    ],
    documentationAndReporting: [
      'Document benchmark choice, percentage applied, Overall Materiality, Performance Materiality, any lower Specific Materiality (e.g., KMP remuneration), and revisions.',
    ],
    practicalExample: {
      title: 'Computing Planning, Performance & Trivial Materiality',
      scenario:
        'Client’s normalised Profit Before Tax = $4,000,000. Control environment has moderate history of adjustments.',
      auditSteps: [
        'Overall Materiality = 5% × $4,000,000 = $200,000.',
        'Performance Materiality (at 65% due to prior errors) = 65% × $200,000 = $130,000 (drives sample sizes & tolerable error).',
        'Clearly Trivial Threshold (5%) = 5% × $200,000 = $10,000 (errors >= $10k accumulated on Summary of Unadjusted Differences).',
      ],
      opinionImpact:
        'Prevents over-auditing pennies while ensuring material $200k misstatements never slip past.',
    },
  },
  {
    code: 'ISA 330',
    series: '300-450',
    seriesLabel: '300–450 Risk Assessment & Response',
    title: 'The Auditor’s Responses to Assessed Risks',
    effectiveNote: 'Effective 15 Dec 2009',
    objective:
      'Design and implement overall responses to financial-statement-level risks and further audit procedures (Tests of Controls + Substantive Procedures) responsive to assertion-level RoMM.',
    keyRequirements: [
      'Regardless of assessed RoMM, auditor MUST design and perform Substantive Procedures for EVERY material class of transactions, account balance, and disclosure.',
      'Test Controls ONLY when intending to rely on control operating effectiveness OR when substantive procedures alone cannot provide sufficient evidence (e.g., fully automated high-volume telecom billing).',
      'Mandatory Substantive Closing Checks: Reconcile Financial Statements to underlying GL/Trial Balance and examine material journal entries/adjustments.',
    ],
    coreProcedures: [
      'Vary Nature (inspection/recalculation vs inquiry), Timing (year-end vs interim roll-forward), and Extent (larger sample sizes for higher RoMM).',
      'For Significant Risks (ISA 315): MUST perform substantive procedures specifically responsive to that risk (Tests of Details required if only substantive approach used).',
    ],
    documentationAndReporting: [
      'Link every assessed assertion risk cleanly to specific performed audit workpapers and conclusions.',
    ],
    practicalExample: {
      title: 'Financial Statement Close Tie-Out to Trial Balance',
      scenario:
        'Draft Income Statement reports Revenue $82.4M while mapped Trial Balance totals $81.9M before unapproved Excel plugs.',
      auditSteps: [
        'Under ISA 330.20, auditor reconciles every line item in Financial Statements back to the GL Trial Balance Mapping and inspects every top-side $0.5M consolidation adjustment.',
      ],
      opinionImpact:
        'Matches Corp Sight’s automated Trial Balance -> Financial Statements tie-out discipline.',
    },
    corpSightLink: { nav: 'accounting', label: 'Inspect Trial Balance Tie-Out' },
  },
  {
    code: 'ISA 402',
    series: '300-450',
    seriesLabel: '300–450 Risk Assessment & Response',
    title: 'Audit Considerations Relating to an Entity Using a Service Organisation',
    effectiveNote: 'Effective 15 Dec 2009',
    objective:
      'Obtain an understanding of outsourced services (payroll processors, cloud SaaS billing, custodial asset managers) sufficient to identify and assess RoMM and design responsive audit procedures.',
    keyRequirements: [
      'Type 1 Report (ISAE 3402 / SOC 1 Type 1): Describes design & implementation of service org controls at a SPECIFIC POINT IN TIME (useful for understanding only—NOT operating effectiveness).',
      'Type 2 Report (ISAE 3402 / SOC 1 Type 2): Tests DESIGN + OPERATING EFFECTIVENESS over a PERIOD OF TIME (required if user auditor wishes to reduce substantive testing via control reliance).',
      'Evaluate Complementary User Entity Controls (CUECs)—controls the client itself must still operate.',
    ],
    coreProcedures: [
      'Evaluate service auditor competence/independence, examine SOC 1 Type 2 exceptions/bridge letters covering period gap, OR perform direct substantive testing / site visits.',
    ],
    documentationAndReporting: [
      'Do NOT refer to the service auditor in an Unmodified Audit Report unless required by law.',
    ],
    practicalExample: {
      title: 'Handling a 3-Month SOC 1 Type 2 Period Gap',
      scenario:
        'Client outsources payroll ($18M/yr) to CloudPay; SOC 1 Type 2 covers 1 Oct 2024 – 30 Sep 2025, leaving Q4 (Oct–Dec 2025) uncovered.',
      auditSteps: [
        'Obtain Bridge Letter from CloudPay covering Oct–Dec 2025 confirming no material control changes.',
        'Supplement with substantive analytical recalculation of Q4 payroll + headcount reconciliation.',
      ],
      opinionImpact:
        'Covers outsourcing blind spots without risking an unexamined Q4 payroll control failure.',
    },
  },
  {
    code: 'ISA 450',
    series: '300-450',
    seriesLabel: '300–450 Risk Assessment & Response',
    title: 'Evaluation of Misstatements Identified during the Audit',
    effectiveNote: 'Effective 15 Dec 2009',
    objective:
      'Evaluate the effect of identified misstatements on the audit and of uncorrected misstatements, if any, on the financial statements.',
    keyRequirements: [
      'Accumulate ALL non-trivial misstatements (Factual = no doubt; Judgemental = estimate/policy disagreement; Projected = sample extrapolation to entire population).',
      'Request management to correct ALL accumulated misstatements (even individual immaterial ones if requested by governance).',
      'Evaluate whether remaining Uncorrected Misstatements are material INDIVIDUALLY OR IN AGGREGATE (considering both size and qualitative nature, e.g., swinging loss to profit or breaching debt covenants).',
    ],
    coreProcedures: [
      'Check impact of prior-year uncorrected misstatements carried into opening balances (“Iron Curtain” vs “Rollover” effect).',
      'Obtain Written Representation from management stating they believe uncorrected misstatements are immaterial.',
    ],
    documentationAndReporting: [
      'Maintain Summary of Unadjusted Audit Differences (SUD) attached to Audit Committee report.',
    ],
    practicalExample: {
      title: 'Qualitative Materiality: Small Misstatement Swinging Debt Covenant',
      scenario:
        'Overall Materiality = $200,000. Management refuses to fix a $95,000 factual classification error (moving Current Debt to Non-Current Debt), which happens to keep Current Ratio at 1.02x vs mandatory 1.00x bank covenant.',
      auditSteps: [
        'Although $95k < $200k quantitatively, ISA 450.11(a) dictates Qualitative Materiality—error masks a covenant breach.',
        'Treat the $95k misstatement as MATERIAL -> Require correction or issue a Qualified Opinion (ISA 705).',
      ],
      opinionImpact:
        'Prevents quantitative materiality thresholds from excusing covenant-masking errors.',
    },
  },
];
