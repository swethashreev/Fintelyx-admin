// Exact Fintelyx Financial Planning Client Checklist schema matching the verified XLSX workbook.
// Notes:
// - Only the 8 confirmed Excel SUM formulas and explicit Net Worth formula are auto-calculated.
// - Row-level Net Approx (Sec 2), Monthly Surplus/Deficit (Sec 3), Investment Current Value (Sec 7),
//   Future Value Required (Sec 9), and Monthly SIP Required (Sec 9) remain manually editable.
// - Dropdown options are included ONLY where explicitly specified in the workbook; otherwise free text.
// - Prototype validation marks Risk Profiling Q1–Q9 & Q11 required for submission (pending mentor confirmation).

export const DISCLOSURE_PARAGRAPHS = [
  "Fintelyx is a registered Mutual Fund Distributor (AMFI Registration Number: ARN-345579) and is NOT a SEBI Registered Investment Adviser (RIA) or a SEBI Registered Research Analyst. The information gathered through this checklist is solely for the purpose of understanding the client's financial situation, goals, and investment needs to enable Fintelyx Investment Services LLP to recommend suitable mutual fund products. Any analysis or projections provided are incidental to the distribution activity and are illustrative in nature only.",
  'This document does not constitute investment advice, financial planning advice, tax advice, or legal advice. Clients are advised to consult a SEBI Registered Investment Adviser for comprehensive financial planning, a qualified Chartered Accountant for tax-related matters, and a legal professional for estate planning and legal matters.',
  'Mutual fund investments are subject to market risks. Past performance is not indicative of future returns. Please read all scheme-related documents carefully before investing. The NAV of schemes may go up or down depending on the factors and forces affecting the securities markets.',
  'All information provided by the client in this checklist is strictly confidential and will be used solely for the purpose of understanding suitability for mutual fund products. Fintelyx will not share this information with any third party without the explicit consent of the client, except as required by law or regulatory requirements.',
  '[Pending legal and SEBI compliance review]',
]

export const DISCLOSURE_FOOTER = 'FINTELYX  |  Confidential – For Client Use Only  |  © Fintelyx 2026'

export const CHECKLIST_META_FIELDS = [
  { name: 'clientName', label: 'Client Name:', type: 'text', placeholder: 'e.g., Claire Vance (Demo)' },
  { name: 'date', label: 'Date:', type: 'date' },
  { name: 'adviser', label: 'Adviser:', type: 'text', placeholder: 'e.g., Rohan Kulkarni' },
  { name: 'reviewDate', label: 'Review Date:', type: 'date' },
]

