import { AccountingStandardDoc } from '../types/financial';

export const IAS_STANDARDS: AccountingStandardDoc[] = [
  {
    code: 'IAS 1',
    standardType: 'IAS',
    title: 'Presentation of Financial Statements',
    topic: 'Presentation & Reporting',
    status: 'Active',
    effectiveNote: 'Active (to be superseded by IFRS 18 for annual periods beginning on/after 1 Jan 2027)',
    objectiveAndScope:
      'Prescribes the basis for presentation of general purpose financial statements to ensure comparability both with the entity’s financial statements of previous periods and with those of other entities.',
    recognitionAndMeasurement: [
      'Requires fair presentation and explicit compliance statement with IFRS Standards; departures are permitted only in extremely rare circumstances.',
      'Requires going concern assessment at each reporting date (looking at least 12 months forward from the end of the reporting period).',
      'Mandates accrual basis of accounting (except for Statement of Cash Flows), consistency of presentation, materiality and aggregation, and prohibits offsetting unless expressly required/permitted.',
      'Classifies assets and liabilities between Current and Non-Current (except when liquidity-based presentation is more reliable).',
    ],
    presentationAndDisclosure: [
      'Complete set comprises: Statement of Financial Position, Statement of Profit or Loss & OCI, Statement of Changes in Equity, Statement of Cash Flows, Notes, and comparative information (plus 3rd Balance Sheet on retrospective restatement).',
      'Requires disclosure of key estimation uncertainties, critical accounting judgements, and capital management objectives.',
      'Requires split of OCI items between those that will never be reclassified to P&L (e.g., revaluation surplus) and those that may be reclassified subsequently (e.g., FX translation reserve).',
    ],
    statementImpact:
      'Governs top-level structure of Balance Sheet, Income Statement, OCI, and Statement of Changes in Equity.',
    workedExample: {
      title: 'Current vs. Non-Current Classification with Covenant Breach',
      scenario:
        'At 31 Dec 2025, an entity owes $5,000,000 on a 5-year bank loan but breached its minimum Interest Coverage covenant before year-end, making the loan payable on demand. On 15 Jan 2026 (before financial statements are authorised), the bank grants a waiver.',
      calculationOrJournal: [
        'Under IAS 1 (and 2022/2024 amendments), the right to defer settlement must exist AT THE END OF THE REPORTING PERIOD (31 Dec 2025).',
        'A post-year-end waiver received on 15 Jan 2026 is a non-adjusting event after the reporting period (IAS 10).',
        'Reclassification at 31 Dec 2025: Long-Term Debt ($5,000,000) -> Short-Term / Current Debt ($5,000,000).',
      ],
      financialImpact:
        'Current Liabilities increase by $5,000,000, lowering Current Ratio & Working Capital; post-year-end waiver is disclosed in Notes.',
    },
    corpSightLink: { nav: 'statements', label: 'Open Financial Statements' },
  },
  {
    code: 'IAS 2',
    standardType: 'IAS',
    title: 'Inventories',
    topic: 'Assets, Leases & Intangibles',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 2005 (superseding 1993 version)',
    objectiveAndScope:
      'Prescribes the accounting treatment for inventories held for sale in the ordinary course of business, in the process of production, or in the form of materials/supplies to be consumed in production.',
    recognitionAndMeasurement: [
      'Inventories must be measured at the LOWER of Cost and Net Realisable Value (NRV).',
      'Cost includes costs of purchase (price, import duties, transport, net of trade discounts), costs of conversion (direct labour + systematic allocation of fixed & variable production overheads based on normal capacity), and other costs to bring inventory to current location and condition.',
      'Excludes abnormal waste, storage costs (unless necessary in production), administrative overheads, and selling costs.',
      'Cost formulas allowed: Specific Identification (for non-interchangeable items), FIFO, or Weighted Average Cost. LIFO is strictly PROHIBITED.',
    ],
    presentationAndDisclosure: [
      'Disclose accounting policies, cost formulas, carrying amount by classification (raw materials, WIP, finished goods), inventory expensed (COGS), write-downs to NRV, and reversals of prior write-downs.',
    ],
    statementImpact:
      'Directly drives Balance Sheet Inventory carrying value and Income Statement COGS / Gross Margin.',
    workedExample: {
      title: 'Lower of Cost and NRV Write-Down & COGS Adjustment',
      scenario:
        'A manufacturer holds 1,000 units at historical cost of $120/unit ($120,000). Due to a competitor’s price cut, estimated selling price is $130/unit, but $18/unit packaging & freight commission is needed to complete and sell.',
      calculationOrJournal: [
        'NRV per unit = Estimated Selling Price ($130) - Costs to Complete & Sell ($18) = $112/unit.',
        'Compare Cost ($120) vs NRV ($112) -> Write-down required = ($120 - $112) × 1,000 units = $8,000.',
        'Journal Entry: Dr Cost of Goods Sold (Inventory Write-Down) $8,000 / Cr Inventories $8,000.',
      ],
      financialImpact:
        'Closing Inventory becomes $112,000; Gross Profit decreases by $8,000 in the current period.',
    },
    corpSightLink: { nav: 'ratios', label: 'Inspect Inventory Days' },
  },
  {
    code: 'IAS 7',
    standardType: 'IAS',
    title: 'Statement of Cash Flows',
    topic: 'Presentation & Reporting',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 1994 (with Supplier Finance Amendments 2024)',
    objectiveAndScope:
      'Requires entities to provide historical information about changes in cash and cash equivalents, classified into Operating, Investing, and Financing activities.',
    recognitionAndMeasurement: [
      'Cash equivalents are short-term, highly liquid investments (typically original maturity ≤ 3 months) readily convertible to known cash with insignificant value risk.',
      'Operating Activities: Direct method (gross cash receipts/payments — encouraged) or Indirect method (adjusting Net Profit for non-cash items like D&A, provisions, and working capital changes).',
      'Investing Activities: Acquisition/disposal of long-term assets (CapEx, intangibles, business acquisitions) and non-cash-equivalent investments.',
      'Financing Activities: Changes in size and composition of contributed equity and borrowings (debt issued/repaid, dividends, lease principal payments).',
    ],
    presentationAndDisclosure: [
      'Separate disclosure of cash flows from interest, dividends, and income taxes.',
      'Non-cash investing/financing transactions (e.g., asset acquired via lease or share issue) are excluded from the cash flow statement and disclosed in Notes.',
      'Reconciliation of liabilities arising from financing activities (net debt bridge) and Supplier Finance Arrangements (reverse factoring) disclosures.',
    ],
    statementImpact:
      'Defines Corp Sight’s Cash Flow Statement, Operating Cash Flow, CapEx, and Free Cash Flow = OCF - CapEx.',
    workedExample: {
      title: 'Indirect Operating Cash Flow & Free Cash Flow Reconciliation',
      scenario:
        'Net Profit is $450,000, Depreciation is $80,000, Accounts Receivable rose by $40,000, Inventory rose by $25,000, Accounts Payable rose by $15,000, and Capital Expenditure paid was $110,000.',
      calculationOrJournal: [
        'Operating Cash Flow = Net Profit ($450k) + D&A ($80k) - AR Increase ($40k) - Inventory Increase ($25k) + AP Increase ($15k) = $480,000.',
        'Free Cash Flow (FCF) = Operating Cash Flow ($480,000) - CapEx ($110,000) = $370,000.',
        'OCF-to-Net-Income Quality Ratio = $480,000 / $450,000 = 106.7%.',
      ],
      financialImpact:
        'Demonstrates strong cash conversion (>100%) despite working capital expansion of $50,000.',
    },
    corpSightLink: { nav: 'cashflow', label: 'Open Cash Flow & Liquidity' },
  },
  {
    code: 'IAS 8',
    standardType: 'IAS',
    title: 'Accounting Policies, Changes in Accounting Estimates and Errors',
    topic: 'Presentation & Reporting',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 2005 (Definition of Accounting Estimates amended 2023)',
    objectiveAndScope:
      'Prescribes criteria for selecting and changing accounting policies, together with the accounting treatment and disclosure of changes in accounting policies, changes in estimates, and corrections of prior period errors.',
    recognitionAndMeasurement: [
      'Change in Accounting Policy (only if required by IFRS or gives more reliable/relevant info): Apply RETROSPECTIVELY (restate comparatives & adjust opening Retained Earnings of earliest prior period presented), unless impracticable.',
      'Change in Accounting Estimate (e.g., useful life, warranty rate, ECL assumptions): Apply PROSPECTIVELY in current and future periods (do NOT restate prior periods).',
      'Material Prior Period Errors (omissions or misstatements from failure to use reliable info): Correct RETROSPECTIVELY by restating comparative periods and opening equity.',
    ],
    presentationAndDisclosure: [
      'Disclose nature of policy/estimate change or prior error, transitional provisions, amounts of adjustment per line item & EPS, and issued IFRS Standards not yet effective.',
    ],
    statementImpact:
      'Affects Retained Earnings restatement, comparative period comparability, and D&A / provision trajectories.',
    workedExample: {
      title: 'Change in Useful Life (Estimate) vs. Inventory Policy Switch',
      scenario:
        'Equipment cost $300,000 with $0 residual was depreciated over 10 years ($30,000/yr). At the start of Year 5 (carrying amount $180,000), engineers revise remaining useful life from 6 years down to 4 years.',
      calculationOrJournal: [
        'Step 1: Verify this is a Change in Accounting Estimate (new information about physical usage/obsolescence), NOT an error or policy change.',
        'Step 2: Do NOT restate Years 1–4. Allocate remaining Carrying Amount ($180,000) prospectively over revised remaining useful life (4 years).',
        'New Annual Depreciation (Years 5–8) = $180,000 / 4 = $45,000/year (Dr Depreciation Expense $45,000 / Cr Acc. Dep. $45,000).',
      ],
      financialImpact:
        'Annual Operating Expense increases by $15,000/year prospectively; prior financial statements remain untouched.',
    },
    corpSightLink: { nav: 'historical', label: 'Inspect Multi-Year Trends' },
  },
  {
    code: 'IAS 10',
    standardType: 'IAS',
    title: 'Events after the Reporting Period',
    topic: 'Presentation & Reporting',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 2005',
    objectiveAndScope:
      'Prescribes when an entity should adjust its financial statements for events occurring between the end of the reporting period and the date when the financial statements are authorised for issue.',
    recognitionAndMeasurement: [
      'Adjusting Events: Provide evidence of conditions that ALREADY EXISTED at the reporting date (e.g., customer bankruptcy proving year-end AR uncollectible, settlement of pre-existing court case, post-year-end inventory sale below cost confirming NRV, discovery of fraud/error). Financial statements MUST be adjusted.',
      'Non-Adjusting Events: Indicative of conditions that AROSE AFTER the reporting period (e.g., post-year-end fire, acquisition, fall in market value of listed shares, dividends declared after reporting date). Do NOT adjust amounts; disclose if material.',
      'Going Concern Exception: If management determines after year-end to liquidate or cease trading, prepare statements on a non-going-concern basis even if trigger occurred post-year-end.',
    ],
    presentationAndDisclosure: [
      'Disclose the date financial statements were authorised for issue and who gave authorisation.',
      'For material non-adjusting events, disclose nature of event and estimate of financial effect (or state estimation cannot be made).',
    ],
    statementImpact:
      'Prevents premature recognition of post-year-end dividends/events while ensuring balance sheet reflects true year-end conditions.',
    workedExample: {
      title: 'Customer Insolvency vs. Warehouse Fire Post Year-End',
      scenario:
        'Year-end is 31 Dec 2025; statements authorised 12 Mar 2026. (A) On 20 Jan 2026, a major customer owing $200,000 files for liquidation after months of overdue invoices. (B) On 2 Feb 2026, a flood destroys $450,000 of uninsured inventory.',
      calculationOrJournal: [
        '(A) Adjusting Event: Customer financial distress existed at 31 Dec 2025 -> Dr Credit Loss Expense $200,000 / Cr Loss Allowance (AR) $200,000 in FY 2025.',
        '(B) Non-Adjusting Event: Flood occurred in Feb 2026 -> Do NOT reduce 31 Dec 2025 Inventory. Disclose flood event and $450,000 estimated loss in FY 2025 Notes.',
      ],
      financialImpact:
        'FY 2025 Net Profit & AR fall by $200,000; FY 2025 Inventory remains intact with transparent risk note.',
    },
    corpSightLink: { nav: 'intelligence', label: 'Check Receivables Red Flags' },
  },
  {
    code: 'IAS 12',
    standardType: 'IAS',
    title: 'Income Taxes',
    topic: 'Revenue, Taxes & Grants',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 1998 (Pillar Two & Single Transaction Deferred Tax Amendments 2023)',
    objectiveAndScope:
      'Prescribes accounting for current and future tax consequences of transactions and events, including Deferred Tax Assets (DTAs) and Deferred Tax Liabilities (DTLs).',
    recognitionAndMeasurement: [
      'Current Tax: Payable/recoverable in respect of taxable profit/loss using tax rates enacted or substantively enacted at reporting date.',
      'Temporary Difference = Carrying Amount (IFRS) - Tax Base (Tax Authority).',
      'Taxable Temporary Difference (Asset CA > TB or Liability CA < TB) -> Recognise Deferred Tax Liability (DTL).',
      'Deductible Temporary Difference (Asset CA < TB or Liability CA > TB) & unused tax losses -> Recognise Deferred Tax Asset (DTA) ONLY to the extent probable future taxable profit will be available.',
      'Measure using enacted tax rates expected to apply when asset/liability settles; NEVER discount deferred tax balances.',
    ],
    presentationAndDisclosure: [
      'Separate disclosure of current tax vs deferred tax expense, numerical reconciliation of statutory tax rate to effective tax rate (ETR), and unrecognised DTAs/tax losses.',
      'DTA & DTL are always classified as NON-CURRENT on the Statement of Financial Position.',
    ],
    statementImpact:
      'Drives Income Statement Effective Tax Rate and Non-Current DTA/DTL balances.',
    workedExample: {
      title: 'Accelerated Tax Depreciation Creating a Deferred Tax Liability',
      scenario:
        'Machine cost $100,000. Accounting depreciation is $20,000/yr (5 yrs); Tax capital allowance in Year 1 is $50,000. Corporate tax rate is 25%.',
      calculationOrJournal: [
        'End of Year 1 Carrying Amount = $100,000 - $20,000 = $80,000.',
        'End of Year 1 Tax Base = $100,000 - $50,000 = $50,000.',
        'Taxable Temporary Difference = $80,000 - $50,000 = $30,000.',
        'DTL Required = $30,000 × 25% = $7,500.',
        'Journal: Dr Deferred Tax Expense $7,500 / Cr Deferred Tax Liability $7,500.',
      ],
      financialImpact:
        'Total Tax Expense reflects accounting profit timing while Balance Sheet shows $7,500 Non-Current DTL.',
    },
    corpSightLink: { nav: 'statements', label: 'Review Tax Expense in P&L' },
  },
  {
    code: 'IAS 16',
    standardType: 'IAS',
    title: 'Property, Plant and Equipment',
    topic: 'Assets, Leases & Intangibles',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 2005 (Proceeds before Intended Use Amendment 2022)',
    objectiveAndScope:
      'Prescribes recognition, carrying amounts, depreciation charges, and impairment losses for tangible items held for use in production, rental, or administration for more than one period.',
    recognitionAndMeasurement: [
      'Recognise when probable future economic benefits will flow to entity and cost can be measured reliably.',
      'Initial Cost: Purchase price (net of discounts) + directly attributable costs (site prep, delivery, installation, testing) + initial estimate of dismantling/restoration obligation (IAS 37).',
      'Subsequent Measurement Choice (per class of PP&E): (1) Cost Model = Cost - Acc. Dep. - Acc. Impairment; OR (2) Revaluation Model = Fair Value at revaluation date - subsequent Dep./Impairment.',
      'Revaluation increases go to OCI (Revaluation Surplus in Equity) unless reversing prior P&L revaluation decrease; revaluation decreases hit P&L unless offsetting existing surplus in OCI.',
      'Significant parts with different useful lives must be depreciated separately (component accounting).',
    ],
    presentationAndDisclosure: [
      'Reconciliation of opening to closing gross carrying amount & accumulated depreciation by class, depreciation methods, useful lives, contractual commitments, and pledged assets.',
    ],
    statementImpact:
      'Determines Net PP&E on Balance Sheet, Depreciation in P&L, and CapEx in Investing Cash Flows.',
    workedExample: {
      title: 'Component Capitalisation & Revaluation Surplus Entry',
      scenario:
        'A building purchased on 1 Jan 2023 for $1,000,000 (40-yr life, no residual) has Carrying Amount $950,000 on 31 Dec 2024 ($50,000 accumulated depreciation). An independent valuer appraises Fair Value at $1,140,000 under the Revaluation Model.',
      calculationOrJournal: [
        'Revaluation Gain = Fair Value ($1,140,000) - Carrying Amount ($950,000) = $190,000.',
        'Step 1 Eliminate Acc. Dep.: Dr Accumulated Depreciation $50,000 / Cr Building Cost $50,000.',
        'Step 2 Uplift to Fair Value: Dr Building $190,000 / Cr Revaluation Surplus (OCI -> Equity) $190,000.',
        'Remaining annual depreciation (38 yrs left) = $1,140,000 / 38 = $30,000/yr.',
      ],
      financialImpact:
        'PP&E rises to $1,140,000 and Equity increases by $190,000 (lowering Debt-to-Equity ratio), while future depreciation rises from $25k to $30k/yr.',
    },
    corpSightLink: { nav: 'statements', label: 'Inspect Net PP&E & CapEx' },
  },
  {
    code: 'IAS 19',
    standardType: 'IAS',
    title: 'Employee Benefits',
    topic: 'Liabilities, Provisions & Benefits',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 2013',
    objectiveAndScope:
      'Covers all forms of consideration given by an entity in exchange for service rendered by employees: short-term benefits, post-employment benefits (Defined Contribution & Defined Benefit), other long-term benefits, and termination benefits.',
    recognitionAndMeasurement: [
      'Short-Term Benefits (wages, paid leave, bonuses): Expense undiscounted as services are rendered.',
      'Defined Contribution Plans (e.g., statutory provident fund): Fixed contributions expensed when due; no actuarial risk on employer.',
      'Defined Benefit Plans (pensions/gratuity): Measure Present Value of Defined Benefit Obligation (DBO) using Projected Unit Credit Method discounted at high-quality corporate bond yields, minus Fair Value of Plan Assets = Net Defined Benefit Liability/Asset.',
      'Service Cost (current, past, settlement) & Net Interest hit P&L; Remeasurements (actuarial gains/losses, asset return vs discount rate) go strictly to OCI (never recycled to P&L).',
    ],
    presentationAndDisclosure: [
      'Reconciliation of opening and closing DBO & plan assets, key actuarial assumptions (discount rate, salary growth), sensitivity analysis, and multi-year maturity profile.',
    ],
    statementImpact:
      'Impacts Operating Expenses (staff/pension cost), Non-Current Liabilities (Net Pension Deficit), and OCI.',
    workedExample: {
      title: 'Defined Benefit Gratuity Net Liability & P&L vs. OCI Split',
      scenario:
        'Opening DBO = $800k, Opening Plan Assets = $650k (Net Liability = $150k), Discount Rate = 6%. Current Service Cost = $70k, Employer Contribution = $50k, Benefits Paid = $30k. Year-end Actuary DBO = $910k, Fair Value Plan Assets = $725k.',
      calculationOrJournal: [
        'Net Interest Cost in P&L = 6% × ($800k - $650k) = $9,000. Total P&L Pension Expense = $70k + $9k = $79,000.',
        'Expected Closing DBO = $800k + $70k + (6%×$800k = $48k) - $30k = $888k -> Actuarial Loss in OCI = $910k - $888k = $22k.',
        'Expected Plan Assets = $650k + (6%×$650k = $39k) + $50k - $30k = $709k -> Return Gain in OCI = $725k - $709k = $16k.',
        'Net OCI Remeasurement Loss = $22k - $16k = $6,000. Closing Net Liability = $910k - $725k = $185,000.',
      ],
      financialImpact:
        'P&L expense is $79,000, OCI records $6,000 loss, and Balance Sheet Non-Current Liabilities hold $185,000.',
    },
  },
  {
    code: 'IAS 20',
    standardType: 'IAS',
    title: 'Accounting for Government Grants and Disclosure of Government Assistance',
    topic: 'Revenue, Taxes & Grants',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 1984',
    objectiveAndScope:
      'Applies to accounting and disclosure of government grants (cash/non-monetary transfers with conditions) and disclosure of other forms of government assistance.',
    recognitionAndMeasurement: [
      'Do NOT recognise until reasonable assurance exists that (a) entity will comply with conditions and (b) grant will be received.',
      'Recognise in P&L on a systematic basis over the periods in which the entity recognises the related costs the grant compensates.',
      'Grants related to Assets: Either (1) set up as Deferred Income (amortised over asset useful life), OR (2) deduct grant directly from carrying amount of the asset.',
      'Grants related to Income: Present separately as Other Income OR deduct from the related expense.',
    ],
    presentationAndDisclosure: [
      'Disclose accounting policy/presentation method, nature and extent of grants recognised, unfulfilled conditions, and significant government assistance without direct monetary value (e.g., guarantees).',
    ],
    statementImpact:
      'Lowers Depreciation or boosts Other Income while creating Deferred Grant Liability when asset-linked.',
    workedExample: {
      title: 'Asset-Related Solar Machinery Grant (Deferred Income vs. Net Asset)',
      scenario:
        'Entity buys green machinery for $500,000 (5-yr life, straight-line) and receives a $100,000 government capital grant.',
      calculationOrJournal: [
        'Option A (Deferred Income): Dr Cash $100,000 / Cr Deferred Grant $100,000. Depreciate asset $100k/yr; release Grant Income $20k/yr -> Net P&L hit = $80,000/yr.',
        'Option B (Deduct from Asset): Asset carrying cost = $500k - $100k = $400,000. Depreciation = $400k / 5 = $80,000/yr.',
      ],
      financialImpact:
        'Both options produce identical $80,000/yr net P&L impact, though Option A preserves higher gross PP&E and Deferred Liability.',
    },
  },
  {
    code: 'IAS 21',
    standardType: 'IAS',
    title: 'The Effects of Changes in Foreign Exchange Rates',
    topic: 'Group, Consolidation & Equity',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 2005 (Lack of Exchangeability Amendments 2025)',
    objectiveAndScope:
      'Prescribes how to include foreign currency transactions and foreign operations in financial statements and translate financial statements into a presentation currency.',
    recognitionAndMeasurement: [
      'Determine each entity’s Functional Currency (currency of primary economic environment in which it operates).',
      'Foreign Currency Transactions: Translate initially at spot rate. At each reporting date: Monetary items (cash, AR, AP, debt) -> retranslate at CLOSING rate (FX gain/loss to P&L); Non-monetary items at historical cost -> stay at transaction-date rate; Non-monetary at fair value -> rate at valuation date.',
      'Translating Foreign Subsidiary into Presentation Currency: Assets & Liabilities at CLOSING rate; Income & Expenses at transaction-date (or average) rate; Resulting FX differences go to OCI (Cumulative Translation Reserve, recycled to P&L upon disposal).',
    ],
    presentationAndDisclosure: [
      'Disclose net FX differences in P&L, FX reserve reconciliation in OCI/Equity, functional vs presentation currency, and rationale if functional currency changed.',
    ],
    statementImpact:
      'Explains FX gains/losses in P&L, Translation Reserve in OCI, and multi-currency consolidation.',
    workedExample: {
      title: 'Year-End Monetary Receivable Retranslation',
      scenario:
        'A USD functional company sells goods on 1 Nov for EUR 100,000 when spot rate is 1 EUR = $1.08. On 31 Dec, EUR 100,000 remains unpaid and closing rate is 1 EUR = $1.12.',
      calculationOrJournal: [
        '1 Nov Initial Sale: Dr Accounts Receivable $108,000 / Cr Revenue $108,000.',
        '31 Dec Retranslation: AR closing value = 100,000 × $1.12 = $112,000 (Up $4,000).',
        '31 Dec Adjustment: Dr Accounts Receivable $4,000 / Cr Foreign Exchange Gain (P&L) $4,000.',
      ],
      financialImpact:
        'Receivable closes at $112,000 and P&L records a $4,000 FX gain.',
    },
    corpSightLink: { nav: 'stockmarket', label: 'Switch Display Currency' },
  },
  {
    code: 'IAS 23',
    standardType: 'IAS',
    title: 'Borrowing Costs',
    topic: 'Assets, Leases & Intangibles',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 2009',
    objectiveAndScope:
      'Requires borrowing costs directly attributable to the acquisition, construction, or production of a Qualifying Asset (asset taking a substantial period of time to get ready for intended use or sale) to be capitalised as part of the asset’s cost.',
    recognitionAndMeasurement: [
      'Specific Borrowings: Capitalise actual borrowing costs incurred less any temporary investment income earned on surplus borrowed funds.',
      'General Borrowings: Apply weighted average capitalisation rate of outstanding general debt to cumulative expenditures on the qualifying asset.',
      'Commence capitalisation when (1) expenditures are incurred, (2) borrowing costs are incurred, and (3) activities necessary to prepare asset are in progress.',
      'Suspend during extended periods of active-development interruption; Cease when substantially all preparation activities are complete.',
    ],
    presentationAndDisclosure: [
      'Disclose total borrowing costs capitalised during the period and the capitalisation rate used.',
    ],
    statementImpact:
      'Shifts interest from P&L Interest Expense into Balance Sheet PP&E/Inventory and CapEx, raising EBIT/Net Income & Interest Coverage optics.',
    workedExample: {
      title: 'Specific Construction Loan Less Temporary Investment Income',
      scenario:
        'Company borrows $2,000,000 at 8% on 1 Jan strictly to build a factory (completed 31 Dec). Unused loan proceeds earn $18,000 interest before deployment; construction was halted for 2 months (May–June) due to an avoidable management dispute.',
      calculationOrJournal: [
        'Eligible Active Months = 12 - 2 (avoidable suspension) = 10 months.',
        'Gross Interest for 10 active months = $2,000,000 × 8% × (10/12) = $133,333 (remaining 2 months = $26,667 expensed to P&L).',
        'Capitalised Borrowing Cost = $133,333 - $18,000 temporary income = $115,333 added to Factory Cost.',
      ],
      financialImpact:
        'Factory Asset carries $115,333 capitalised interest; P&L reflects only $26,667 interest expense (plus temporary income offset).',
    },
    corpSightLink: { nav: 'ratios', label: 'Inspect Interest Coverage' },
  },
  {
    code: 'IAS 24',
    standardType: 'IAS',
    title: 'Related Party Disclosures',
    topic: 'Group, Consolidation & Equity',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 2011',
    objectiveAndScope:
      'Ensures financial statements contain disclosures necessary to draw attention to the possibility that financial position and profit or loss may have been affected by the existence of related parties and transactions/balances with them.',
    recognitionAndMeasurement: [
      'Does not change recognition/measurement rules; governs DISCLOSURE.',
      'Related parties include: Parent, subsidiaries, associates, joint ventures, entities under common control, Key Management Personnel (KMP) and close family members, and post-employment benefit plans.',
      'Transactions must be disclosed even if priced at nil or arm’s-length; “arm’s-length” claim may only be disclosed if substantiated.',
    ],
    presentationAndDisclosure: [
      'Disclose parent/ultimate controlling party relationship even if NO transactions occurred.',
      'Disclose Key Management Personnel compensation split across 5 categories (short-term, post-employment, other long-term, termination, share-based payment).',
      'For all related party transactions: nature of relationship, transaction amounts, outstanding balances, provisions for doubtful debts, and expense recognised.',
    ],
    statementImpact:
      'Critical governance & audit focus area when evaluating transfer pricing, shareholder loans, or non-arm’s-length margins.',
    workedExample: {
      title: 'Identifying Undisclosed Director-Owned Supplier & KMP Disclosure',
      scenario:
        'The CFO’s spouse owns 60% of Logistics Co., which billed Corp Sight $420,000 in FY 2025 with $95,000 unpaid at year-end. KMP salaries totaled $600k + $90k share options.',
      calculationOrJournal: [
        'Close family member (spouse) controls Logistics Co. -> Logistics Co. IS a Related Party under IAS 24.9(b)(vi).',
        'Mandatory Note Disclosure: Relationship (entity controlled by close family member of KMP), FY 2025 purchases ($420,000), Year-End AP balance ($95,000), terms/guarantees.',
        'KMP Note: Short-term employee benefits ($600,000) + Share-based payments ($90,000) = $690,000.',
      ],
      financialImpact:
        'Prevents opaque off-market profit shifting from remaining hidden to investors and auditors.',
    },
    corpSightLink: { nav: 'intelligence', label: 'Review Red Flag Risks' },
  },
  {
    code: 'IAS 26',
    standardType: 'IAS',
    title: 'Accounting and Reporting by Retirement Benefit Plans',
    topic: 'Liabilities, Provisions & Benefits',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 1988',
    objectiveAndScope:
      'Applies to the financial statements of retirement benefit plans themselves (not the employer—which uses IAS 19), covering both defined contribution plans and defined benefit plans.',
    recognitionAndMeasurement: [
      'Plan investments must be carried at Fair Value (using market price for marketable securities; estimated fair value where market quotes unavailable).',
      'Defined Benefit Plans must report actuarial present value of promised retirement benefits based on current or projected salary levels (disclosing basis used).',
    ],
    presentationAndDisclosure: [
      'Defined Contribution Plan report: Statement of Net Assets Available for Benefits + description of funding policy.',
      'Defined Benefit Plan report: Statement showing net assets, actuarial PV of promised benefits (vested vs non-vested), and resulting excess or deficit + actuarial assumptions.',
    ],
    statementImpact:
      'Governs pension trust fund standalone financial reporting.',
    workedExample: {
      title: 'Valuation of Pension Plan Equities vs. Unquoted Bonds',
      scenario:
        'A retirement fund holds listed equities with cost $10M and year-end market value $12.4M, plus promised vested benefits valued actuarially at $11.8M.',
      calculationOrJournal: [
        'Under IAS 26, Plan Assets MUST be stated at Fair Value ($12.4M), NOT historical cost ($10M).',
        'Net Assets Available for Benefits = $12.4M vs Actuarial PV of Promised Benefits = $11.8M -> Plan Surplus = $0.6M.',
      ],
      financialImpact:
        'Gives pension beneficiaries transparent funding status ($600k surplus) rather than understated historical cost.',
    },
  },
  {
    code: 'IAS 27',
    standardType: 'IAS',
    title: 'Separate Financial Statements',
    topic: 'Group, Consolidation & Equity',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 2013 (Equity Method option added 2016)',
    objectiveAndScope:
      'Prescribes accounting and disclosure requirements for investments in subsidiaries, joint ventures, and associates when an entity elects (or is required by local law) to present Separate Financial Statements.',
    recognitionAndMeasurement: [
      'Each category of investment (subsidiaries, JVs, associates) may be accounted for using one of three methods consistently by category: (1) At Cost, (2) In accordance with IFRS 9 (Fair Value), OR (3) Using the Equity Method (IAS 28).',
      'Dividends from a subsidiary/JV/associate are recognised in P&L (unless using Equity Method, where dividends reduce carrying amount).',
    ],
    presentationAndDisclosure: [
      'Disclose why separate statements are prepared, list of significant subsidiaries/JVs/associates (name, principal place, ownership %), and valuation method applied.',
    ],
    statementImpact:
      'Applies to standalone parent-company statements (e.g., statutory tax/dividend filings) alongside IFRS 10 consolidated statements.',
    workedExample: {
      title: 'Parent Dividend Recognition: Cost Model vs. Equity Method',
      scenario:
        'Parent buys 100% of Sub for $1,000,000. Sub earns $250,000 profit and pays $80,000 dividend to Parent.',
      calculationOrJournal: [
        'Under Cost Model (IAS 27.10a): Investment stays at $1,000,000; Parent recognises $80,000 Dividend Income in P&L.',
        'Under Equity Method (IAS 27.10c): Investment becomes $1,000k + $250k - $80k = $1,170,000; Parent recognises $250,000 Share of Profit (dividend offsets Investment).',
      ],
      financialImpact:
        'Standalone parent profit and asset base differ sharply based on the elected IAS 27 policy.',
    },
  },
  {
    code: 'IAS 28',
    standardType: 'IAS',
    title: 'Investments in Associates and Joint Ventures',
    topic: 'Group, Consolidation & Equity',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 2013',
    objectiveAndScope:
      'Prescribes accounting for investments in Associates (significant influence, typically 20%–50% voting power or board representation) and Joint Ventures (IFRS 11) using the Equity Method.',
    recognitionAndMeasurement: [
      'Initial Recognition at Cost (including goodwill embedded inside the investment carrying amount; NOT recognised separately).',
      'Subsequent Measurement: Carrying Amount + Investor’s % share of Investee’s Profit/Loss (P&L) + Investor’s % share of Investee’s OCI - Dividends received - Impairment (IAS 36).',
      'Eliminate Investor’s % share of unrealised gains/losses on downstream and upstream intercompany transactions.',
      'Losses beyond investment carrying amount are stopped (unless legal/constructive obligation exists).',
    ],
    presentationAndDisclosure: [
      'Single-line Asset (“Investment in Associates & JVs”) on Balance Sheet and single-line “Share of Profit of Associates” in P&L.',
    ],
    statementImpact:
      'Adds Associate income to Pre-Tax Profit without consolidating the associate’s revenue, assets, or debt.',
    workedExample: {
      title: 'Equity Method with Upstream Unrealised Inventory Profit',
      scenario:
        'Investor owns 30% of Associate (cost $500,000). Associate reports Net Profit $200,000 and pays $50,000 dividend. Associate sold goods to Investor for $60,000 (cost $40,000; profit $20,000), and 100% remain in Investor’s closing inventory.',
      calculationOrJournal: [
        'Share of Profit before adjustment = 30% × $200,000 = $60,000.',
        'Eliminate Investor’s share of unrealised profit (PURP) = 30% × $20,000 = $6,000.',
        'Net Share of Associate Profit in P&L = $60,000 - $6,000 = $54,000.',
        'Closing Investment Carrying Value = $500,000 + $54,000 - (30% × $50,000 = $15,000 dividend) = $539,000.',
      ],
      financialImpact:
        'Investment rises to $539,000; P&L recognises $54,000 share of profit without inflating revenue.',
    },
  },
  {
    code: 'IAS 29',
    standardType: 'IAS',
    title: 'Financial Reporting in Hyperinflationary Economies',
    topic: 'Specialized & Sustainability',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 1990',
    objectiveAndScope:
      'Requires entities whose functional currency is that of a hyperinflationary economy (indicators include cumulative 3-year inflation approaching/exceeding 100%) to restate financial statements in terms of the measuring unit current at the reporting date.',
    recognitionAndMeasurement: [
      'Monetary items (cash, receivables, payables) are ALREADY expressed in current purchasing power -> Do NOT restate.',
      'Non-monetary items at historical cost (PP&E, Inventory, Share Capital, Reserves) -> Restate using General Price Index ratio (Index at reporting date / Index at acquisition date).',
      'Income Statement items -> Restate from transaction date (or average) to year-end purchasing power.',
      'Gain or Loss on Net Monetary Position (holding net cash loses purchasing power; holding net debt gains) -> Recognised in P&L.',
    ],
    presentationAndDisclosure: [
      'Disclose fact of restatement, price index used and movement, and whether statements use historical cost or current cost basis.',
    ],
    statementImpact:
      'Restates Balance Sheet, P&L, and comparatives to preserve real purchasing-power comparability.',
    workedExample: {
      title: 'Index Restatement of Historical PP&E & Net Monetary Loss',
      scenario:
        'Entity bought land on 1 Jan for 1,000 (Price Index = 100) and held 400 constant cash all year. On 31 Dec, Price Index = 160.',
      calculationOrJournal: [
        'Land Restated Value = 1,000 × (160 / 100) = 1,600 -> Uplift of +600.',
        'Cash stays at 400, but purchasing power eroded: Loss on Net Monetary Position = 400 × ((160 - 100)/100) = 240 loss in P&L.',
      ],
      financialImpact:
        'Land reflects real current value (1,600) and P&L reveals 240 real purchasing power erosion from holding idle cash.',
    },
  },
  {
    code: 'IAS 32',
    standardType: 'IAS',
    title: 'Financial Instruments: Presentation',
    topic: 'Financial Instruments',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 2005',
    objectiveAndScope:
      'Establishes principles for presenting financial instruments as Financial Liabilities or Equity and for offsetting financial assets and financial liabilities.',
    recognitionAndMeasurement: [
      'Substance over Legal Form: An instrument is a FINANCIAL LIABILITY if the issuer has a contractual obligation to deliver cash or another financial asset, OR to exchange instruments on potentially unfavourable terms (e.g., redeemable preference shares with mandatory redemption or fixed dividend).',
      'Compound Financial Instruments (e.g., Convertible Bonds) MUST be split at inception: Liability Component = PV of cash flows discounted at non-convertible market rate; Equity Component (Conversion Option) = Residual (Issue Proceeds - Liability PV).',
      'Treasury Shares (repurchased own shares) are deducted from Equity—NEVER recognised as an asset or P&L gain/loss.',
      'Offsetting Financial Asset & Liability permitted ONLY when entity has a legally enforceable right to set off AND intends to settle net or simultaneously.',
    ],
    presentationAndDisclosure: [
      'Interest/dividends on instruments classified as Liabilities hit P&L Finance Costs; dividends on Equity instruments hit Retained Earnings.',
    ],
    statementImpact:
      'Directly shapes Debt-to-Equity, Interest Coverage, EPS dilution, and Total Equity.',
    workedExample: {
      title: 'Split Accounting of a Convertible Bond',
      scenario:
        'Company issues $1,000,000 of 3-year 4% convertible bonds at par ($40,000 annual coupon). Non-convertible debt of similar credit risk yields 7% (3-yr PV annuity factor @7% = 2.6243; 3-yr PV lump sum factor @7% = 0.8163).',
      calculationOrJournal: [
        'PV of Principal ($1,000,000 × 0.8163) = $816,300.',
        'PV of Coupons ($40,000 × 2.6243) = $104,972.',
        'Total Liability Component = $816,300 + $104,972 = $921,272.',
        'Equity Component (Residual) = $1,000,000 - $921,272 = $78,728.',
        'Journal at Issue: Dr Cash $1,000,000 / Cr Convertible Debt Liability $921,272 / Cr Equity Conversion Reserve $78,728.',
      ],
      financialImpact:
        'Year 1 Finance Cost in P&L = 7% × $921,272 = $64,489 (effective interest), reflecting true economic borrowing cost rather than 4% coupon.',
    },
    corpSightLink: { nav: 'ratios', label: 'Inspect Leverage & D/E' },
  },
  {
    code: 'IAS 33',
    standardType: 'IAS',
    title: 'Earnings per Share',
    topic: 'Presentation & Reporting',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 2005 (Mandatory for listed / listing entities)',
    objectiveAndScope:
      'Prescribes principles for determining and presenting Basic EPS and Diluted EPS to improve performance comparisons across entities and reporting periods.',
    recognitionAndMeasurement: [
      'Basic EPS = (Profit attributable to ordinary shareholders - non-cumulative/cumulative preference dividends) / Weighted Average Number of Ordinary Shares (WANOS).',
      'Bonus issues / stock splits require retrospective adjustment of WANOS across all periods presented.',
      'Diluted EPS adjusts numerator and denominator for ALL dilutive potential ordinary shares (stock options via Treasury Stock Method, convertible bonds via If-Converted Method); Anti-dilutive instruments (which increase EPS or reduce loss per share) are EXCLUDED.',
    ],
    presentationAndDisclosure: [
      'Present Basic & Diluted EPS with equal prominence on the face of Statement of Profit or Loss (for Continuing Operations and Total Profit).',
    ],
    statementImpact:
      'Drives P/E Ratio, Earnings Yield, and valuation per share in Corp Sight Stock Market Overview.',
    workedExample: {
      title: 'Basic & Diluted EPS with Employee Share Options',
      scenario:
        'Net Profit = $500,000; Weighted average ordinary shares = 200,000. 40,000 employee options exist exercisable at $15 when average market share price is $25.',
      calculationOrJournal: [
        'Basic EPS = $500,000 / 200,000 = $2.50.',
        'Treasury Stock Method: Assumed proceeds = 40,000 × $15 = $600,000 -> Assumed buyback @ $25 = 24,000 shares.',
        'Incremental Dilutive ("Free") Shares = 40,000 - 24,000 = 16,000 shares.',
        'Diluted EPS = $500,000 / (200,000 + 16,000) = $500,000 / 216,000 = $2.31.',
      ],
      financialImpact:
        'Diluted EPS ($2.31) reveals 7.6% potential earnings dilution from in-the-money options.',
    },
    corpSightLink: { nav: 'stockmarket', label: 'Open Stock Valuation & P/E' },
  },
  {
    code: 'IAS 34',
    standardType: 'IAS',
    title: 'Interim Financial Reporting',
    topic: 'Presentation & Reporting',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 1999',
    objectiveAndScope:
      'Prescribes the minimum content of an interim financial report (quarterly or half-yearly) and the recognition and measurement principles for complete or condensed interim statements.',
    recognitionAndMeasurement: [
      'Same accounting policies as annual statements must be applied.',
      'Discrete Period Principle: Year-to-date measurement basis applies, and costs incurred unevenly during the year (e.g., seasonal marketing) are NOT deferred/anticipated unless appropriate at year-end too.',
      'Exception: Income tax expense in each interim period is accrued using the best estimate of the weighted-average annual effective income tax rate.',
    ],
    presentationAndDisclosure: [
      'Condensed Balance Sheet (vs prior year-end), Condensed P&L & OCI (current quarter + YTD vs prior-year equivalents), Condensed Changes in Equity (YTD), Condensed Cash Flows (YTD), and selected explanatory notes.',
    ],
    statementImpact:
      'Governs Q1–Q4 quarterly reporting comparisons and seasonal margin disclosures.',
    workedExample: {
      title: 'Interim Annualised Tax Rate vs. Major Annual Maintenance Cost',
      scenario:
        'Q1 Pre-Tax Profit is $200,000. Expected full-year ETR is 24% (lower bracket + credits). In Q2, the plant plans a $80,000 scheduled overhaul.',
      calculationOrJournal: [
        'Q1 Tax Expense = $200,000 × 24% estimated annual ETR = $48,000.',
        'Q2 Overhaul ($80,000): Cannot be accrued/anticipated into Q1 because no obligation exists at Q1 end; record in Q2 when work occurs.',
      ],
      financialImpact:
        'Smooths interim effective tax distortion while prohibiting artificial earnings smoothing for discretionary Q2 expenses.',
    },
    corpSightLink: { nav: 'historical', label: 'Compare Quarterly Periods' },
  },
  {
    code: 'IAS 36',
    standardType: 'IAS',
    title: 'Impairment of Assets',
    topic: 'Assets, Leases & Intangibles',
    status: 'Active',
    effectiveNote: 'Effective 31 Mar 2004',
    objectiveAndScope:
      'Ensures that assets (PP&E, Intangibles, Goodwill, ROU Assets, Associates) are carried at no more than their Recoverable Amount.',
    recognitionAndMeasurement: [
      'Annual Mandatory Impairment Test (regardless of indicators): Goodwill, Indefinite-life Intangibles, and Intangibles not yet available for use. Other assets tested whenever impairment indicators exist.',
      'Recoverable Amount = HIGHER of (a) Fair Value Less Costs of Disposal (FVLCD) and (b) Value in Use (VIU = PV of future pre-tax cash flows).',
      'If Carrying Amount > Recoverable Amount -> Recognise Impairment Loss immediately in P&L (unless asset revalued under IAS 16/38).',
      'Allocation to Cash-Generating Unit (CGU): First reduce Goodwill allocated to CGU; then allocate remainder pro-rata to other assets (never below individual recoverable amount/zero).',
      'Impairment reversals permitted for assets when estimates improve, EXCEPT Goodwill impairment can NEVER be reversed.',
    ],
    presentationAndDisclosure: [
      'Disclose impairment losses/reversals by class/segment, VIU discount rates & terminal growth assumptions, and sensitivity analysis for CGUs with significant goodwill.',
    ],
    statementImpact:
      'Reduces Goodwill/PP&E/Intangibles on Balance Sheet and hits Operating Profit via impairment charge.',
    workedExample: {
      title: 'Cash-Generating Unit (CGU) Impairment Allocation',
      scenario:
        'A CGU carries Goodwill $150k, Brand $100k, and Plant $350k (Total = $600k). Value in Use is $460k and FVLCD is $420k.',
      calculationOrJournal: [
        'Recoverable Amount = Higher of $460k (VIU) and $420k (FVLCD) = $460,000.',
        'Total Impairment Loss = Carrying ($600,000) - Recoverable ($460,000) = $140,000.',
        'Allocation Rule: Write off Goodwill first -> Goodwill ($150k) drops by $140k to $10,000. Brand ($100k) and Plant ($350k) are untouched.',
        'Journal: Dr Impairment Loss (P&L) $140,000 / Cr Goodwill $140,000.',
      ],
      financialImpact:
        'Goodwill drops from $150k to $10k (permanently—cannot reverse later) and FY P&L absorbs a $140,000 non-cash loss.',
    },
    corpSightLink: { nav: 'statements', label: 'Review Intangibles & PP&E' },
  },
  {
    code: 'IAS 37',
    standardType: 'IAS',
    title: 'Provisions, Contingent Liabilities and Contingent Assets',
    topic: 'Liabilities, Provisions & Benefits',
    status: 'Active',
    effectiveNote: 'Effective 1 Jul 1999',
    objectiveAndScope:
      'Prescribes recognition criteria and measurement bases for provisions (liabilities of uncertain timing or amount), contingent liabilities, and contingent assets.',
    recognitionAndMeasurement: [
      'Recognise Provision ONLY when ALL 3 criteria hold: (1) Present obligation (legal or constructive) from a past event, (2) PROBABLE (>50%) outflow of economic benefits, and (3) Reliable estimate can be made.',
      'Measurement: Best estimate of expenditure required to settle (expected value for large populations like warranties; single most likely outcome for individual lawsuits), discounted if time value is material.',
      'Contingent Liability (possible obligation or <50% probability): Do NOT recognise; Disclose in Notes (unless remote).',
      'Contingent Asset (probable inflow): Disclose in Notes; recognise ONLY when virtually certain (>95%).',
      'Restructuring Provisions allowed ONLY when detailed formal plan exists AND valid expectation created (announced/started). Future operating losses CANNOT be provided.',
    ],
    presentationAndDisclosure: [
      'Reconciliation of opening to closing provision balances (additions, utilised, unused reversed, discount unwinding) and uncertainties.',
    ],
    statementImpact:
      'Prevents “big-bath” cookie-jar reserves while capturing warranties, legal claims, and decommissioning obligations.',
    workedExample: {
      title: 'Warranty Provision Expected Value & Lawsuit Contrast',
      scenario:
        'Company sells 10,000 units with 1-yr warranty: 85% have no defects, 12% need minor repair ($40), 3% need major repair ($200). Separately, a competitor sues for $500k; lawyers rate losing probability at 35%.',
      calculationOrJournal: [
        'Warranty Provision (large population -> Expected Value) = 10,000 × [(85%×$0) + (12%×$40) + (3%×$200)] = 10,000 × ($0 + $4.80 + $6.00) = $108,000.',
        'Journal: Dr Warranty Expense $108,000 / Cr Warranty Provision $108,000.',
        'Competitor Lawsuit (35% < 50% probable): Contingent Liability -> Do NOT book provision; Disclose nature & $500k exposure in Notes.',
      ],
      financialImpact:
        'Balance Sheet records $108k liability; lawsuit risk is transparently disclosed without distorting earnings.',
    },
  },
  {
    code: 'IAS 38',
    standardType: 'IAS',
    title: 'Intangible Assets',
    topic: 'Assets, Leases & Intangibles',
    status: 'Active',
    effectiveNote: 'Effective 31 Mar 2004',
    objectiveAndScope:
      'Prescribes accounting for identifiable non-monetary assets without physical substance (software, patents, licences, copyrights, customer lists, development costs).',
    recognitionAndMeasurement: [
      'Must satisfy Identifiability (separable or contractual-legal rights), Control, and Future Economic Benefits.',
      'Internally Generated Intangibles: RESEARCH costs MUST ALWAYS be expensed immediately. DEVELOPMENT costs MUST be capitalised ONLY once ALL 6 PIRATE criteria are met (Probable future benefits, Intention to complete, Resources available, Ability to use/sell, Technical feasibility, Expenditure reliably measurable).',
      'Internally generated goodwill, brands, mastheads, and customer lists are NEVER recognised.',
      'Amortise finite-life intangibles systematically; Indefinite-life intangibles are NOT amortised but tested annually for impairment (IAS 36).',
    ],
    presentationAndDisclosure: [
      'Disclose useful lives (finite vs indefinite), amortisation methods, R&D expenditure expensed during the period, and carrying-amount reconciliation.',
    ],
    statementImpact:
      'Separates expensed R&D from capitalised Intangibles, directly affecting EBITDA, Operating Margin, and ROA.',
    workedExample: {
      title: 'Software R&D Capitalisation Cutoff Point',
      scenario:
        'Tech Co. spent $180,000 in Q1–Q2 researching new AI algorithms. On 1 July, feasibility & commercial funding were formally signed off (all 6 criteria met) and Q3–Q4 coding cost $240,000 until launch on 31 Dec (4-year useful life).',
      calculationOrJournal: [
        'Q1–Q2 Research ($180,000): Expensed strictly to P&L -> Dr R&D Expense $180,000 / Cr Cash $180,000.',
        'Q3–Q4 Qualifying Development ($240,000): Capitalised -> Dr Intangible Assets (Software) $240,000 / Cr Cash $240,000.',
        'Subsequent Annual Amortisation = $240,000 / 4 yrs = $60,000/year starting upon commercial availability.',
      ],
      financialImpact:
        'Year-end Balance Sheet carries $240,000 Intangible Asset instead of expensing all $420,000 upfront.',
    },
    corpSightLink: { nav: 'statements', label: 'Inspect Intangibles & R&D' },
  },
  {
    code: 'IAS 39',
    standardType: 'IAS',
    title: 'Financial Instruments: Recognition and Measurement (Hedge Accounting Option)',
    topic: 'Financial Instruments',
    status: 'Transitional / Legacy Ref',
    effectiveNote: 'Replaced by IFRS 9 except for macro hedge accounting & IFRS 9 hedge-accounting transition option',
    objectiveAndScope:
      'Original measurement standard superseded by IFRS 9 for classification and Expected Credit Losses, though entities retain a policy choice to continue applying IAS 39 Hedge Accounting requirements (including portfolio fair value hedges of interest rate risk).',
    recognitionAndMeasurement: [
      'Strict 80%–125% retrospective & prospective quantitative effectiveness testing corridor required to qualify for hedge accounting under IAS 39.',
      'Note: All classification, SPPI/business model, and ECL impairment rules are now governed solely by IFRS 9.',
    ],
    presentationAndDisclosure: [
      'If entity elects IAS 39 hedge accounting, disclosures still follow IFRS 7 hedge risk management requirements.',
    ],
    statementImpact:
      'Relevant primarily for banks/insurers executing macro interest-rate fair value hedges pending IASB Dynamic Risk Management standard.',
    workedExample: {
      title: 'IAS 39 vs. IFRS 9 Hedge Effectiveness Test Check',
      scenario:
        'A bank hedges fixed-rate loan fair value sensitivity (-$100k) with an interest-rate swap (+$92k).',
      calculationOrJournal: [
        'IAS 39 Quantitative Ratio = $92k / $100k = 92% -> Within 80%–125% bright-line corridor, so Hedge Accounting continues.',
        'Under IFRS 9, no 80%–125% bright line exists—replaced by economic relationship + hedge ratio principles.',
      ],
      financialImpact:
        'Preserves P&L offset stability for qualifying bank macro hedging programs.',
    },
  },
  {
    code: 'IAS 40',
    standardType: 'IAS',
    title: 'Investment Property',
    topic: 'Assets, Leases & Intangibles',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 2005',
    objectiveAndScope:
      'Applies to land or buildings held to earn rentals or for capital appreciation (or both), rather than for owner-occupied production/administration (IAS 16) or sale in ordinary course of business (IAS 2).',
    recognitionAndMeasurement: [
      'Initial Measurement at Cost (including transaction costs).',
      'Subsequent Measurement Choice (applied to ALL investment properties): (1) Fair Value Model — remeasure to Fair Value every period with gains/losses straight to P&L (NO depreciation charged); OR (2) Cost Model — IAS 16 depreciated cost + Fair Value disclosure in Notes.',
      'Transfers into/out of Investment Property only when evident change in use occurs.',
    ],
    presentationAndDisclosure: [
      'Disclose model elected, valuation methodology/inputs (IFRS 13), rental income earned, direct operating expenses, and carrying amount reconciliation.',
    ],
    statementImpact:
      'Under Fair Value Model, eliminates depreciation expense and introduces non-cash Fair Value gains/losses directly into P&L.',
    workedExample: {
      title: 'Fair Value Model Gain vs. IAS 16 Owner-Occupied Revaluation Difference',
      scenario:
        'Company buys an office block solely to lease to third-party tenants for $2,000,000 on 1 Jan (50-yr life). At 31 Dec, fair value is $2,150,000.',
      calculationOrJournal: [
        'Under IAS 40 Fair Value Model: Charge ZERO depreciation.',
        '31 Dec Fair Value Uplift = $2,150,000 - $2,000,000 = $150,000.',
        'Journal: Dr Investment Property $150,000 / Cr Fair Value Gain (P&L) $150,000.',
        'Contrast with IAS 16 Revaluation: Under IAS 16, uplift goes to OCI (not P&L) and depreciation must still be charged.',
      ],
      financialImpact:
        'Net Income rises by $150,000 (non-cash), which analysts examine in Earnings Quality / OCF-to-Net-Income checks.',
    },
  },
  {
    code: 'IAS 41',
    standardType: 'IAS',
    title: 'Agriculture',
    topic: 'Specialized & Sustainability',
    status: 'Active',
    effectiveNote: 'Effective 1 Jan 2003 (Bearer Plants moved to IAS 16 in 2016)',
    objectiveAndScope:
      'Prescribes accounting for agricultural activity—the management of biological transformation of living animals or plants (Biological Assets) into agricultural produce or additional biological assets.',
    recognitionAndMeasurement: [
      'Biological Assets (e.g., livestock, timber trees, fish) MUST be measured on initial recognition and at each reporting date at Fair Value Less Costs to Sell (FVLCS), with changes recognised directly in P&L.',
      'Agricultural Produce harvested (e.g., milk, wool, harvested fruit, felled logs) is measured at FVLCS at the point of harvest, which becomes its initial Cost under IAS 2 (Inventories).',
      'Exception: Bearer Plants (e.g., tea bushes, grape vines, rubber trees used purely to bear produce over >1 period) are accounted for under IAS 16, though produce growing on them stays under IAS 41.',
    ],
    presentationAndDisclosure: [
      'Disclose physical quantities of biological assets, FVLCS gains/losses, valuation methods, and financial risk management (climatic/disease risk).',
    ],
    statementImpact:
      'Recognises biological growth valuation gains in P&L before harvest/sale actually occurs.',
    workedExample: {
      title: 'Dairy Herd FVLCS Gain & Milk Harvest Transfer to IAS 2',
      scenario:
        'A dairy farm buys 100 cattle for $90,000 (auction/transport cost to sell = $3,000). By year-end, herd fair value grows to $115,000 (costs to sell $4,000). Harvested milk at point of milking has FVLCS $18,000.',
      calculationOrJournal: [
        'Initial Recognition FVLCS = $90,000 - $3,000 = $87,000 -> Initial Day-1 Loss of $3,000 to P&L.',
        'Year-End Cattle FVLCS = $115,000 - $4,000 = $111,000 -> Biological Gain = $111,000 - $87,000 = $24,000 to P&L.',
        'Harvested Milk Entry: Dr Inventory (IAS 2) $18,000 / Cr Gain on Agricultural Produce (P&L) $18,000.',
      ],
      financialImpact:
        'P&L reflects biological appreciation ($21k net) and harvested inventory enters IAS 2 at $18,000 deemed cost.',
    },
  },
  {
    code: 'Legacy IAS Ref',
    standardType: 'IAS',
    title: 'Superseded IAS Cross-Reference (IAS 11, 17, 18, 22, 30, 31, 35)',
    topic: 'Presentation & Reporting',
    status: 'Transitional / Legacy Ref',
    effectiveNote: 'Replaced by modern IFRS Standards (reference table for legacy comparisons)',
    objectiveAndScope:
      'Maps withdrawn legacy IAS numbers still frequently encountered in historical filings, textbooks, and chart-of-accounts templates to their active IFRS replacements.',
    recognitionAndMeasurement: [
      'IAS 11 (Construction Contracts) & IAS 18 (Revenue) -> Superseded by IFRS 15 (Revenue from Contracts with Customers).',
      'IAS 17 (Leases) -> Superseded by IFRS 16 (Leases, bringing operating leases on balance sheet).',
      'IAS 22 (Business Combinations) -> Superseded by IFRS 3.',
      'IAS 30 (Disclosures in Financial Statements of Banks) -> Superseded by IFRS 7.',
      'IAS 31 (Interests in Joint Ventures) -> Superseded by IFRS 11 (eliminated proportionate consolidation).',
      'IAS 35 (Discontinuing Operations) -> Superseded by IFRS 5.',
    ],
    presentationAndDisclosure: [
      'Ensure modern filings never cite IAS 17 or IAS 18 compliance; update GL mapping and audit checklists to IFRS 15 / IFRS 16.',
    ],
    statementImpact:
      'Critical when comparing older multi-year data or legacy GL templates against current IFRS reporting.',
    workedExample: {
      title: 'Translating Legacy IAS 17 Operating Lease into IFRS 16',
      scenario:
        'Historical financial statements from pre-2019 expensed $120,000/yr straight-line rent off-balance-sheet under IAS 17.',
      calculationOrJournal: [
        'Under IFRS 16 replacement: Recognise ROU Asset and Lease Liability at PV of lease payments.',
        'Rent Expense ($120k) shifts out of Operating Costs into Depreciation + Interest Expense (boosting EBITDA).',
      ],
      financialImpact:
        'Explains why EBITDA and Debt-to-Equity jumped upon adopting IFRS 16 relative to legacy IAS 17 periods.',
    },
  },
];
