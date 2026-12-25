import { QUESTIONNAIRE_SECTIONS } from './questionnaireSchema'

// Fictional demo credentials and sample client profile for prototype testing only.
// Do not store or enter real client credentials or sensitive personal data.

export const DEMO_CREDENTIALS = {
  email: 'claire.vance@fintelyx.demo',
  password: 'DemoPass@2026',
}

export const DEMO_CLIENT_PROFILE = {
  clientId: 'FX-DEMO-1048',
  fullName: 'Claire Vance',
  email: DEMO_CREDENTIALS.email,
  phone: '+91 98000 01482',
  city: 'Bengaluru',
  planType: 'Comprehensive Financial Plan',
  onboardingStage: 'Discovery & Data Gathering',
  memberSince: 'December 2026',
  advisor: {
    name: 'Rohan Kulkarni, CFP',
    title: 'Senior Wealth Advisor (Demo)',
    email: 'advisor.demo@fintelyx.demo',
    phone: '+91 80 4000 0199',
  },
}

function cloneDefaultRows(sectionId) {
  const section = QUESTIONNAIRE_SECTIONS.find((s) => s.id === sectionId)
  if (!section?.table?.defaultRows) return []
  return JSON.parse(JSON.stringify(section.table.defaultRows))
}

function patchRows(rows, patchesById) {
  return rows.map((row) => (patchesById[row.id] ? { ...row, ...patchesById[row.id] } : row))
}

export function buildEmptyAnswersTemplate() {
  const template = {}
  for (const section of QUESTIONNAIRE_SECTIONS) {
    const data = {}
    if (section.includeMetaHeader) {
      data.meta = {
        clientName: '',
        date: '',
        adviser: '',
        reviewDate: '',
      }
    }
    if (section.table) {
      data[section.table.key] = cloneDefaultRows(section.id)
    }
    for (const field of [...(section.fields || []), ...(section.trailingFields || [])]) {
      data[field.name] = field.type === 'checkbox' ? false : ''
    }
    if (section.id === 'personal-profile') {
      // Dashboard compatibility mirrors (synced automatically in ClientPortalContext)
      data.fullName = ''
      data.email = ''
      data.phone = ''
    }
    template[section.id] = data
  }
  return template
}

