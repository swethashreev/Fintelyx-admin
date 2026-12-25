// Bidirectional mapper between Client Portal (camelCase / UI enum labels)
// and Admin Portal Supabase JSONB schema (snake_case / canonical enum labels).
//
// Preserves all 12 sections, tabular rows[], Section 1 meta header,
// Section 3 estimatedMonthlySurplusDeficit, and Section 12 disclosure_acknowledged.

const PRIORITY_TO_DB = {
  H: 'High',
  M: 'Medium',
  L: 'Low',
}

const PRIORITY_FROM_DB = {
  High: 'H',
  Medium: 'M',
  Low: 'L',
}

const HORIZON_TO_DB = {
  '< 1 yr': 'Less than 1 year',
  '1–3 yrs': '1–3 years',
  '3–5 yrs': '3–5 years',
  '5–10 yrs': '5–10 years',
  '10+ yrs': '10+ years',
}

const HORIZON_FROM_DB = {
  'Less than 1 year': '< 1 yr',
  '1–3 years': '1–3 yrs',
  '3–5 years': '3–5 yrs',
  '5–10 years': '5–10 yrs',
  '10+ years': '10+ yrs',
}

// Per-section row column mappings: [clientKey, dbKey]
const ROW_COLUMN_MAPS = {
  'personal-profile': [
    ['name', 'name'],
    ['dateOfBirth', 'date_of_birth'],
    ['relationship', 'relationship'],
    ['occupation', 'occupation'],
    ['panAadhaar', 'pan_aadhaar'],
    ['mobile', 'mobile'],
    ['email', 'email'],
    ['residentStatus', 'resident_status'],
  ],
  income: [
    ['source', 'income_source'],
    ['selfGross', 'self_gross'],
    ['spouseGross', 'spouse_gross'],
    ['taxRate', 'tax_rate'],
    ['netApprox', 'net_approx'],
    ['nature', 'nature'],
    ['frequency', 'frequency'],
    ['notes', 'notes'],
  ],
  expenses: [
    ['category', 'expense_category'],
    ['amount', 'amount'],
    ['fixedVariable', 'fixed_variable'],
    ['essentialDiscretionary', 'essential_discretionary'],
    ['expectedGrowth', 'expected_growth'],
    ['notes', 'notes'],
  ],
  assets: [
    ['description', 'asset_description'],
    ['owner', 'owner'],
    ['currentValue', 'current_value'],
    ['purchaseValue', 'purchase_value'],
    ['dateOfPurchase', 'date_of_purchase'],
    ['assetClass', 'asset_class'],
    ['liquidity', 'liquidity'],
    ['notes', 'notes'],
  ],
  liabilities: [
    ['description', 'liability_description'],
    ['lender', 'lender_bank'],
    ['outstandingBalance', 'outstanding_balance'],
    ['emi', 'emi'],
    ['interestRate', 'interest_rate'],
    ['remainingTenure', 'remaining_tenure'],
    ['loanStartDate', 'loan_start_date'],
    ['notes', 'notes'],
  ],
  'protection-insurance': [
    ['policyName', 'policy_name'],
    ['insurer', 'insurer'],
    ['type', 'type'],
    ['lifeAssured', 'life_assured'],
    ['sumAssured', 'sum_assured'],
    ['annualPremium', 'annual_premium'],
    ['policyTermExpiry', 'policy_term_expiry'],
    ['remarks', 'remarks'],
  ],
  'existing-investments': [
    ['name', 'security_name'],
    ['folioAccountNo', 'folio_account_no'],
    ['unitsQty', 'units_qty'],
    ['purchaseNavPrice', 'purchase_nav_price'],
    ['currentNavPrice', 'current_nav_price'],
    ['currentValue', 'current_value'],
    ['investmentDate', 'investment_date'],
    ['sipDetails', 'sip_details'],
  ],
  'tax-profile': [
    ['taxDetail', 'tax_detail'],
    ['self', 'self'],
    ['spouse', 'spouse'],
    ['notes', 'notes'],
  ],
  'financial-goals': [
    ['goal', 'goal_description'],
    ['targetAmountToday', 'target_amount_today'],
    ['timelineYears', 'timeline_years'],
    ['priority', 'priority'],
    ['inflationRate', 'inflation_rate'],
    ['futureValueRequired', 'future_value_required'],
    ['existingCorpus', 'existing_corpus'],
    ['monthlySipRequired', 'monthly_sip_required'],
  ],
}