export const QUESTIONNAIRE_SECTIONS = [
  {
    id: 'personal-profile',
    number: 1,
    title: 'Personal Profile',
    shortTitle: 'Personal Profile',
    icon: 'User',
    estimatedMinutes: 3,
    description: 'Primary client and household member details (fictional demo data only).',
    infoNote:
      'Include all dependants (spouse, children, parents).  Resident Status: Resident / NRI / NRO / RNOR',
    sensitiveWarning:
      'Fictional demo prototype only — do not enter real PAN, Aadhaar, mobile numbers, or personal emails.',
    includeMetaHeader: true,
    table: {
      key: 'rows',
      mode: 'multiEntry',
      labelColumnKey: null,
      addLabel: 'Add Member Row',
      rowPrefix: 'pp-row',
      columns: [
        { key: 'name', label: 'Name', type: 'text', placeholder: 'Full name', minWidth: 'min-w-[160px]' },
        { key: 'dateOfBirth', label: 'Date of Birth', type: 'date', minWidth: 'min-w-[145px]' },
        { key: 'relationship', label: 'Relationship', type: 'text', placeholder: 'e.g., Self, Spouse', minWidth: 'min-w-[130px]' },
        { key: 'occupation', label: 'Occupation', type: 'text', placeholder: 'Occupation', minWidth: 'min-w-[150px]' },
        { key: 'panAadhaar', label: 'PAN / Aadhaar', type: 'text', placeholder: 'e.g., ABCDE1234F', minWidth: 'min-w-[150px]' },
        { key: 'mobile', label: 'Mobile', type: 'tel', placeholder: '+91 98000 00000', minWidth: 'min-w-[145px]' },
        { key: 'email', label: 'Email', type: 'email', placeholder: 'name@fintelyx.demo', minWidth: 'min-w-[185px]' },
        {
          key: 'residentStatus',
          label: 'Resident Status',
          type: 'select',
          options: ['Resident', 'NRI', 'NRO', 'RNOR'],
          minWidth: 'min-w-[135px]',
        },
      ],
      defaultRows: Array.from({ length: 6 }, (_, i) => ({
        id: `pp-default-${i + 1}`,
        isFixed: true,
        name: '',
        dateOfBirth: '',
        relationship: '',
        occupation: '',
        panAadhaar: '',
        mobile: '',
        email: '',
        residentStatus: '',
      })),
    },
  },
  {
    id: 'income',
    number: 2,
    title: 'Income (Monthly, ₹)',
    shortTitle: 'Income',
    icon: 'Wallet',
    estimatedMinutes: 3,
    description: 'Monthly household income across self and spouse by source.',
    table: {
      key: 'rows',
      mode: 'fixed',
      labelColumnKey: 'source',
      addLabel: 'Add Custom Income Row',
      rowPrefix: 'inc-custom',
      columns: [
        { key: 'source', label: 'Income Source', type: 'label', placeholder: 'Custom income source', minWidth: 'min-w-[220px]' },
        { key: 'selfGross', label: 'Self – Gross (₹)', type: 'currency', placeholder: '0', minWidth: 'min-w-[140px]' },
        { key: 'spouseGross', label: 'Spouse – Gross (₹)', type: 'currency', placeholder: '0', minWidth: 'min-w-[145px]' },
        { key: 'taxRate', label: 'Tax Rate (%)', type: 'percentage', placeholder: '0', minWidth: 'min-w-[115px]' },
        {
          key: 'netApprox',
          label: 'Net Approx (₹)',
          type: 'currency',
          placeholder: '0',
          minWidth: 'min-w-[140px]',
        },
        { key: 'nature', label: 'Nature', type: 'text', placeholder: 'Free text', minWidth: 'min-w-[125px]' },
        { key: 'frequency', label: 'Frequency', type: 'text', placeholder: 'Free text', minWidth: 'min-w-[125px]' },
        { key: 'notes', label: 'Notes', type: 'text', placeholder: 'Notes', minWidth: 'min-w-[160px]' },
      ],
      defaultRows: [
        { id: 'inc-1', isFixed: true, source: 'Salary / Wages' },
        { id: 'inc-2', isFixed: true, source: 'Business / Professional Income' },
        { id: 'inc-3', isFixed: true, source: 'Rental Income' },
        { id: 'inc-4', isFixed: true, source: 'Interest Income (FD / Savings)' },
        { id: 'inc-5', isFixed: true, source: 'Dividend Income' },
        { id: 'inc-6', isFixed: true, source: 'Pension / Annuity' },
        { id: 'inc-7', isFixed: true, source: 'Agricultural Income' },
        { id: 'inc-8', isFixed: true, source: 'Freelance / Consultancy' },
        { id: 'inc-9', isFixed: true, source: 'Other Income' },
      ].map((r) => ({
        ...r,
        selfGross: '',
        spouseGross: '',
        taxRate: '',
        netApprox: '',
        nature: '',
        frequency: '',
        notes: '',
      })),
      totalRow: {
        label: 'TOTAL GROSS INCOME',
        sumColumns: ['selfGross', 'spouseGross', 'netApprox'],
      },
    },
    manualNote:
      'Note: Net Approx (₹) per row is manually editable because no row-level formula is confirmed in the workbook. The TOTAL GROSS INCOME row automatically sums Self – Gross, Spouse – Gross, and Net Approx.',
  },
  {
    id: 'expenses',
    number: 3,
    title: 'Expenses (Monthly, ₹)',
    shortTitle: 'Expenses',
    icon: 'Receipt',
    estimatedMinutes: 4,
    description: 'Monthly household expenditure across fixed and variable categories.',
    table: {
      key: 'rows',
      mode: 'fixed',
      labelColumnKey: 'category',
      addLabel: 'Add Custom Expense Row',
      rowPrefix: 'exp-custom',
      columns: [
        { key: 'category', label: 'Expense Category', type: 'label', placeholder: 'Custom expense category', minWidth: 'min-w-[235px]' },
        { key: 'amount', label: 'Amount (₹/mo)', type: 'currency', placeholder: '0', minWidth: 'min-w-[140px]' },
        {
          key: 'fixedVariable',
          label: 'Fixed / Variable',
          type: 'select',
          options: ['Fixed', 'Variable'],
          minWidth: 'min-w-[135px]',
        },
        {
          key: 'essentialDiscretionary',
          label: 'Essential / Discretionary',
          type: 'select',
          options: ['Essential', 'Discretionary'],
          minWidth: 'min-w-[165px]',
        },
        { key: 'expectedGrowth', label: 'Expected Growth (%/yr)', type: 'percentage', placeholder: '0', minWidth: 'min-w-[140px]' },
        { key: 'notes', label: 'Notes', type: 'text', placeholder: 'Notes', minWidth: 'min-w-[175px]' },
      ],
      defaultRows: [
        'Rent / Lease',
        'Home Loan EMI',
        'Car / Vehicle Loan EMI',
        'Personal Loan EMI',
        'Household & Groceries',
        'Utilities (Electricity, Gas, Internet)',
        'School / Tuition Fees',
        'Medical / Health Expenses',
        'Insurance Premiums (all)',
        'Dining Out & Entertainment',
        'Clothing & Personal Care',
        'Vacation / Travel',
        'Parent / Dependent Support',
        'Charitable Contributions',
        'Subscriptions & Memberships',
        'Business / Professional Expenses',
        'Other Expenses',
      ].map((category, i) => ({
        id: `exp-${i + 1}`,
        isFixed: true,
        category,
        amount: '',
        fixedVariable: '',
        essentialDiscretionary: '',
        expectedGrowth: '',
        notes: '',
      })),
      totalRow: {
        label: 'TOTAL MONTHLY EXPENSES',
        sumColumns: ['amount'],
      },
    },
    trailingFields: [
      {
        name: 'estimatedMonthlySurplusDeficit',
        label: 'ESTIMATED MONTHLY SURPLUS / DEFICIT',
        type: 'currency',
        allowNegative: true,
        placeholder: '0',
        helper: 'Enter your net monthly surplus or deficit (negative values allowed).',
        fullWidth: true,
      },
    ],
  },
  {
    id: 'assets',
    number: 4,
    title: 'Assets',
    shortTitle: 'Assets',
    icon: 'Landmark',
    estimatedMinutes: 5,
    description: 'Comprehensive asset inventory across liquid, market-linked, long-term, illiquid, and depreciating holdings.',
    table: {
      key: 'rows',
      mode: 'fixed',
      labelColumnKey: 'description',
      addLabel: 'Add Custom Asset Row',
      rowPrefix: 'asset-custom',
      columns: [
        { key: 'description', label: 'Asset Description', type: 'label', placeholder: 'Custom asset description', minWidth: 'min-w-[235px]' },
        { key: 'owner', label: 'Owner', type: 'text', placeholder: 'Free text', minWidth: 'min-w-[120px]' },
        { key: 'currentValue', label: 'Current Value (₹)', type: 'currency', placeholder: '0', minWidth: 'min-w-[145px]' },
        { key: 'purchaseValue', label: 'Purchase Value (₹)', type: 'currency', placeholder: '0', minWidth: 'min-w-[145px]' },
        { key: 'dateOfPurchase', label: 'Date of Purchase', type: 'date', minWidth: 'min-w-[145px]' },
        { key: 'assetClass', label: 'Asset Class', type: 'text', placeholder: 'Free text', minWidth: 'min-w-[130px]' },
        { key: 'liquidity', label: 'Liquidity', type: 'text', placeholder: 'Liquidity', minWidth: 'min-w-[125px]' },
        { key: 'notes', label: 'Notes', type: 'text', placeholder: 'Notes', minWidth: 'min-w-[160px]' },
      ],
      defaultRows: [
        ['Savings / Current Account (Bank 1)', 'Liquid'],
        ['Savings / Current Account (Bank 2)', 'Liquid'],
        ['Fixed Deposits (FDs)', 'Liquid'],
        ['Recurring Deposits (RDs)', 'Liquid'],
        ['Equity Shares (Listed)', 'Market-linked'],
        ['Equity Shares (Unlisted)', 'Illiquid'],
        ['Mutual Funds – Equity', 'Market-linked'],
        ['Mutual Funds – Debt / Hybrid', 'Market-linked'],
        ['Mutual Funds – ELSS', 'Market-linked'],
        ['PPF (Public Provident Fund)', 'Long-term'],
        ['EPF / PF Balance', 'Long-term'],
        ['NPS (National Pension System)', 'Long-term'],
        ['Sukanya Samriddhi / SSY', 'Long-term'],
        ['Bonds / Debentures / G-Secs', 'Market-linked'],
        ['REITs / InvITs', 'Market-linked'],
        ['Sovereign Gold Bonds (SGBs)', 'Market-linked'],
        ['Physical Gold / Jewellery (₹)', 'Illiquid'],
        ['Residential Property', 'Illiquid'],
        ['Commercial Property', 'Illiquid'],
        ['Land / Plots', 'Illiquid'],
        ['Life Insurance – Surrender Value', 'Illiquid'],
        ['ULIPs – Fund Value', 'Market-linked'],
        ['Startups / Angel Investments', 'Illiquid'],
        ['Vehicles', 'Depreciating'],
        ['Other Collectibles / Art', 'Illiquid'],
        ['Other Assets', ''],
      ].map(([description, liquidity], i) => ({
        id: `asset-${i + 1}`,
        isFixed: true,
        description,
        owner: '',
        currentValue: '',
        purchaseValue: '',
        dateOfPurchase: '',
        assetClass: '',
        liquidity,
        notes: '',
      })),
      totalRow: {
        label: 'TOTAL ASSETS',
        sumColumns: ['currentValue'],
      },
    },
  },
  {
    id: 'liabilities',
    number: 5,
    title: 'Liabilities',
    shortTitle: 'Liabilities',
    icon: 'CreditCard',
    estimatedMinutes: 3,
    description: 'Outstanding loans, EMIs, and dues used to calculate Net Worth.',
    showNetWorthSummary: true,
    table: {
      key: 'rows',
      mode: 'fixed',
      labelColumnKey: 'description',
      addLabel: 'Add Custom Liability Row',
      rowPrefix: 'liab-custom',
      columns: [
        { key: 'description', label: 'Liability Description', type: 'label', placeholder: 'Custom liability', minWidth: 'min-w-[235px]' },
        { key: 'lender', label: 'Lender / Bank', type: 'text', placeholder: 'Lender (demo)', minWidth: 'min-w-[140px]' },
        { key: 'outstandingBalance', label: 'Outstanding Balance (₹)', type: 'currency', placeholder: '0', minWidth: 'min-w-[160px]' },
        { key: 'emi', label: 'EMI (₹/mo)', type: 'currency', placeholder: '0', minWidth: 'min-w-[130px]' },
        { key: 'interestRate', label: 'Interest Rate (%)', type: 'percentage', placeholder: '0', minWidth: 'min-w-[125px]' },
        { key: 'remainingTenure', label: 'Remaining Tenure (mo)', type: 'number', placeholder: '0', minWidth: 'min-w-[145px]' },
        { key: 'loanStartDate', label: 'Loan Start Date', type: 'date', minWidth: 'min-w-[145px]' },
        { key: 'notes', label: 'Notes', type: 'text', placeholder: 'Notes', minWidth: 'min-w-[160px]' },
      ],
      defaultRows: [
        'Home Loan',
        'Top-Up Home Loan',
        'Car / Vehicle Loan',
        'Personal Loan',
        'Business / Overdraft Loan',
        'Education Loan',
        'Loan Against Property (LAP)',
        'Loan Against Mutual Funds / Securities',
        'Credit Card Outstanding',
        'Buy-Now-Pay-Later (BNPL) Dues',
        'Other Liabilities',
      ].map((description, i) => ({
        id: `liab-${i + 1}`,
        isFixed: true,
        description,
        lender: '',
        outstandingBalance: '',
        emi: '',
        interestRate: '',
        remainingTenure: '',
        loanStartDate: '',
        notes: '',
      })),
      totalRow: {
        label: 'TOTAL LIABILITIES',
        sumColumns: ['outstandingBalance', 'emi'],
      },
    },
  },
  {
    id: 'protection-insurance',
    number: 6,
    title: 'Protection – Life, Health & General Insurance',
    shortTitle: 'Protection & Insurance',
    icon: 'ShieldCheck',
    estimatedMinutes: 4,
    description: 'Existing life, health, general, and business insurance policies.',
    infoNote:
      'Human Life Value (HLV) method recommended for life cover adequacy.  Health cover benchmark: minimum ₹10 lakh per individual (₹25–50 lakh recommended).',
    table: {
      key: 'rows',
      mode: 'fixed',
      labelColumnKey: 'policyName',
      addLabel: 'Add Policy Row',
      rowPrefix: 'ins-custom',
      columns: [
        { key: 'policyName', label: 'Policy / Plan Name', type: 'label', placeholder: 'Additional policy name', minWidth: 'min-w-[220px]' },
        { key: 'insurer', label: 'Insurer', type: 'text', placeholder: 'Insurer', minWidth: 'min-w-[140px]' },
        { key: 'type', label: 'Type', type: 'text', placeholder: 'Type', minWidth: 'min-w-[130px]' },
        { key: 'lifeAssured', label: 'Life Assured / Insured', type: 'text', placeholder: 'Insured name', minWidth: 'min-w-[155px]' },
        { key: 'sumAssured', label: 'Sum Assured (₹)', type: 'currency', placeholder: '0', minWidth: 'min-w-[145px]' },
        { key: 'annualPremium', label: 'Annual Premium (₹)', type: 'currency', placeholder: '0', minWidth: 'min-w-[145px]' },
        { key: 'policyTermExpiry', label: 'Policy Term / Expiry', type: 'text', placeholder: 'e.g., 20 yrs / 2046', minWidth: 'min-w-[150px]' },
        { key: 'remarks', label: 'Remarks', type: 'text', placeholder: 'Remarks', minWidth: 'min-w-[160px]' },
      ],
      defaultRows: [
        ['Term Life Insurance', 'Life'],
        ['Whole Life / Endowment', 'Life'],
        ['ULIP', 'Life + Investment'],
        ['Group Term (Employer)', 'Life'],
        ['Individual Health Insurance', 'Health'],
        ['Family Floater Health Plan', 'Health'],
        ['Super Top-Up Health Plan', 'Health'],
        ['Critical Illness Cover', 'Health'],
        ['Personal Accident Cover', 'General'],
        ['Home / Property Insurance', 'General'],
        ['Motor / Vehicle Insurance', 'General'],
        ['Business / Keyman Insurance', 'Business'],
        ['Other Insurance', ''],
      ].map(([policyName, type], i) => ({
        id: `ins-${i + 1}`,
        isFixed: true,
        policyName,
        insurer: '',
        type,
        lifeAssured: '',
        sumAssured: '',
        annualPremium: '',
        policyTermExpiry: '',
        remarks: '',
      })),
    },
  },
  {
    id: 'existing-investments',
    number: 7,
    title: 'Existing Investments – Mutual Funds, Stocks & Other Securities',
    shortTitle: 'Existing Investments',
    icon: 'TrendingUp',
    estimatedMinutes: 4,
    description: 'Detailed holdings across mutual funds, equities, bonds, and other securities.',
    sensitiveWarning:
      'Fictional demo prototype only — do not enter real Folio or Account Numbers.',
    table: {
      key: 'rows',
      mode: 'multiEntry',
      labelColumnKey: null,
      addLabel: 'Add Holding Row',
      rowPrefix: 'inv-custom',
      columns: [
        { key: 'name', label: 'Fund / Stock / Bond Name', type: 'text', placeholder: 'Security name', minWidth: 'min-w-[220px]' },
        { key: 'folioAccountNo', label: 'Folio / Account No.', type: 'text', placeholder: 'e.g., Folio #123456', minWidth: 'min-w-[150px]' },
        { key: 'unitsQty', label: 'Units / Qty', type: 'number', placeholder: '0', minWidth: 'min-w-[110px]' },
        { key: 'purchaseNavPrice', label: 'Purchase NAV / Price (₹)', type: 'currency', placeholder: '0', minWidth: 'min-w-[155px]' },
        { key: 'currentNavPrice', label: 'Current NAV / Price (₹)', type: 'currency', placeholder: '0', minWidth: 'min-w-[155px]' },
        {
          key: 'currentValue',
          label: 'Current Value (₹)',
          type: 'currency',
          placeholder: '0',
          helper: 'Manual entry (formula pending)',
          minWidth: 'min-w-[150px]',
        },
        { key: 'investmentDate', label: 'Investment Date', type: 'date', minWidth: 'min-w-[145px]' },
        { key: 'sipDetails', label: 'SIP? (Y/N & Amount)', type: 'text', placeholder: 'e.g., Y – ₹15,000', minWidth: 'min-w-[160px]' },
      ],
      defaultRows: Array.from({ length: 15 }, (_, i) => ({
        id: `inv-default-${i + 1}`,
        isFixed: true,
        name: '',
        folioAccountNo: '',
        unitsQty: '',
        purchaseNavPrice: '',
        currentNavPrice: '',
        currentValue: '',
        investmentDate: '',
        sipDetails: '',
      })),
      totalRow: {
        label: 'TOTAL INVESTMENT PORTFOLIO VALUE',
        sumColumns: ['currentValue'],
      },
    },
    manualNote:
      'Note: Current Value (₹) per row is manually editable because the Excel workbook formula is not confirmed. TOTAL INVESTMENT PORTFOLIO VALUE automatically sums the Current Value column.',
  },
  {
    id: 'tax-profile',
    number: 8,
    title: 'Tax Profile',
    shortTitle: 'Tax Profile',
    icon: 'FileSpreadsheet',
    estimatedMinutes: 3,
    description: 'Tax regime, deductions, exemptions, and filing details for self and spouse.',
    table: {
      key: 'rows',
      mode: 'fixed',
      labelColumnKey: 'taxDetail',
      allowAddRow: false,
      columns: [
        { key: 'taxDetail', label: 'Tax Detail', type: 'label', minWidth: 'min-w-[270px]' },
        { key: 'self', label: 'Self', type: 'dynamic', minWidth: 'min-w-[175px]' },
        { key: 'spouse', label: 'Spouse', type: 'dynamic', minWidth: 'min-w-[175px]' },
        { key: 'notes', label: 'Notes', type: 'text', placeholder: 'Notes', minWidth: 'min-w-[190px]' },
      ],
      defaultRows: [
        {
          id: 'tax-1',
          isFixed: true,
          taxDetail: 'Income Tax Regime (Old / New)',
          cellType: 'select',
          cellOptions: ['Old', 'New'],
        },
        {
          id: 'tax-2',
          isFixed: true,
          taxDetail: 'Approximate Tax Bracket / Slab',
          cellType: 'text',
          cellPlaceholder: 'e.g., 30% (free text)',
        },
        {
          id: 'tax-3',
          isFixed: true,
          taxDetail: 'Section 80C Utilised (₹) – PF, ELSS, LIC, PPF, etc.',
          cellType: 'currency',
        },
        {
          id: 'tax-4',
          isFixed: true,
          taxDetail: 'Section 80D – Health Insurance Premium (₹)',
          cellType: 'currency',
        },
        {
          id: 'tax-5',
          isFixed: true,
          taxDetail: 'Section 80CCD(1B) – NPS Additional (₹)',
          cellType: 'currency',
        },
        {
          id: 'tax-6',
          isFixed: true,
          taxDetail: 'Section 24(b) – Home Loan Interest Deduction (₹)',
          cellType: 'currency',
        },
        {
          id: 'tax-7',
          isFixed: true,
          taxDetail: 'Any Other Deductions / Exemptions',
          cellType: 'text',
          cellPlaceholder: 'Details',
        },
        {
          id: 'tax-8',
          isFixed: true,
          taxDetail: 'HRA Claimed? (Y/N)',
          cellType: 'select',
          cellOptions: ['Y', 'N'],
        },
        {
          id: 'tax-9',
          isFixed: true,
          taxDetail: 'Capital Gains Exposure (Short / Long Term / Both / None)',
          cellType: 'select',
          cellOptions: ['Short Term', 'Long Term', 'Both', 'None'],
        },
        {
          id: 'tax-10',
          isFixed: true,
          taxDetail: 'Advance Tax Paid? (Y/N)',
          cellType: 'select',
          cellOptions: ['Y', 'N'],
        },
        {
          id: 'tax-11',
          isFixed: true,
          taxDetail: 'ITR Filed Regularly? (Y/N & Latest Year)',
          cellType: 'text',
          cellPlaceholder: 'e.g., Y – AY 2025-26',
        },
      ].map((r) => ({ ...r, self: '', spouse: '', notes: '' })),
    },
  },
  {
    id: 'financial-goals',
    number: 9,
    title: 'Financial Goals',
    shortTitle: 'Financial Goals',
    icon: 'Target',
    estimatedMinutes: 4,
    description: 'Key life milestones with target costs, timelines, priority, and earmarked corpus.',
    table: {
      key: 'rows',
      mode: 'fixed',
      labelColumnKey: 'goal',
      addLabel: 'Add Custom Goal Row',
      rowPrefix: 'goal-custom',
      columns: [
        { key: 'goal', label: 'Goal Description', type: 'label', placeholder: 'Custom goal description', minWidth: 'min-w-[235px]' },
        { key: 'targetAmountToday', label: "Target Amount – Today's Value (₹)", type: 'currency', placeholder: '0', minWidth: 'min-w-[175px]' },
        { key: 'timelineYears', label: 'Timeline (Years)', type: 'number', placeholder: '0', minWidth: 'min-w-[125px]' },
        {
          key: 'priority',
          label: 'Priority (H/M/L)',
          type: 'select',
          options: ['H', 'M', 'L'],
          minWidth: 'min-w-[120px]',
        },
        { key: 'inflationRate', label: 'Inflation Rate Assumed (%)', type: 'percentage', placeholder: '0', minWidth: 'min-w-[145px]' },
        {
          key: 'futureValueRequired',
          label: 'Future Value Required (₹)',
          type: 'currency',
          placeholder: '0',
          helper: 'Manual entry (formula pending)',
          minWidth: 'min-w-[165px]',
        },
        { key: 'existingCorpus', label: 'Existing Corpus Earmarked (₹)', type: 'currency', placeholder: '0', minWidth: 'min-w-[165px]' },
        {
          key: 'monthlySipRequired',
          label: 'Monthly SIP Required (₹) – Indicative',
          type: 'currency',
          placeholder: '0',
          helper: 'Manual entry (formula pending)',
          minWidth: 'min-w-[180px]',
        },
      ],
      defaultRows: [
        'Retirement / Financial Independence',
        'Child 1 – Higher Education',
        'Child 2 – Higher Education',
        'Child 1 – Marriage',
        'Child 2 – Marriage',
        'Purchase of Residential Property',
        'Purchase of Vehicle',
        'Domestic/ International / Dream Vacation',
        'Business / Entrepreneurship Fund',
        'Emergency / Contingency Fund',
        'Loan Pre-Payment / Debt Freedom',
        'Charitable / Legacy Goal',
        'Parent Care / Medical Corpus',
        'Other Goal 1',
        'Other Goal 2',
      ].map((goal, i) => ({
        id: `goal-${i + 1}`,
        isFixed: true,
        goal,
        targetAmountToday: '',
        timelineYears: '',
        priority: '',
        inflationRate: '',
        futureValueRequired: '',
        existingCorpus: '',
        monthlySipRequired: '',
      })),
    },
    manualNote:
      'Note: Future Value Required (₹) and Monthly SIP Required (₹) – Indicative are manually editable until exact return-rate assumptions and formulas are confirmed.',
  },
  {
    id: 'risk-profiling',
    number: 10,
    title: 'Risk Profiling & Investor Preferences',
    shortTitle: 'Risk Profiling',
    icon: 'Gauge',
    estimatedMinutes: 3,
    description: 'Assess your risk tolerance, investment horizon, and investor preferences.',
    fields: [
      {
        name: 'riskTolerance',
        label: 'Risk Tolerance',
        type: 'radio-cards',
        required: true,
        fullWidth: true,
        options: [
          { value: 'Conservative', label: 'Conservative' },
          { value: 'Moderate', label: 'Moderate' },
          { value: 'Aggressive', label: 'Aggressive' },
          { value: 'Very Aggressive', label: 'Very Aggressive' },
        ],
      },
      {
        name: 'investmentHorizon',
        label: 'Investment Horizon',
        type: 'radio-cards',
        required: true,
        fullWidth: true,
        options: [
          { value: '< 1 yr', label: '< 1 yr' },
          { value: '1–3 yrs', label: '1–3 yrs' },
          { value: '3–5 yrs', label: '3–5 yrs' },
          { value: '5–10 yrs', label: '5–10 yrs' },
          { value: '10+ yrs', label: '10+ yrs' },
        ],
      },
      {
        name: 'pastInvestmentExperience',
        label: 'Past Investment Experience',
        type: 'radio-cards',
        required: true,
        fullWidth: true,
        options: [
          { value: 'None', label: 'None' },
          { value: 'FDs only', label: 'FDs only' },
          { value: 'MF & Stocks', label: 'MF & Stocks' },
          { value: 'Derivatives', label: 'Derivatives' },
          { value: 'All', label: 'All' },
        ],
      },
      {
        name: 'reactionToDrop',
        label: 'Reaction to 20% Portfolio Drop',
        type: 'radio-cards',
        required: true,
        fullWidth: true,
        options: [
          { value: 'Exit Immediately', label: 'Exit Immediately' },
          { value: 'Stay', label: 'Stay' },
          { value: 'Buy More', label: 'Buy More' },
        ],
      },
      {
        name: 'liquidityPreference',
        label: 'Liquidity Preference',
        type: 'radio-cards',
        required: true,
        fullWidth: true,
        options: [
          { value: 'High', label: 'High' },
          { value: 'Medium', label: 'Medium' },
          { value: 'Low', label: 'Low' },
        ],
      },
      {
        name: 'preferenceRegularIncome',
        label: 'Preference for Regular Income?',
        type: 'select',
        required: true,
        options: ['Yes', 'No'],
      },
      {
        name: 'preferenceTaxEfficiency',
        label: 'Preference for Tax Efficiency?',
        type: 'select',
        required: true,
        options: ['Yes', 'No'],
      },
      {
        name: 'comfortWithSip',
        label: 'Comfort with SIP-based investing?',
        type: 'select',
        required: true,
        options: ['Yes', 'No'],
      },
      {
        name: 'esgInterest',
        label: 'ESG / Socially Responsible Investing Interest?',
        type: 'select',
        required: true,
        options: ['Yes', 'No'],
      },
      {
        name: 'nomineeUpdated',
        label: 'Nominee details updated in all investments?',
        type: 'select',
        required: true,
        options: ['Yes', 'No', 'Partially'],
      },
      {
        name: 'sectorRestrictions',
        label: 'Any sector / stock restrictions (religious, ethical)?',
        type: 'textarea',
        fullWidth: true,
        placeholder: 'Describe any religious, ethical, or sector exclusions (optional).',
      },
    ],
  },
  {
    id: 'estate-planning',
    number: 11,
    title: 'Estate Planning & Other Important Details',
    shortTitle: 'Estate Planning',
    icon: 'ScrollText',
    estimatedMinutes: 3,
    description: 'Estate readiness, nominations, compliance status, and special circumstances.',
    fields: [
      {
        name: 'willDrafted',
        label: 'Will Drafted?',
        type: 'select',
        options: ['Yes', 'No', 'In Progress'],
      },
      {
        name: 'nominationUpdated',
        label: 'Nomination Updated (Bank, MF, Insurance, PF, NPS)?',
        type: 'select',
        options: ['Yes', 'No', 'Partially'],
      },
      {
        name: 'powerOfAttorneyHufTrust',
        label: 'Power of Attorney / HUF / Trust Structures?',
        type: 'radio-cards',
        options: [
          { value: 'Yes', label: 'Yes' },
          { value: 'No', label: 'No' },
          { value: 'N/A', label: 'Not Applicable' },
        ],
      },
      {
        name: 'businessSuccessionPlan',
        label: 'Business Succession Plan in place?',
        type: 'radio-cards',
        options: [
          { value: 'Yes', label: 'Yes' },
          { value: 'No', label: 'No' },
          { value: 'N/A', label: 'Not Applicable' },
        ],
      },
      {
        name: 'jointAccounts',
        label: 'Joint Accounts – Any?',
        type: 'radio-cards',
        options: [
          { value: 'Yes', label: 'Yes' },
          { value: 'No', label: 'No' },
          { value: 'N/A', label: 'Not Applicable' },
        ],
      },
      {
        name: 'existingAdviserCaLawyer',
        label: 'Existing Financial Adviser / CA / Lawyer?',
        type: 'text',
        placeholder: 'Names / roles (optional)',
      },
      {
        name: 'outstandingLitigation',
        label: 'Any Outstanding Litigation / Legal Disputes?',
        type: 'radio-cards',
        options: [
          { value: 'Yes', label: 'Yes' },
          { value: 'No', label: 'No' },
          { value: 'N/A', label: 'Not Applicable' },
        ],
      },
      {
        name: 'overseasAssetsForeignIncome',
        label: 'Overseas Assets / Foreign Income?',
        type: 'radio-cards',
        options: [
          { value: 'Yes', label: 'Yes' },
          { value: 'No', label: 'No' },
          { value: 'N/A', label: 'Not Applicable' },
        ],
      },
      {
        name: 'fatcaCrsApplicable',
        label: 'FATCA / CRS Applicable?',
        type: 'radio-cards',
        options: [
          { value: 'Yes', label: 'Yes' },
          { value: 'No', label: 'No' },
          { value: 'N/A', label: 'Not Applicable' },
        ],
      },
      {
        name: 'kycStatus',
        label: 'KYC Status – MF / Demat?',
        type: 'select',
        options: ['Verified', 'Pending'],
      },
      {
        name: 'pendingClaims',
        label: 'Any Pending Claims (Insurance, PF, etc.)?',
        type: 'radio-cards',
        options: [
          { value: 'Yes', label: 'Yes' },
          { value: 'No', label: 'No' },
          { value: 'N/A', label: 'Not Applicable' },
        ],
      },
      {
        name: 'contingencyFundInPlace',
        label: 'Is a Contingency Fund in place?',
        type: 'radio-cards',
        options: [
          { value: 'Yes', label: 'Yes' },
          { value: 'No', label: 'No' },
        ],
      },
      {
        name: 'contingencyFundAmount',
        label: 'Amount (₹)',
        type: 'currency',
        placeholder: '0',
        helper: 'Shown when Contingency Fund is marked Yes.',
        showWhen: { field: 'contingencyFundInPlace', equals: 'Yes' },
      },
      {
        name: 'additionalNotes',
        label: 'Additional Notes / Special Circumstances',
        type: 'textarea',
        fullWidth: true,
        placeholder: 'Enter any additional context or special circumstances (optional).',
      },
    ],
  },
  {
    id: 'important-disclosure',
    number: 12,
    title: 'Important Disclosure',
    shortTitle: 'Important Disclosure',
    icon: 'FileCheck2',
    estimatedMinutes: 2,
    description: 'Read the regulatory disclosure from the Fintelyx checklist and provide sign-off details.',
    disclosureParagraphs: DISCLOSURE_PARAGRAPHS,
    disclosureFooter: DISCLOSURE_FOOTER,
    fields: [
      {
        name: 'clientSignature',
        label: 'Client Signature',
        type: 'text',
        required: true,
        placeholder: 'Typed full name (demo)',
      },
      {
        name: 'clientSignatureDate',
        label: 'Date',
        type: 'date',
        required: true,
      },
      {
        name: 'fintelyxRepresentative',
        label: 'Fintelyx Representative',
        type: 'text',
        placeholder: 'Optional — for representative sign-off',
      },
      {
        name: 'representativeDate',
        label: 'Date (Fintelyx Representative)',
        type: 'date',
      },
    ],
  },
]