export function buildInitialSampleAnswers() {
  const sample = buildEmptyAnswersTemplate()

  // Section 1: Personal Profile (fictional household demo)
  sample['personal-profile'].meta = {
    clientName: 'Claire Vance',
    date: '2026-12-20',
    adviser: 'Rohan Kulkarni',
    reviewDate: '2027-06-20',
  }
  sample['personal-profile'].rows = patchRows(sample['personal-profile'].rows, {
    'pp-default-1': {
      name: 'Claire Vance',
      dateOfBirth: '1989-04-16',
      relationship: 'Self',
      occupation: 'Product Design Director',
      panAadhaar: 'DEMO-PAN-0001X',
      mobile: '+91 98000 01482',
      email: 'claire.vance@fintelyx.demo',
      residentStatus: 'Resident',
    },
    'pp-default-2': {
      name: 'Arjun Vance',
      dateOfBirth: '1988-09-02',
      relationship: 'Spouse',
      occupation: 'Software Architect',
      panAadhaar: 'DEMO-PAN-0002Y',
      mobile: '+91 98000 01483',
      email: 'arjun.demo@fintelyx.demo',
      residentStatus: 'Resident',
    },
    'pp-default-3': {
      name: 'Maya Vance',
      dateOfBirth: '2018-06-11',
      relationship: 'Child',
      occupation: 'Student',
      panAadhaar: 'N/A (Demo)',
      mobile: '',
      email: '',
      residentStatus: 'Resident',
    },
  })
  sample['personal-profile'].fullName = 'Claire Vance'
  sample['personal-profile'].email = 'claire.vance@fintelyx.demo'
  sample['personal-profile'].phone = '+91 98000 01482'

  // Section 2: Income (fictional monthly figures)
  sample.income.rows = patchRows(sample.income.rows, {
    'inc-1': {
      selfGross: '260000',
      spouseGross: '220000',
      taxRate: '25',
      netApprox: '360000',
      nature: 'Fixed',
      frequency: 'Monthly',
      notes: 'Fictional salary estimate',
    },
    'inc-3': {
      selfGross: '25000',
      spouseGross: '',
      taxRate: '20',
      netApprox: '20000',
      nature: 'Recurring',
      frequency: 'Monthly',
      notes: 'Sample rental income',
    },
    'inc-4': {
      selfGross: '4500',
      spouseGross: '3000',
      taxRate: '20',
      netApprox: '6000',
      nature: 'Variable',
      frequency: 'Monthly',
      notes: 'Approx. savings/FD interest',
    },
  })

  // Section 3: Expenses (fictional monthly figures)
  sample.expenses.rows = patchRows(sample.expenses.rows, {
    'exp-2': {
      amount: '48000',
      fixedVariable: 'Fixed',
      essentialDiscretionary: 'Essential',
      expectedGrowth: '0',
      notes: 'Sample mortgage EMI',
    },
    'exp-5': {
      amount: '35000',
      fixedVariable: 'Variable',
      essentialDiscretionary: 'Essential',
      expectedGrowth: '6',
      notes: 'Monthly groceries & essentials',
    },
    'exp-6': {
      amount: '8500',
      fixedVariable: 'Variable',
      essentialDiscretionary: 'Essential',
      expectedGrowth: '5',
      notes: 'Power, fiber internet, gas',
    },
    'exp-7': {
      amount: '18000',
      fixedVariable: 'Fixed',
      essentialDiscretionary: 'Essential',
      expectedGrowth: '8',
      notes: 'School tuition (sample)',
    },
    'exp-9': {
      amount: '6500',
      fixedVariable: 'Fixed',
      essentialDiscretionary: 'Essential',
      expectedGrowth: '5',
      notes: 'Monthly equivalent',
    },
    'exp-10': {
      amount: '16000',
      fixedVariable: 'Variable',
      essentialDiscretionary: 'Discretionary',
      expectedGrowth: '5',
      notes: 'Dining & streaming',
    },
    'exp-12': {
      amount: '15000',
      fixedVariable: 'Variable',
      essentialDiscretionary: 'Discretionary',
      expectedGrowth: '6',
      notes: 'Annual vacation reserve',
    },
  })
  sample.expenses.estimatedMonthlySurplusDeficit = '239000'

  // Section 4: Assets (in-progress fictional sample)
  sample.assets.rows = patchRows(sample.assets.rows, {
    'asset-1': {
      owner: 'Claire',
      currentValue: '420000',
      purchaseValue: '420000',
      assetClass: 'Cash',
      notes: 'Sample operating account',
    },
    'asset-3': {
      owner: 'Joint',
      currentValue: '800000',
      purchaseValue: '750000',
      dateOfPurchase: '2024-03-10',
      assetClass: 'Fixed Income',
      notes: 'Emergency FD ladder (sample)',
    },
    'asset-7': {
      owner: 'Claire',
      currentValue: '2450000',
      purchaseValue: '1900000',
      dateOfPurchase: '2021-07-01',
      assetClass: 'Equity',
      notes: 'Diversified equity funds (sample)',
    },
    'asset-18': {
      owner: 'Joint',
      currentValue: '12500000',
      purchaseValue: '9800000',
      dateOfPurchase: '2020-02-15',
      assetClass: 'Real Estate',
      notes: 'Primary apartment (fictional)',
    },
  })

  // Section 5: Liabilities (partial fictional sample)
  sample.liabilities.rows = patchRows(sample.liabilities.rows, {
    'liab-1': {
      lender: 'Sample Home Bank',
      outstandingBalance: '4200000',
      emi: '48000',
      interestRate: '8.5',
      remainingTenure: '156',
      loanStartDate: '2020-03-01',
      notes: 'Primary residence loan (sample)',
    },
  })

  return sample
}

export const EMPTY_ANSWERS_TEMPLATE = buildEmptyAnswersTemplate()
export const INITIAL_SAMPLE_ANSWERS = buildInitialSampleAnswers()

export const INITIAL_SAVED_ACTIVITY = [
  {
    id: 'act-1',
    sectionId: 'assets',
    sectionTitle: 'ASSETS',
    action: 'Saved draft progress',
    timestamp: '2026-12-23T15:40:00.000Z',
  },
  {
    id: 'act-2',
    sectionId: 'expenses',
    sectionTitle: 'EXPENSES  (Monthly, ₹)',
    action: 'Marked section complete',
    timestamp: '2026-12-22T18:15:00.000Z',
  },
  {
    id: 'act-3',
    sectionId: 'income',
    sectionTitle: 'INCOME  (Monthly, ₹)',
    action: 'Marked section complete',
    timestamp: '2026-12-21T11:05:00.000Z',
  },
  {
    id: 'act-4',
    sectionId: 'personal-profile',
    sectionTitle: 'Personal Profile',
    action: 'Marked section complete',
    timestamp: '2026-12-20T09:30:00.000Z',
  },
]