// Per-section scalar field mappings: [clientKey, dbKey]
const SCALAR_FIELD_MAPS = {
  'risk-profiling': [
    ['riskTolerance', 'risk_tolerance'],
    ['investmentHorizon', 'investment_horizon'],
    ['pastInvestmentExperience', 'past_investment_experience'],
    ['reactionToDrop', 'reaction_to_drop'],
    ['liquidityPreference', 'liquidity_preference'],
    ['preferenceRegularIncome', 'regular_income_preference'],
    ['preferenceTaxEfficiency', 'tax_efficiency_preference'],
    ['comfortWithSip', 'sip_comfort'],
    ['esgInterest', 'esg_interest'],
    ['sectorRestrictions', 'sector_stock_restrictions'],
    ['nomineeUpdated', 'nominee_updated'],
  ],
  'estate-planning': [
    ['willDrafted', 'will_drafted'],
    ['nominationUpdated', 'nomination_updated'],
    ['powerOfAttorneyHufTrust', 'poa_huf_trust'],
    ['businessSuccessionPlan', 'business_succession_plan'],
    ['jointAccounts', 'joint_accounts'],
    ['existingAdviserCaLawyer', 'existing_advisers'],
    ['outstandingLitigation', 'outstanding_litigation'],
    ['overseasAssetsForeignIncome', 'overseas_assets'],
    ['fatcaCrsApplicable', 'fatca_crs'],
    ['kycStatus', 'kyc_status'],
    ['pendingClaims', 'pending_claims'],
    ['additionalNotes', 'additional_notes'],
  ],
  'important-disclosure': [
    ['disclosureAcknowledged', 'disclosure_acknowledged'],
    ['clientSignature', 'client_signature'],
    ['clientSignatureDate', 'client_signature_date'],
    ['fintelyxRepresentative', 'representative_signature'],
    ['representativeDate', 'representative_signature_date'],
  ],
}

function mapRowToDb(sectionId, row) {
  const pairs = ROW_COLUMN_MAPS[sectionId] || []
  const mapped = {}
  if (row.id !== undefined) mapped.id = row.id
  if (row.isFixed !== undefined) mapped.is_fixed = Boolean(row.isFixed)
  if (row.cellType !== undefined) mapped.cell_type = row.cellType
  if (row.cellOptions !== undefined) mapped.cell_options = row.cellOptions
  if (row.cellPlaceholder !== undefined) mapped.cell_placeholder = row.cellPlaceholder

  for (const [clientKey, dbKey] of pairs) {
    let val = row[clientKey] ?? ''
    if (sectionId === 'financial-goals' && clientKey === 'priority' && val) {
      val = PRIORITY_TO_DB[val] || val
    }
    mapped[dbKey] = val
  }
  return mapped
}

function mapRowFromDb(sectionId, row) {
  const pairs = ROW_COLUMN_MAPS[sectionId] || []
  const mapped = {}
  if (row.id !== undefined) mapped.id = row.id
  if (row.is_fixed !== undefined) mapped.isFixed = Boolean(row.is_fixed)
  else if (row.isFixed !== undefined) mapped.isFixed = Boolean(row.isFixed)
  if (row.cell_type !== undefined) mapped.cellType = row.cell_type
  if (row.cell_options !== undefined) mapped.cellOptions = row.cell_options
  if (row.cell_placeholder !== undefined) mapped.cellPlaceholder = row.cell_placeholder

  for (const [clientKey, dbKey] of pairs) {
    let val = row[dbKey] !== undefined ? row[dbKey] : row[clientKey] !== undefined ? row[clientKey] : ''
    if (sectionId === 'financial-goals' && clientKey === 'priority' && val) {
      val = PRIORITY_FROM_DB[val] || val
    }
    mapped[clientKey] = val
  }
  return mapped
}