export const TOTAL_SECTIONS = QUESTIONNAIRE_SECTIONS.length

export function getSectionById(sectionId) {
  return QUESTIONNAIRE_SECTIONS.find((section) => section.id === sectionId)
}

export function getAllFieldsForSection(section) {
  if (!section) return []
  return [...(section.fields || []), ...(section.trailingFields || [])]
}

export function createEmptyRowFromTable(table, id) {
  const row = { id, isFixed: false }
  table.columns.forEach((col) => {
    row[col.key] = ''
  })
  return row
}

// Parse numeric cell safely; returns 0 for empty/invalid values during SUM totals
export function toSafeNumber(val) {
  if (val === undefined || val === null || String(val).trim() === '') return 0
  const n = Number(val)
  return Number.isNaN(n) ? 0 : n
}

export function sumTableColumn(rows = [], columnKey) {
  if (!Array.isArray(rows)) return 0
  return rows.reduce((sum, row) => sum + toSafeNumber(row?.[columnKey]), 0)
}

// Compute the 8 confirmed Excel SUM formulas + explicit Net Worth formula
export function calculateFinancialTotals(answers = {}) {
  const incomeRows = answers.income?.rows || []
  const expenseRows = answers.expenses?.rows || []
  const assetRows = answers.assets?.rows || []
  const liabilityRows = answers.liabilities?.rows || []
  const investmentRows = answers['existing-investments']?.rows || []

  const totalIncomeSelfGross = sumTableColumn(incomeRows, 'selfGross')
  const totalIncomeSpouseGross = sumTableColumn(incomeRows, 'spouseGross')
  const totalIncomeNetApprox = sumTableColumn(incomeRows, 'netApprox')
  const totalMonthlyExpenses = sumTableColumn(expenseRows, 'amount')
  const totalAssets = sumTableColumn(assetRows, 'currentValue')
  const totalLiabilitiesOutstanding = sumTableColumn(liabilityRows, 'outstandingBalance')
  const totalLiabilitiesEmi = sumTableColumn(liabilityRows, 'emi')
  const totalPortfolioValue = sumTableColumn(investmentRows, 'currentValue')
  const netWorth = totalAssets - totalLiabilitiesOutstanding

  return {
    income: {
      selfGross: totalIncomeSelfGross,
      spouseGross: totalIncomeSpouseGross,
      netApprox: totalIncomeNetApprox,
    },
    expenses: {
      amount: totalMonthlyExpenses,
    },
    assets: {
      currentValue: totalAssets,
    },
    liabilities: {
      outstandingBalance: totalLiabilitiesOutstanding,
      emi: totalLiabilitiesEmi,
    },
    existingInvestments: {
      currentValue: totalPortfolioValue,
    },
    netWorth,
  }
}

