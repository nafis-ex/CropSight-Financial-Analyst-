import { AccountingStandardDoc } from '../types/financial';

export const IFRS_STANDARDS: AccountingStandardDoc[] = [
  {
    code: 'Conceptual Framework',
    standardType: 'CONCEPTUAL',
    title: 'Conceptual Framework for Financial Reporting',
    topic: 'Presentation & Reporting',
    status: 'Active',
    effectiveNote: 'Revised March 2018',
    objectiveAndScope:
      'Sets out the fundamental concepts that underlie general purpose financial reporting: objective of financial reporting, qualitative characteristics, financial statement elements, recognition, derecognition, measurement, and capital maintenance.',
    recognitionAndMeasurement: [
      'Fundamental Qualitative Characteristics: Relevance (predictive & confirmatory value, materiality) and Faithful Representation (complete, neutral, free from error—supported by prudence).',
      'Enhancing Characteristics: Comparability, Verifiability, Timeliness, Understandability.',
      'Asset: Present economic resource controlled by entity as a result of past events (right with potential to produce economic benefits).',
      'Liability: Present obligation to transfer an economic resource as a result of past events.',
      'Measurement Bases: Historical Cost vs Current Value (Fair Value, Value in Use / Fulfilment Value, Current Cost).',
    ],
    presentationAndDisclosure: [
      'Guides entities via IAS 8 when no specific IFRS standard applies to a transaction.',
      'Clarifies P&L is primary source of financial performance information; OCI used exceptionally.',
    ],
    statementImpact:
      'Serves as the constitutional bedrock behind Assets, Liabilities, Equity, Income, and Expenses.',
    workedExample: {
      title: 'Applying Asset/Liability Definitions to Staff Training vs. Warranty',
      scenario:
        'Company spends $100,000 training staff (expects higher future sales) and promises free 1-year repairs on products already sold.',
      calculationOrJournal: [
        'Staff Training ($100k): Entity does NOT control employees (they can leave) -> Fails Asset definition -> Expense immediately.',
        'Product Warranty: Past event (sale) created present obligation to transfer repair resources -> Meets Liability definition -> Recognise Provision.',
      ],
      financialImpact:
        'Prevents capitalising employee human capital while ensuring warranty obligations appear on the Balance Sheet.',
    },
    corpSightLink: { nav: 'statements', label: 'Explore Financial Statements' },
  },
  {
    code: 'IFRS 1',
    standardType: 'IFRS',
    title: 'First-time Adoption of International Financial Reporting Standards',
    topic: 'Presentation & Reporting',
    status: 'Active',
    effectiveNote: 'Effective 1 Jul 2009',
    objectiveAndScope:
      'Ensures an entity’s first IFRS financial statements (and interim reports for part of that period) contain high-quality, transparent, and comparable information over all periods presented.',
    recognitionAndMeasurement: [
      'Prepare an Opening IFRS Statement of Financial Position at the Date of Transition (beginning of earliest comparative period presented).',
      'General Rule: Apply all IFRS effective at the end of the first IFRS reporting period RETROSPECTIVELY—recognise all IFRS assets/liabilities, derecognise non-IFRS items, reclassify, and remeasure via Opening Retained Earnings.',
      'Provides mandatory exceptions (e.g., estimates, derecognition, hedge accounting, NCI) and optional exemptions (e.g., Fair Value as deemed cost for PP&E, cumulative FX translation reset to zero).',
    ],
    presentationAndDisclosure: [
      'Present at least 3 Balance Sheets (Opening Transition, Comparative Year-End, Current Year-End).',
      'Include explicit Equity Reconciliation (Previous GAAP -> IFRS) at transition & last GAAP year-end, plus Total Comprehensive Income reconciliation.',
    ],
    statementImpact:
      'Adjusts Opening Retained Earnings and requires a 3rd Statement of Financial Position on transition.',
    workedExample: {
      title: 'Transition Adjustment from Local GAAP to IFRS',
      scenario:
        'On 1 Jan 2024 (Transition Date), entity switches from local GAAP to IFRS. Local GAAP expensed $300k development costs that qualified under IAS 38, and carried a $120k restructuring reserve that fails IAS 37 criteria.',
      calculationOrJournal: [
        'Recognise Qualifying Intangibles: Dr Intangible Assets $300,000 / Cr Opening Retained Earnings $300,000.',
        'Derecognise Invalid Reserve: Dr Restructuring Provision $120,000 / Cr Opening Retained Earnings $120,000.',
        'Net Opening Equity Uplift = +$420,000 (before deferred tax under IAS 12).',
      ],
      financialImpact:
        'Restores clean IFRS baseline Equity in the Transition Equity Reconciliation note.',
    },
  },
  {
    code: 'IFRS 2',
    standardType: 'IFRS',
    title: 'Share-based Payment',
    topic: 'Liabilities, Provisions & Benefits',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 2005',
    objectiveAndScope:
      'Requires entities to recognise share-based payment transactions (including employee stock options, RSUs, SARs, and equity-settled vendor purchases) in profit or loss and financial position.',
    recognitionAndMeasurement: [
      'Equity-Settled Transactions: Measure at Fair Value of goods/services received (or for employees, Grant-Date Fair Value of equity instruments using Black-Scholes / Binomial model) — DO NOT remeasure grant-date fair value later.',
      'Expense is spread over the Vesting Period; adjust cumulatively for non-market vesting conditions (e.g., employee turnover, EPS targets), but do NOT reverse expense if market conditions (e.g., TSR target) fail.',
      'Cash-Settled Transactions (Share Appreciation Rights): Recognise Liability remeasured at Fair Value at EVERY reporting date until settlement, with changes in P&L.',
    ],
    presentationAndDisclosure: [
      'Disclose option pricing model inputs (volatility, dividend yield, risk-free rate), weighted-average exercise prices, outstanding/exercisable options, and total expense recognised.',
    ],
    statementImpact:
      'Reduces Operating Income via non-cash Share-Based Compensation expense while increasing Share-Based Payment Reserve (Equity) or Liabilities.',
    workedExample: {
      title: 'Employee Stock Option Vesting Expense with Turnover Estimate',
      scenario:
        'On 1 Jan 2024, 100 employees receive 500 options each, vesting 31 Dec 2026 (3 yrs) if still employed. Grant-date option FV = $12. Year 1 expected retention = 85%; Year 2 revised expected retention = 90%.',
      calculationOrJournal: [
        'Year 1 Cumulative Expense = (100 × 85% × 500) × $12 × (1/3) = $170,000.',
        'Year 1 Entry: Dr Staff Expense $170,000 / Cr Equity (SBP Reserve) $170,000.',
        'Year 2 Cumulative Required = (100 × 90% × 500) × $12 × (2/3) = $360,000.',
        'Year 2 Charge = $360,000 - $170,000 = $190,000 (Dr Expense / Cr Equity).',
      ],
      financialImpact:
        'Captures compensation cost over the 3-year service period with zero cash outflow.',
    },
  },
  {
    code: 'IFRS 3',
    standardType: 'IFRS',
    title: 'Business Combinations',
    topic: 'Group, Consolidation & Equity',
    status: 'Active',
    effectiveNote: 'Effective 1 Jul 2009',
    objectiveAndScope:
      'Prescribes acquisition-method accounting when an acquirer obtains control of one or more businesses (integrated set of inputs + substantive process capable of producing outputs).',
    recognitionAndMeasurement: [
      'Acquisition Method 4 Steps: (1) Identify Acquirer, (2) Determine Acquisition Date, (3) Recognise & measure identifiable assets acquired, liabilities assumed (including previously unrecognised intangibles like customer lists/brands) at Acquisition-Date Fair Value, plus any Non-Controlling Interest (NCI at FV or proportionate share of net assets), and (4) Recognise Goodwill or Bargain Purchase Gain.',
      'Goodwill = Consideration Transferred (at FV, including Contingent Consideration) + NCI + Fair Value of prior equity stake - Fair Value of Net Identifiable Assets.',
      'Transaction/Advisory Costs (legal, due diligence) MUST be EXPENSED in P&L (NEVER capitalised into Goodwill).',
      'Bargain Purchase (Negative Goodwill): Reassess valuations first, then recognise gain immediately in P&L.',
    ],
    presentationAndDisclosure: [
      'Disclose purchase price allocation (PPA), rationale for goodwill, revenue/profit contributed since acquisition, and pro-forma full-year combined revenue & profit.',
    ],
    statementImpact:
      'Creates Goodwill & stepped-up Fair Value Intangibles/PP&E on Consolidated Balance Sheet; transaction fees hit G&A expense.',
    workedExample: {
      title: 'Purchase Price Allocation (PPA) & Goodwill Calculation',
      scenario:
        'Acquirer pays $10.0M cash for 80% of Target. Target Book Net Assets = $7.0M, plus unrecognised Brand Fair Value = $1.5M. Acquirer also paid $250k M&A legal fees. Policy measures NCI at Fair Value ($2.4M).',
      calculationOrJournal: [
        'FV of Net Identifiable Assets = $7.0M + $1.5M = $8.5M.',
        'Goodwill = Consideration ($10.0M) + NCI FV ($2.4M) - Net Assets FV ($8.5M) = $3.9M.',
        'M&A Legal Fees ($250k): Dr G&A Expense $250k / Cr Cash $250k (NOT added to Goodwill).',
      ],
      financialImpact:
        'Group Balance Sheet adds $8.5M identifiable net assets, $3.9M Goodwill, and $2.4M NCI Equity.',
    },
  },
  {
    code: 'IFRS 4',
    standardType: 'IFRS',
    title: 'Insurance Contracts (Superseded Legacy Standard)',
    topic: 'Specialized & Sustainability',
    status: 'Transitional / Legacy Ref',
    effectiveNote: 'Replaced by IFRS 17 effective 1 Jan 2023',
    objectiveAndScope:
      'Former interim insurance standard that permitted insurers to continue local GAAP accounting practices prior to full harmonisation under IFRS 17.',
    recognitionAndMeasurement: [
      'Allowed diverse national reserving rules subject to a basic Liability Adequacy Test.',
      'Fully replaced from 2023 onward by IFRS 17, which enforces uniform discounting, Contractual Service Margin (CSM), and Risk Adjustment.',
    ],
    presentationAndDisclosure: [
      'Historical comparisons with pre-2023 insurance filings require adjustment for IFRS 17 restatements.',
    ],
    statementImpact:
      'Legacy reference only; active insurers must report under IFRS 17.',
    workedExample: {
      title: 'Why Insurers Switched from IFRS 4 to IFRS 17',
      scenario:
        'An insurer collected $1,200 annual premium upfront under IFRS 4 vs IFRS 17.',
      calculationOrJournal: [
        'Legacy IFRS 4 often recognised gross cash premiums immediately as revenue ("written premiums").',
        'IFRS 17 spreads insurance revenue systematically as coverage service is provided and isolates investment components.',
      ],
      financialImpact:
        'Dramatically improves comparability across global insurance groups.',
    },
  },
  {
    code: 'IFRS 5',
    standardType: 'IFRS',
    title: 'Non-current Assets Held for Sale and Discontinued Operations',
    topic: 'Assets, Leases & Intangibles',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 2005',
    objectiveAndScope:
      'Specifies accounting for assets held for sale and the presentation and disclosure of discontinued operations.',
    recognitionAndMeasurement: [
      'Classify as Held for Sale when carrying amount will be recovered principally through a SALE transaction rather than continuing use (available for immediate sale in present condition AND sale is HIGHLY PROBABLE within 1 year).',
      'Measure at LOWER of Carrying Amount and Fair Value Less Costs to Sell (FVLCS); write-downs hit P&L.',
      'STOP Depreciation/Amortisation immediately upon classification as Held for Sale.',
      'Discontinued Operation: A component disposed of or classified as held for sale representing a separate major line of business or geographical area.',
    ],
    presentationAndDisclosure: [
      'Present Held-for-Sale Assets and directly associated Liabilities separately inside Current Assets / Current Liabilities (NEVER offset).',
      'Present a single post-tax line in P&L for Discontinued Operations (with prior comparative P&L restated cleanly).',
    ],
    statementImpact:
      'Segregates divestitures from Continuing Operations so revenue growth and operating margins are not distorted.',
    workedExample: {
      title: 'Factory Held-for-Sale Reclassification & Depreciation Stoppage',
      scenario:
        'On 30 Sep, Board commits to sell a division building (Carrying Amount $820,000, normal dep $40k/yr) with active broker marketing. Fair Value is $790,000 and agent fee is $25,000.',
      calculationOrJournal: [
        'FVLCS = $790,000 - $25,000 = $765,000 < Carrying Amount ($820,000).',
        'Impairment Write-Down = $820,000 - $765,000 = $55,000 (Dr Impairment Loss / Cr Asset Held for Sale).',
        'Reclassify $765,000 from Non-Current PP&E to Current Asset Held for Sale; Charge ZERO Q4 depreciation.',
      ],
      financialImpact:
        'Current Assets rise by $765,000, Non-Current PP&E drops by $820,000, and Q4 operating depreciation ceases.',
    },
  },
  {
    code: 'IFRS 6',
    standardType: 'IFRS',
    title: 'Exploration for and Evaluation of Mineral Resources',
    topic: 'Specialized & Sustainability',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 2006',
    objectiveAndScope:
      'Specifies limited financial reporting rules for Exploration & Evaluation (E&E) expenditures (searching for oil, gas, minerals after obtaining legal exploration rights and before technical/commercial feasibility is proven).',
    recognitionAndMeasurement: [
      'Permits entities to develop an accounting policy determining which E&E costs are recognised as E&E Assets (tangible drilling rigs vs intangible drilling rights).',
      'Test E&E Assets for impairment whenever facts suggest carrying amount exceeds recoverable amount (e.g., exploration licence expired, no further budget, commercial non-viability).',
    ],
    presentationAndDisclosure: [
      'Disclose E&E accounting policies and amounts of assets, liabilities, income, expense, and operating/investing cash flows arising from mineral exploration.',
    ],
    statementImpact:
      'Prevents premature forced write-off of viable exploration assets prior to reserve confirmation.',
    workedExample: {
      title: 'Dry-Well Exploration Impairment Trigger',
      scenario:
        'Mining Co. capitalised $1.4M in drilling rights for Block B. Exploratory surveys show zero commercial ore and the exploration budget for Block B is cancelled.',
      calculationOrJournal: [
        'Impairment Trigger under IFRS 6.20(b)/(c) exists immediately.',
        'Entry: Dr E&E Impairment Expense (P&L) $1,400,000 / Cr Exploration & Evaluation Assets $1,400,000.',
      ],
      financialImpact:
        'Eliminates non-viable capitalised exploration assets from the Balance Sheet immediately.',
    },
  },
  {
    code: 'IFRS 7',
    standardType: 'IFRS',
    title: 'Financial Instruments: Disclosures',
    topic: 'Financial Instruments',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 2007 (ECL & Supplier Finance updates 2024)',
    objectiveAndScope:
      'Requires disclosures enabling users to evaluate the significance of financial instruments for financial position and performance, plus the nature and extent of Credit, Liquidity, and Market Risks.',
    recognitionAndMeasurement: [
      'Complements IAS 32 (Presentation) and IFRS 9 (Recognition & Measurement).',
      'Requires breakdown of carrying amounts by IFRS 9 category (Amortised Cost, FVOCI, FVTPL).',
      'Credit Risk Disclosures: Aged Receivables Expected Credit Loss (ECL) allowance reconciliation and concentration risk.',
      'Liquidity Risk Disclosures: Contractual UNDISCOUNTED maturity analysis of financial liabilities (e.g., <1 yr, 1–5 yrs, >5 yrs).',
      'Market Risk Disclosures: Sensitivity analysis for Interest Rate, Foreign Currency, and Price risks.',
    ],
    presentationAndDisclosure: [
      'Must disclose defaults/breaches on loans payable, collateral pledged/held, and transfers of financial assets not derecognised (e.g., recourse factoring).',
    ],
    statementImpact:
      'Provides essential audit & credit-risk transparency behind debt covenants, liquidity walls, and AR collectability.',
    workedExample: {
      title: 'Contractual Undiscounted Liquidity Maturity Table',
      scenario:
        'Company owes $1,000,000 6% bank debt maturing in 3 years (carrying amount $1,000,000).',
      calculationOrJournal: [
        'Balance Sheet Carrying Amount = $1,000,000.',
        'IFRS 7 Liquidity Table MUST show undiscounted future cash outflows (principal + coupons): Year 1 = $60k, Year 2 = $60k, Year 3 = $1,060k -> Total Undiscounted Outflows = $1,180,000.',
      ],
      financialImpact:
        'Reveals true gross debt-service cash demands vs carrying principal.',
    },
    corpSightLink: { nav: 'cashflow', label: 'Review Cash & Debt Liquidity' },
  },
  {
    code: 'IFRS 8',
    standardType: 'IFRS',
    title: 'Operating Segments',
    topic: 'Presentation & Reporting',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 2009 (Mandatory for publicly traded entities)',
    objectiveAndScope:
      'Requires listed entities to disclose information enabling users to evaluate the nature and financial effects of the business activities and economic environments in which they operate, using the “Management Approach”.',
    recognitionAndMeasurement: [
      'Identify Operating Segments based on internal reports regularly reviewed by the Chief Operating Decision Maker (CODM) to allocate resources and assess performance.',
      'Quantitative 10% Thresholds: Report segment separately if (a) Revenue >= 10% of combined segment revenue, (b) Profit/Loss >= 10% of greater of combined profit or combined loss, OR (c) Assets >= 10% of combined segment assets.',
      'Total external revenue reported across reportable segments must equal at least 75% of total entity revenue (otherwise add smaller segments).',
    ],
    presentationAndDisclosure: [
      'Disclose segment revenue (external vs intersegment), segment profit/loss, assets/liabilities, reconciliation to consolidated IFRS totals, geographical revenue, and major customer dependence (>= 10% of revenue).',
    ],
    statementImpact:
      'Reveals high-margin vs loss-making divisions and single-customer concentration risks.',
    workedExample: {
      title: '10% Reportable Segment & Major Customer Concentration Test',
      scenario:
        'Group Revenue = $50.0M across Cloud ($32M), Hardware ($14M), and Consulting ($4M). One retail customer buys $7.5M.',
      calculationOrJournal: [
        'Cloud (64%) & Hardware (28%) exceed 10% revenue threshold -> Both Reportable. Together they equal 92% >= 75% minimum coverage.',
        'Consulting ($4M = 8%) falls below 10% revenue threshold -> Reported in “All Other Segments” (unless >=10% of profit or assets).',
        'Single Customer ($7.5M / $50M = 15% >= 10%) -> Mandatory disclosure of customer concentration & which segment(s) record the revenue.',
      ],
      financialImpact:
        'Exposes hidden customer concentration (15%) even if client names remain confidential.',
    },
  },
  {
    code: 'IFRS 9',
    standardType: 'IFRS',
    title: 'Financial Instruments',
    topic: 'Financial Instruments',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 2018',
    objectiveAndScope:
      'Establishes principles for Classification & Measurement of financial assets and liabilities, forward-looking Expected Credit Loss (ECL) Impairment, and Hedge Accounting.',
    recognitionAndMeasurement: [
      'Financial Asset Classification (2 Tests): (1) Business Model (Hold to Collect, Hold to Collect & Sell, Other) & (2) SPPI Test (Solely Payments of Principal & Interest).',
      'Categories: Amortised Cost (Hold to Collect + SPPI), FVOCI (Hold to Collect & Sell + SPPI, or irrevocable election for non-trading equity investments—never recycled), FVTPL (default/trading/derivatives).',
      '3-Stage Expected Credit Loss (ECL) Model: Stage 1 (12-month ECL on performing assets), Stage 2 (Lifetime ECL upon significant credit deterioration), Stage 3 (Lifetime ECL + net interest on credit-impaired assets). Simplified Approach (Lifetime ECL matrix) applies to Trade Receivables.',
      '10% Debt Modification Rule: If PV of modified debt cash flows differs by >= 10%, treat as extinguishment with P&L gain/loss.',
    ],
    presentationAndDisclosure: [
      'ECL allowances and changes presented clearly in P&L; loss allowance netted against financial asset carrying value.',
    ],
    statementImpact:
      'Requires proactive bad-debt provisioning on Accounts Receivable via forward-looking ECL matrices rather than waiting for defaults.',
    workedExample: {
      title: 'Trade Receivable Expected Credit Loss (ECL) Provision Matrix',
      scenario:
        'Year-end Trade Receivables total $1,000,000: $700k Current (0.5% historical/forward loss rate), $200k 1–60 days past due (4% loss rate), $100k >60 days past due (25% loss rate). Prior allowance was $22,000.',
      calculationOrJournal: [
        'Required ECL Allowance = ($700k × 0.5%) + ($200k × 4%) + ($100k × 25%) = $3,500 + $8,000 + $25,000 = $36,500.',
        'Incremental Charge Needed = $36,500 - $22,000 = $14,500.',
        'Journal: Dr Expected Credit Loss Expense (P&L) $14,500 / Cr Loss Allowance for AR $14,500.',
      ],
      financialImpact:
        'Net Accounts Receivable reports at $963,500; P&L absorbs $14,500 upfront credit deterioration.',
    },
    corpSightLink: { nav: 'ratios', label: 'Check Receivable Days & Liquidity' },
  },
  {
    code: 'IFRS 10',
    standardType: 'IFRS',
    title: 'Consolidated Financial Statements',
    topic: 'Group, Consolidation & Equity',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 2013',
    objectiveAndScope:
      'Establishes principles for the presentation and preparation of Consolidated Financial Statements when an entity controls one or more other entities.',
    recognitionAndMeasurement: [
      'Single Control Model (ALL 3 required): (1) POWER over the investee (current ability to direct relevant activities—even with <50% voting rights via de facto control or potential voting rights), (2) Exposure/rights to VARIABLE RETURNS, and (3) Ability to use Power to affect Variable Returns.',
      'Consolidation Procedures: Combine 100% of Parent and Subsidiary assets, liabilities, equity, income, expenses, and cash flows line-by-line; Eliminate Parent’s Investment vs Subsidiary Pre-Acquisition Equity; Eliminate 100% of intragroup balances, revenues, and unrealised profits; Recognise Non-Controlling Interest (NCI) separately inside Equity.',
      'Investment Entities (e.g., PE/VC funds) measure subsidiaries at FVTPL rather than consolidating.',
    ],
    presentationAndDisclosure: [
      'Changes in ownership without loss of control are Equity transactions (no P&L gain/loss). Loss of control derecognises sub & recognises remaining stake at FV with P&L gain/loss.',
    ],
    statementImpact:
      'Explains full line-by-line group financial statements and elimination of intercompany sales/receivables.',
    workedExample: {
      title: 'Full Line-by-Line Consolidation & Intragroup Inventory Elimination',
      scenario:
        'Parent (80% owner) sells inventory costing $60,000 to Subsidiary for $90,000. At year-end, 50% of the goods remain unsold in Subsidiary’s warehouse.',
      calculationOrJournal: [
        'Eliminate 100% of Intragroup Revenue/COGS: Dr Revenue $90,000 / Cr COGS $90,000.',
        'Unrealised Profit in Closing Inventory = 50% × ($90,000 - $60,000) = $15,000.',
        'Group Inventory Elimination: Dr COGS $15,000 / Cr Consolidated Inventory $15,000.',
      ],
      financialImpact:
        'Prevents overstating Group Revenue (+$90k), Group Inventory (+$15k), and Consolidated Net Profit (+$15k) via internal transfers.',
    },
  },
  {
    code: 'IFRS 11',
    standardType: 'IFRS',
    title: 'Joint Arrangements',
    topic: 'Group, Consolidation & Equity',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 2013',
    objectiveAndScope:
      'Establishes principles for financial reporting by entities that have an interest in arrangements controlled jointly (contractual unanimous consent over relevant activities).',
    recognitionAndMeasurement: [
      'Classify Joint Arrangement into two types based on Rights & Obligations:',
      '(1) Joint Operation: Parties have direct rights to assets and obligations for liabilities -> Each operator recognises its own share of Assets, Liabilities, Revenues, and Expenses line-by-line.',
      '(2) Joint Venture: Separate vehicle where parties have rights ONLY to the NET ASSETS -> Account using the Equity Method (IAS 28); Proportionate consolidation is strictly PROHIBITED.',
    ],
    presentationAndDisclosure: [
      'Assess legal form, contractual terms, and “other facts and circumstances” (e.g., whether output is sold almost exclusively to the partners).',
    ],
    statementImpact:
      'Determines whether joint project debt & revenue appear on-balance-sheet (Joint Operation) or as a single net line (Joint Venture).',
    workedExample: {
      title: 'Distinguishing a Joint Venture (Equity Method) vs. Joint Operation',
      scenario:
        'Two infrastructure firms form a 50/50 incorporated Ltd company (“TollCo”) owning a toll bridge; Tolls are collected from the public and TollCo pays its own debt without partner guarantees.',
      calculationOrJournal: [
        'Because TollCo is a separate limited vehicle and partners have rights only to Net Assets -> Classify as a JOINT VENTURE.',
        'Each partner accounts for 50% under IAS 28 Equity Method (single Investment line), NOT 50% proportionate consolidation.',
      ],
      financialImpact:
        'TollCo’s project debt stays off each partner’s standalone/group Balance Sheet.',
    },
  },
  {
    code: 'IFRS 12',
    standardType: 'IFRS',
    title: 'Disclosure of Interests in Other Entities',
    topic: 'Group, Consolidation & Equity',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 2013',
    objectiveAndScope:
      'Requires comprehensive disclosure of an entity’s interests in Subsidiaries, Joint Arrangements, Associates, and Unconsolidated Structured Entities (e.g., securitisation SPVs).',
    recognitionAndMeasurement: [
      'Pure disclosure standard requiring clarity on significant judgements used to establish control, joint control, or significant influence.',
      'Requires summarised financial information (revenue, profit, assets, liabilities, dividends) for subsidiaries with material NCI and material JVs/Associates.',
    ],
    presentationAndDisclosure: [
      'Disclose protective rights/restrictions on cash transfers from subsidiaries, nature of risks from unconsolidated structured entities, and maximum exposure to loss.',
    ],
    statementImpact:
      'Surfaces hidden off-balance-sheet SPV risks and non-controlling minority cash trapped inside subsidiaries.',
    workedExample: {
      title: 'Summarised Financial Disclosure for Material NCI Subsidiary',
      scenario:
        'Group holds 60% of Listed Sub (40% NCI). Listed Sub holds $15M cash, $40M debt, and $8M profit.',
      calculationOrJournal: [
        'Under IFRS 12.12, Group MUST disclose Listed Sub’s summarised Balance Sheet, P&L, Cash Flows, Dividends paid to NCI ($2M), and accumulated NCI ($18M).',
      ],
      financialImpact:
        'Allows analysts to evaluate whether parent actually has free access to subsidiary cash vs minority restrictions.',
    },
  },
  {
    code: 'IFRS 13',
    standardType: 'IFRS',
    title: 'Fair Value Measurement',
    topic: 'Assets, Leases & Intangibles',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 2013',
    objectiveAndScope:
      'Defines Fair Value, sets out a single framework for measuring Fair Value whenever another IFRS requires or permits it, and standardises Fair Value disclosures.',
    recognitionAndMeasurement: [
      'Fair Value = Exit Price (price received to sell an asset or paid to transfer a liability in an orderly transaction between market participants at the measurement date).',
      'Measured in Principal Market (or Most Advantageous Market), reflecting Highest & Best Use for non-financial assets.',
      '3-Level Fair Value Hierarchy: Level 1 (unadjusted quoted prices in active markets), Level 2 (observable inputs directly/indirectly like yield curves or comparable deals), Level 3 (unobservable inputs like DCF projections / management assumptions).',
    ],
    presentationAndDisclosure: [
      'Mandatory Level 1 / 2 / 3 table, transfers between levels, and sensitivity + reconciliation for recurring Level 3 valuations.',
    ],
    statementImpact:
      'Directly governs reliability of Investment Property, Derivatives, Biological Assets, PPA, and FVTPL Securities.',
    workedExample: {
      title: 'Principal Market vs. Most Advantageous Market Selection',
      scenario:
        'An asset trades in Market A (largest volume = 80%) at $100 with $5 transaction cost & $2 transport cost, and in Market B (20% volume) at $104 with $3 transaction cost & $2 transport cost.',
      calculationOrJournal: [
        'Market A has the greatest volume/level of activity -> Market A is the PRINCIPAL Market (overrides Market B even if Market B nets $99 vs Market A $93).',
        'IFRS 13 Fair Value = Market A Price ($100) - Transport Cost ($2) = $98. (Transaction costs of $5 are NEVER deducted from Fair Value, though deducted in FVLCS).',
      ],
      financialImpact:
        'Ensures consistent exit-price measurement ($98) without arbitrary market cherry-picking.',
    },
  },
  {
    code: 'IFRS 14',
    standardType: 'IFRS',
    title: 'Regulatory Deferral Accounts',
    topic: 'Specialized & Sustainability',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 2016 (Interim optional standard for first-time adopters)',
    objectiveAndScope:
      'Permits first-time adopters of IFRS that conduct rate-regulated activities (e.g., electric/water utilities) to continue recognising regulatory deferral account balances per their previous GAAP pending the IASB’s comprehensive Rate-Regulated Activities standard.',
    recognitionAndMeasurement: [
      'Applicable ONLY to first-time IFRS adopters already recognising regulatory deferral accounts under prior GAAP (existing IFRS reporters cannot start applying IFRS 14).',
      'Balances must be tested for impairment under IAS 36.',
    ],
    presentationAndDisclosure: [
      'Must isolate Regulatory Deferral Account debit/credit balances and net P&L movements on SEPARATE lines below subtotals on the Balance Sheet and Statement of Profit or Loss.',
    ],
    statementImpact:
      'Isolates utility tariff true-up timing differences clearly away from ordinary operating assets/revenues.',
    workedExample: {
      title: 'Isolating Utility Fuel-Cost Deferral Under IFRS 14',
      scenario:
        'Regulated grid utility incurs $4M excess fuel costs approved for recovery via next year’s consumer electricity tariffs.',
      calculationOrJournal: [
        'Keep $4M in “Regulatory Deferral Account Debit Balances” presented as a separate subtotal line on Balance Sheet, and $4M net movement separately in P&L.',
      ],
      financialImpact:
        'Preserves rate-regulated income matching while keeping standard IFRS subtotals clean.',
    },
  },
  {
    code: 'IFRS 15',
    standardType: 'IFRS',
    title: 'Revenue from Contracts with Customers',
    topic: 'Revenue, Taxes & Grants',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 2018 (Replaced IAS 11 & IAS 18)',
    objectiveAndScope:
      'Establishes a comprehensive single 5-step model for recognising revenue from all customer contracts (goods, services, construction, software/SaaS, licences).',
    recognitionAndMeasurement: [
      '5-Step Model: (1) Identify Contract with Customer, (2) Identify Separate Performance Obligations (distinct goods/services), (3) Determine Transaction Price (estimate Variable Consideration with constraint, adjust for Significant Financing Component >12 mos), (4) Allocate Transaction Price based on relative Standalone Selling Prices (SSP), (5) Recognise Revenue WHEN (or as) each obligation is satisfied via transfer of CONTROL (Over Time if 1 of 3 criteria met, otherwise Point in Time).',
      'Distinguish Principal (gross revenue) vs Agent (net commission revenue only).',
      'Contract Asset (unbilled right conditional on future performance) vs Trade Receivable (unconditional right) vs Contract Liability (unearned / deferred revenue).',
    ],
    presentationAndDisclosure: [
      'Disaggregate revenue by product/region/timing, Contract Asset & Liability balances, Remaining Performance Obligations (backlog), and significant timing judgements.',
    ],
    statementImpact:
      'Governs Top-Line Revenue, Deferred Revenue Liabilities, and Revenue vs. OCF Quality.',
    workedExample: {
      title: '5-Step Allocation: Bundled Software Licence + 2-Year Support',
      scenario:
        'Vendor signs a $120,000 contract upfront covering: (A) On-premise software licence (SSP = $100,000, delivered Day 1) and (B) 2-year technical support & cloud patches (SSP = $50,000, delivered evenly over 24 months).',
      calculationOrJournal: [
        'Total Standalone Selling Price (SSP) = $100k + $50k = $150,000 (Contract discount = 20%).',
        'Allocate Transaction Price ($120k): Software Licence = $120k × ($100k/$150k) = $80,000; 2-Year Support = $120k × ($50k/$150k) = $40,000 ($20k/yr).',
        'Day 1 Delivery: Dr Cash $120,000 / Cr Revenue (Licence, Point in Time) $80,000 / Cr Contract Liability (Deferred Support) $40,000.',
        'Year 1 Support Recognition: Dr Contract Liability $20,000 / Cr Revenue (Support, Over Time) $20,000.',
      ],
      financialImpact:
        'Year 1 Revenue = $100,000 ($80k + $20k) while Cash collected = $120,000, leaving $20,000 Deferred Revenue Liability.',
    },
    corpSightLink: { nav: 'statements', label: 'Review Revenue & Margins' },
  },
  {
    code: 'IFRS 16',
    standardType: 'IFRS',
    title: 'Leases',
    topic: 'Assets, Leases & Intangibles',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 2019 (Replaced IAS 17)',
    objectiveAndScope:
      'Eliminates the off-balance-sheet “operating lease” loophole for lessees by requiring recognition of a Right-of-Use (ROU) Asset and Lease Liability for virtually all leases (>12 months & non-low-value).',
    recognitionAndMeasurement: [
      'Lessee Initial Recognition: Lease Liability = Present Value of unpaid lease payments discounted at Implicit Rate (or Incremental Borrowing Rate, IBR). ROU Asset = Lease Liability + initial direct costs + prepaid lease payments + dismantling estimate - lease incentives.',
      'Lessee Subsequent Measurement: ROU Asset depreciated (typically straight-line); Lease Liability accreted at IBR via Effective Interest Method (Interest Expense in P&L) and reduced by cash lease payments.',
      'Optional Exemptions: Short-term leases (<= 12 months) and Low-value assets (e.g., laptops/printers <= ~$5,000) may stay straight-line opex.',
      'Lessor Accounting remains split between Finance Lease (derecognise asset, book Lease Receivable) and Operating Lease (keep asset, straight-line rental income).',
    ],
    presentationAndDisclosure: [
      'Cash Flow Split: Lease PRINCIPAL payments go to FINANCING Cash Flows; Lease INTEREST goes per IAS 7 policy (Operating or Financing); Short-term/low-value rent stays in Operating Cash Flows.',
    ],
    statementImpact:
      'Increases Total Assets (ROU Asset), Total Debt (Lease Liability), EBITDA (rent replaced by D&A + Interest), and Operating Cash Flow.',
    workedExample: {
      title: '3-Year Warehouse Lease Initial & Year 1 Accounting',
      scenario:
        'Lessee signs a 3-year warehouse lease at $100,000 payable at the end of each year; Incremental Borrowing Rate (IBR) = 6% (3-yr PV annuity factor @6% = 2.6730).',
      calculationOrJournal: [
        'Day 1 Lease Liability & ROU Asset = $100,000 × 2.6730 = $267,300.',
        'Day 1 Entry: Dr ROU Asset $267,300 / Cr Lease Liability $267,300.',
        'Year 1 Depreciation = $267,300 / 3 = $89,100 (Dr Depreciation / Cr ROU Asset).',
        'Year 1 Interest Expense = 6% × $267,300 = $16,038; Principal Repaid = $100,000 - $16,038 = $83,962.',
        'Closing Year 1 Lease Liability = $267,300 - $83,962 = $183,338.',
      ],
      financialImpact:
        'Total Year 1 P&L expense is $105,138 ($89,100 D&A + $16,038 Interest) front-loaded vs $100k cash rent, boosting EBITDA by $100,000.',
    },
    corpSightLink: { nav: 'ratios', label: 'Inspect Debt & EBITDA Ratios' },
  },
  {
    code: 'IFRS 17',
    standardType: 'IFRS',
    title: 'Insurance Contracts',
    topic: 'Specialized & Sustainability',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 2023 (Replaced IFRS 4)',
    objectiveAndScope:
      'Establishes uniform principles for recognition, measurement, presentation, and disclosure of insurance contracts issued, reinsurance contracts held, and investment contracts with discretionary participation features.',
    recognitionAndMeasurement: [
      'General Measurement Model (Building Block Approach): Group contracts by portfolio & profitability cohort; measure Fulfilment Cash Flows (unbiased probability-weighted PV of future cash inflows/outflows + Risk Adjustment for non-financial risk) + Contractual Service Margin (CSM = unearned profit released as coverage is provided).',
      'If a group of contracts is Onerous (expected loss at inception), recognise Loss Component IMMEDIATELY in P&L (CSM = 0).',
      'Premium Allocation Approach (PAA): Optional simplified model for short-duration policies (e.g., 1-yr motor/property insurance).',
    ],
    presentationAndDisclosure: [
      'Separately present Insurance Service Result (Revenue - Claims/Expenses) and Insurance Finance Income/Expenses; exclude investment deposits from revenue.',
    ],
    statementImpact:
      'Prevents upfront profit booking on multi-year life insurance contracts via Contractual Service Margin (CSM).',
    workedExample: {
      title: 'Profitable vs. Onerous Cohort under IFRS 17',
      scenario:
        'Cohort A has PV Premiums $1,000k, PV Claims & Expenses $780k, Risk Adjustment $40k. Cohort B has PV Premiums $500k, PV Claims $520k, Risk Adjustment $25k.',
      calculationOrJournal: [
        'Cohort A (Profitable): Net Inflow = $1,000k - $780k - $40k = +$180k -> Book $180k into CSM Liability (unearned profit earned over coverage period).',
        'Cohort B (Onerous): Net Outflow = $500k - $520k - $25k = -$45k -> Recognise $45k Loss IMMEDIATELY in P&L; CSM = $0.',
      ],
      financialImpact:
        'Asymmetric prudence: losses hit earnings Day 1 while profits are earned systematically over coverage life.',
    },
  },
  {
    code: 'IFRS 18',
    standardType: 'IFRS',
    title: 'Presentation and Disclosure in Financial Statements',
    topic: 'Presentation & Reporting',
    status: 'Active',
    effectiveNote: 'Issued April 2024; Mandatory for annual periods beginning on/after 1 Jan 2027 (supersedes IAS 1)',
    objectiveAndScope:
      'Overhauls the structure of the Statement of Profit or Loss, introduces mandatory defined subtotals, strengthens aggregation/disaggregation rules, and mandates transparent disclosures for Management-defined Performance Measures (MPMs / Non-GAAP metrics).',
    recognitionAndMeasurement: [
      'Mandatory 5-Category Statement of Profit or Loss: Classify all income & expenses into (1) Operating, (2) Investing (associates/JVs, cash/investments generating standalone returns), (3) Financing (debt/lease interest & time-value unwinding), (4) Income Taxes, and (5) Discontinued Operations.',
      'Two New Mandatory Subtotals: (A) Operating Profit or Loss and (B) Profit or Loss before Financing and Income Taxes.',
      'Management-Defined Performance Measures (MPMs, e.g., “Adjusted EBITDA”, “Core Operating Profit”): Must disclose in a single audited Note with a numerical reconciliation to the closest IFRS subtotal, why it provides useful insight, and tax/NCI effect of every reconciling adjustment.',
    ],
    presentationAndDisclosure: [
      'Requires analysis of Operating Expenses by Nature, by Function, or Mixed (if by function, must disclose Nature breakdown of D&A, employee benefits, impairment, and inventory write-downs in Notes).',
    ],
    statementImpact:
      'Directly standardises “Operating Profit” comparability globally—making EBITDA & EBIT comparisons across peers far cleaner.',
    workedExample: {
      title: 'IFRS 18 Categorisation & MPM Reconciliation Note',
      scenario:
        'Company reports Revenue $10M, Operating Costs $7.5M, Restructuring Charge -$0.4M, Associate Share of Profit +$0.3M, Bond Interest -$0.5M, and advertises “Adjusted Operating Profit = $2.9M”.',
      calculationOrJournal: [
        'IFRS 18 Operating Category: $10.0M - $7.5M - $0.4M = $2.1M MANDATORY Operating Profit (Restructuring stays inside Operating).',
        'IFRS 18 Investing Category: +$0.3M (Associate Profit) -> Subtotal “Profit before Financing & Tax” = $2.4M.',
        'IFRS 18 Financing Category: -$0.5M -> Pre-Tax Profit = $1.9M.',
        'MPM Note Reconciliation: IFRS Operating Profit ($2.1M) + Restructuring ($0.4M) + Associate ($0.3M adjustment? No—must reconcile strictly to $2.1M or $2.4M subtotal with tax & NCI effects).',
      ],
      financialImpact:
        'Stops companies from burying restructuring in “non-operating” or hiding Non-GAAP EBITDA reconciliations outside audit scope.',
    },
    corpSightLink: { nav: 'peers', label: 'Compare Peer Operating Margins' },
  },
  {
    code: 'IFRS 19',
    standardType: 'IFRS',
    title: 'Subsidiaries without Public Accountability: Disclosures',
    topic: 'Presentation & Reporting',
    status: 'Active',
    effectiveNote: 'Issued May 2024; Effective 1 Jan 2027 (early adoption permitted)',
    objectiveAndScope:
      'Allows eligible subsidiaries (that do not have public accountability and whose parent prepares publicly available IFRS consolidated statements) to apply full IFRS recognition & measurement with dramatically reduced note disclosures.',
    recognitionAndMeasurement: [
      'Zero changes to Recognition, Measurement, or Presentation requirements (still 100% compliant with IFRS 9, 15, 16, IAS 36, etc.).',
      'Substantially trims disclosure checklists across every IFRS standard so subsidiaries keep the same group ERP ledger without writing 100-page statutory footnotes.',
    ],
    presentationAndDisclosure: [
      'Subsidiary must explicitly state compliance with IFRS Standards AND IFRS 19 in its basis of preparation note.',
    ],
    statementImpact:
      'Reduces subsidiary statutory reporting cost while keeping group consolidation figures identical.',
    workedExample: {
      title: 'Eligibility Check for IFRS 19 Reduced Disclosures',
      scenario:
        'Subsidiary S is a wholly-owned unlisted manufacturing arm of Listed Parent P (which publishes IFRS consolidated statements). Subsidiary Bank B is also wholly owned by Parent P.',
      calculationOrJournal: [
        'Subsidiary S: Eligible for IFRS 19 (no public debt/equity and does NOT hold assets in fiduciary capacity).',
        'Subsidiary Bank B: INELIGIBLE (banks hold deposits in fiduciary capacity -> publicly accountable under IFRS 19.7).',
      ],
      financialImpact:
        'Manufacturing sub saves heavy footnote effort while regulated bank sub retains full IFRS 7/13 disclosures.',
    },
  },
  {
    code: 'IFRS S1 & S2',
    standardType: 'IFRS',
    title: 'ISSB Sustainability & Climate-related Disclosures',
    topic: 'Specialized & Sustainability',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 2024 (subject to jurisdictional adoption)',
    objectiveAndScope:
      'IFRS S1 establishes core requirements for disclosing material sustainability-related risks and opportunities; IFRS S2 focuses specifically on Climate-related disclosures (physical & transition risks, Scope 1/2/3 GHG emissions, climate resilience & transition plans).',
    recognitionAndMeasurement: [
      'Built on 4 TCFD Pillars: Governance, Strategy, Risk Management, and Metrics & Targets.',
      'Requires connectivity between sustainability disclosures and financial statements (e.g., how net-zero commitments impact PP&E useful lives or impairment assumptions under IAS 36).',
    ],
    presentationAndDisclosure: [
      'Report alongside financial statements covering the same reporting entity and reporting period.',
    ],
    statementImpact:
      'Links carbon pricing, stranded asset risk, and ESG transition CapEx directly to financial statement valuations.',
    workedExample: {
      title: 'Financial Statement Connectivity: Diesel Fleet Early Retirement',
      scenario:
        'Under IFRS S2, Transport Co. commits to retire diesel trucks by 2030 (4 years earlier than original 2034 useful life).',
      calculationOrJournal: [
        'Under IAS 16 & IAS 8, shortened useful life forces accelerated annual Depreciation starting immediately.',
        'Under IAS 36, carbon-tax assumptions must be incorporated into CGU Value-in-Use cash flows.',
      ],
      financialImpact:
        'Ensures ESG pledges are consistently reflected in Depreciation, Impairment, and Provisions rather than appearing solely in marketing brochures.',
    },
  },
];