export function toSupabaseAnswers(sectionId, sectionAnswers = {}, { isSubmitting = false } = {}) {
  const safe = sectionAnswers && typeof sectionAnswers === 'object' ? sectionAnswers : {}

  // Tabular sections (1–9)
  if (ROW_COLUMN_MAPS[sectionId]) {
    const payload = {
      rows: Array.isArray(safe.rows) ? safe.rows.map((row) => mapRowToDb(sectionId, row)) : [],
    }
    if (sectionId === 'personal-profile' && safe.meta) {
      payload.meta = {
        client_name: safe.meta.clientName ?? '',
        date: safe.meta.date ?? '',
        adviser: safe.meta.adviser ?? '',
        review_date: safe.meta.reviewDate ?? '',
      }
    }
    if (sectionId === 'expenses' && safe.estimatedMonthlySurplusDeficit !== undefined) {
      payload.estimated_monthly_surplus_deficit = safe.estimatedMonthlySurplusDeficit
    }
    return payload
  }

  // Scalar sections (10–12)
  const payload = {}
  const pairs = SCALAR_FIELD_MAPS[sectionId] || []
  for (const [clientKey, dbKey] of pairs) {
    let val = safe[clientKey] ?? ''
    if (sectionId === 'risk-profiling' && clientKey === 'investmentHorizon' && val) {
      val = HORIZON_TO_DB[val] || val
    }
    payload[dbKey] = val
  }

  if (sectionId === 'estate-planning') {
    const inPlace = safe.contingencyFundInPlace ?? ''
    const amount = safe.contingencyFundAmount ?? ''
    payload.contingency_fund_in_place = inPlace
    payload.contingency_fund_amount = amount
    payload.contingency_fund =
      inPlace === 'Yes' && amount
        ? `Yes – ₹${amount}`
        : inPlace === 'Yes'
          ? 'Yes'
          : inPlace === 'No'
            ? 'No'
            : ''
  }

  if (sectionId === 'important-disclosure') {
    payload.disclosure_acknowledged = isSubmitting ? true : Boolean(safe.disclosureAcknowledged ?? true)
  }

  return payload
}

export function fromSupabaseAnswers(sectionId, dbAnswers = {}) {
  const safe = dbAnswers && typeof dbAnswers === 'object' ? dbAnswers : {}

  // Tabular sections (1–9)
  if (ROW_COLUMN_MAPS[sectionId]) {
    const result = {}
    if (Array.isArray(safe.rows)) {
      result.rows = safe.rows.map((row) => mapRowFromDb(sectionId, row))
    }
    if (sectionId === 'personal-profile' && safe.meta) {
      result.meta = {
        clientName: safe.meta.client_name ?? safe.meta.clientName ?? '',
        date: safe.meta.date ?? '',
        adviser: safe.meta.adviser ?? '',
        reviewDate: safe.meta.review_date ?? safe.meta.reviewDate ?? '',
      }
    }
    if (sectionId === 'expenses' && safe.estimated_monthly_surplus_deficit !== undefined) {
      result.estimatedMonthlySurplusDeficit = safe.estimated_monthly_surplus_deficit
    }
    return result
  }

  // Scalar sections (10–12)
  const result = {}
  const pairs = SCALAR_FIELD_MAPS[sectionId] || []
  for (const [clientKey, dbKey] of pairs) {
    let val = safe[dbKey] !== undefined ? safe[dbKey] : safe[clientKey] !== undefined ? safe[clientKey] : ''
    if (sectionId === 'risk-profiling' && clientKey === 'investmentHorizon' && val) {
      val = HORIZON_FROM_DB[val] || val
    }
    result[clientKey] = val
  }

  if (sectionId === 'estate-planning') {
    if (safe.contingency_fund_in_place !== undefined) {
      result.contingencyFundInPlace = safe.contingency_fund_in_place
    }
    if (safe.contingency_fund_amount !== undefined) {
      result.contingencyFundAmount = safe.contingency_fund_amount
    }
    if (
      result.contingencyFundInPlace === undefined &&
      typeof safe.contingency_fund === 'string' &&
      safe.contingency_fund.trim() !== ''
    ) {
      const raw = safe.contingency_fund.trim()
      if (raw.toLowerCase().startsWith('yes')) {
        result.contingencyFundInPlace = 'Yes'
        const numMatch = raw.replace(/,/g, '').match(/(\d+(?:\.\d+)?)/)
        result.contingencyFundAmount = numMatch ? numMatch[1] : ''
      } else if (raw.toLowerCase().startsWith('no')) {
        result.contingencyFundInPlace = 'No'
        result.contingencyFundAmount = ''
      }
    }
  }

  if (sectionId === 'important-disclosure') {
    result.disclosureAcknowledged = Boolean(safe.disclosure_acknowledged ?? safe.disclosureAcknowledged)
  }

  return result
}