export function isFieldVisible(field, sectionAnswers = {}) {
  if (!field?.showWhen) return true
  return sectionAnswers[field.showWhen.field] === field.showWhen.equals
}

export function rowHasUserData(row, table) {
  if (!row || !table) return false
  return table.columns.some((col) => {
    // Ignore pre-filled fixed label/liquidity/type defaults unless the user entered another value
    if (row.isFixed && (col.type === 'label' || col.key === 'liquidity' || col.key === 'type')) {
      return false
    }
    const val = row[col.key]
    return val !== undefined && val !== null && String(val).trim() !== ''
  })
}

export function sectionHasAnyData(section, sectionAnswers = {}) {
  if (!section) return false
  if (section.includeMetaHeader && sectionAnswers.meta) {
    if (Object.values(sectionAnswers.meta).some((v) => v && String(v).trim() !== '')) {
      return true
    }
  }
  const fields = getAllFieldsForSection(section)
  if (
    fields.some((field) => {
      if (!isFieldVisible(field, sectionAnswers)) return false
      const val = sectionAnswers[field.name]
      if (field.type === 'checkbox') return val === true
      return val !== undefined && val !== null && String(val).trim() !== ''
    })
  ) {
    return true
  }
  if (section.table) {
    const rows = sectionAnswers[section.table.key] || []
    if (rows.some((row) => rowHasUserData(row, section.table))) {
      return true
    }
    // Also detect user-added custom rows
    if (rows.some((row) => row && row.isFixed === false)) {
      return true
    }
  }
  return false
}

export function validateSection(section, sectionAnswers = {}) {
  const errors = {}
  if (!section) return errors

  // 1. Validate Personal Profile requires at least 1 row with Name
  if (section.id === 'personal-profile') {
    const rows = sectionAnswers.rows || []
    const hasPrimaryName = rows.some((row) => row?.name && String(row.name).trim() !== '')
    if (!hasPrimaryName) {
      errors._table = 'Please enter at least one member Name in the Personal Profile table.'
    }
  }

  // 2. Validate scalar / trailing fields
  const fields = getAllFieldsForSection(section)
  for (const field of fields) {
    if (!isFieldVisible(field, sectionAnswers)) continue
    const value = sectionAnswers[field.name]

    if (field.required) {
      if (field.type === 'checkbox') {
        if (value !== true) {
          errors[field.name] = 'Please confirm this acknowledgement to continue.'
        }
        continue
      }
      if (value === undefined || value === null || String(value).trim() === '') {
        errors[field.name] = `${field.label} is required.`
        continue
      }
    }

    if (value !== undefined && value !== null && String(value).trim() !== '') {
      if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value))) {
        errors[field.name] = 'Please enter a valid email address.'
      }
      if (
        (field.type === 'number' || field.type === 'currency' || field.type === 'percentage') &&
        Number.isNaN(Number(value))
      ) {
        errors[field.name] = 'Please enter a valid numeric value.'
      }
      if (field.type === 'percentage' && (Number(value) < 0 || Number(value) > 100)) {
        errors[field.name] = 'Percentage must be between 0 and 100.'
      }
      if (field.type === 'currency' && !field.allowNegative && Number(value) < 0) {
        errors[field.name] = 'Amount cannot be negative.'
      }
    }
  }

  // 3. Light format validation on filled table cells (no forced blank rows)
  if (section.table) {
    const rows = sectionAnswers[section.table.key] || []
    for (let rIdx = 0; rIdx < rows.length; rIdx += 1) {
      const row = rows[rIdx]
      for (const col of section.table.columns) {
        const val = row?.[col.key]
        if (val === undefined || val === null || String(val).trim() === '') continue
        const effectiveType = col.type === 'dynamic' ? row.cellType || 'text' : col.type

        if (effectiveType === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(val))) {
          errors[`${row.id}.${col.key}`] = `Row ${rIdx + 1}: enter a valid email address.`
        } else if (
          (effectiveType === 'number' || effectiveType === 'currency' || effectiveType === 'percentage') &&
          Number.isNaN(Number(val))
        ) {
          errors[`${row.id}.${col.key}`] = `Row ${rIdx + 1} (${col.label}): enter a valid number.`
        } else if (effectiveType === 'percentage' && (Number(val) < 0 || Number(val) > 100)) {
          errors[`${row.id}.${col.key}`] = `Row ${rIdx + 1} (${col.label}): enter 0 to 100%.`
        } else if (effectiveType === 'currency' && Number(val) < 0) {
          errors[`${row.id}.${col.key}`] = `Row ${rIdx + 1} (${col.label}): cannot be negative.`
        }
      }
    }
  }

  return errors
}

export function getSectionStatus(section, sectionAnswers = {}, completedSections = {}) {
  const errors = validateSection(section, sectionAnswers)
  const hasErrors = Object.keys(errors).length > 0
  const hasAnyData = sectionHasAnyData(section, sectionAnswers)
  const isMarkedComplete = Boolean(completedSections[section.id])

  if (isMarkedComplete && !hasErrors) return 'completed'
  if (hasAnyData) return 'in_progress'
  return 'pending'
}

export function formatCurrencyINR(value) {
  if (value === undefined || value === null || value === '') return '—'
  const num = Number(value)
  if (Number.isNaN(num)) return String(value)
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num)
}

export function formatDisplayValue(field, value) {
  if (field.type === 'checkbox') return value ? 'Acknowledged' : 'Pending'
  if (value === undefined || value === null || String(value).trim() === '') return 'Not provided'
  if (field.type === 'currency') return formatCurrencyINR(value)
  if (field.type === 'percentage') return `${value}%`
  if (field.type === 'radio-cards' && Array.isArray(field.options)) {
    const match = field.options.find((opt) => opt.value === value)
    return match ? match.label : String(value)
  }
  return String(value)
}

export function formatRelativeDate(isoString) {
  if (!isoString) return 'Recently'
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return 'Recently'
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
