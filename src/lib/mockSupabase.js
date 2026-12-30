// Frontend-only mock data store replacing Supabase for prototype demonstration.
// Stores state in memory + localStorage. Makes zero network/backend requests.

import { CHECKLIST_SECTIONS } from '../data/checklistSections'

const STORE_KEY = 'fintelyx_mock_db_v2'

export const DEMO_ACCOUNTS = [
  {
    id: '00000000-0000-0000-0000-000000000001',
    email: 'admin@fintelyx.demo',
    password: 'AdminDemo@2026',
    full_name: 'Ananya Sharma',
    role: 'admin',
  },
  {
    id: '00000000-0000-0000-0000-000000000003',
    email: 'claire.vance@fintelyx.demo',
    password: 'DemoPass@2026',
    full_name: 'Claire Vance',
    role: 'client',
  },
]

function makeId(prefix = 'id') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function buildInitialDb() {
  const now = new Date()
  const hoursAgo = (h) => new Date(now.getTime() - h * 3600 * 1000).toISOString()

  const profiles = [
    ...DEMO_ACCOUNTS.map((a) => ({
      id: a.id,
      full_name: a.full_name,
      role: a.role,
      created_at: hoursAgo(720),
      updated_at: hoursAgo(48),
    })),
    {
      id: '00000000-0000-0000-0000-000000000002',
      full_name: 'Rohan Kulkarni',
      role: 'adviser',
      created_at: hoursAgo(720),
      updated_at: hoursAgo(48),
    },
  ]

  const client_profiles = [
    {
      id: 'client-claire-vance',
      user_id: '00000000-0000-0000-0000-000000000003',
      full_name: 'Claire Vance',
      email: 'claire.vance@fintelyx.demo',
      phone: '+91 98000 01482',
      status: 'in_progress',
      completion: 0,
      created_by: '00000000-0000-0000-0000-000000000002',
      created_at: hoursAgo(240),
      updated_at: hoursAgo(6),
      last_activity_at: hoursAgo(6),
    },
    {
      id: 'client-arjun-mehta',
      user_id: null,
      full_name: 'Arjun Mehta',
      email: 'arjun.mehta@fintelyx.demo',
      phone: '+91 98000 02110',
      status: 'complete',
      completion: 100,
      created_by: '00000000-0000-0000-0000-000000000002',
      created_at: hoursAgo(360),
      updated_at: hoursAgo(18),
      last_activity_at: hoursAgo(18),
    },
    {
      id: 'client-neha-kapoor',
      user_id: null,
      full_name: 'Neha Kapoor',
      email: 'neha.kapoor@fintelyx.demo',
      phone: '+91 98000 03405',
      status: 'in_progress',
      completion: 50,
      created_by: '00000000-0000-0000-0000-000000000001',
      created_at: hoursAgo(180),
      updated_at: hoursAgo(12),
      last_activity_at: hoursAgo(12),
    },
    {
      id: 'client-vikram-iyer',
      user_id: null,
      full_name: 'Vikram Iyer',
      email: 'vikram.iyer@fintelyx.demo',
      phone: '+91 98000 04892',
      status: 'pending',
      completion: 0,
      created_by: '00000000-0000-0000-0000-000000000001',
      created_at: hoursAgo(72),
      updated_at: hoursAgo(72),
      last_activity_at: hoursAgo(72),
    },
    {
      id: 'client-priya-nair',
      user_id: null,
      full_name: 'Priya Nair',
      email: 'priya.nair@fintelyx.demo',
      phone: '+91 98000 05731',
      status: 'complete',
      completion: 100,
      created_by: '00000000-0000-0000-0000-000000000002',
      created_at: hoursAgo(420),
      updated_at: hoursAgo(30),
      last_activity_at: hoursAgo(30),
    },
  ]

  const adviser_client_assignments = [
    { adviser_id: '00000000-0000-0000-0000-000000000002', client_id: 'client-claire-vance', assigned_at: hoursAgo(240) },
    { adviser_id: '00000000-0000-0000-0000-000000000002', client_id: 'client-arjun-mehta', assigned_at: hoursAgo(360) },
    { adviser_id: '00000000-0000-0000-0000-000000000001', client_id: 'client-neha-kapoor', assigned_at: hoursAgo(180) },
    { adviser_id: '00000000-0000-0000-0000-000000000001', client_id: 'client-vikram-iyer', assigned_at: hoursAgo(72) },
    { adviser_id: '00000000-0000-0000-0000-000000000002', client_id: 'client-priya-nair', assigned_at: hoursAgo(420) },
  ]

  const financial_checklist_sections = CHECKLIST_SECTIONS.map((s) => ({
    id: `section-${s.section_number}`,
    section_number: s.section_number,
    title: s.title,
    form_schema: s.form_schema,
    is_published: s.is_published ?? true,
    created_at: hoursAgo(720),
    updated_at: hoursAgo(120),
  }))

  const client_financial_responses = [
    {
      id: 'resp-claire-1',
      client_id: 'client-claire-vance',
      section_id: 'section-1',
      answers: {
        meta: { client_name: 'Claire Vance', date: '2026-12-20', adviser: 'Rohan Kulkarni', review_date: '2027-06-20' },
        rows: [
          {
            id: 'pp-default-1',
            is_fixed: true,
            name: 'Claire Vance',
            date_of_birth: '1989-04-16',
            relationship: 'Self',
            occupation: 'Product Design Director',
            pan_aadhaar: 'DEMO-PAN-0001X',
            mobile: '+91 98000 01482',
            email: 'claire.vance@fintelyx.demo',
            resident_status: 'Resident',
          },
        ],
      },
      status: 'draft',
      saved_at: hoursAgo(6),
      submitted_at: null,
    },
    {
      id: 'resp-arjun-1',
      client_id: 'client-arjun-mehta',
      section_id: 'section-1',
      answers: { name: 'Arjun Mehta', resident_status: 'Resident', email: 'arjun.mehta@fintelyx.demo' },
      status: 'submitted',
      saved_at: hoursAgo(19),
      submitted_at: hoursAgo(18),
    },
    {
      id: 'resp-arjun-10',
      client_id: 'client-arjun-mehta',
      section_id: 'section-10',
      answers: { risk_tolerance: 'Moderate', investment_horizon: '5–10 years', liquidity_preference: 'Medium' },
      status: 'submitted',
      saved_at: hoursAgo(19),
      submitted_at: hoursAgo(18),
    },
    {
      id: 'resp-priya-1',
      client_id: 'client-priya-nair',
      section_id: 'section-1',
      answers: { name: 'Priya Nair', resident_status: 'Resident', email: 'priya.nair@fintelyx.demo' },
      status: 'submitted',
      saved_at: hoursAgo(31),
      submitted_at: hoursAgo(30),
    },
    {
      id: 'resp-neha-2',
      client_id: 'client-neha-kapoor',
      section_id: 'section-2',
      answers: { income_source: 'Salary / Wages', self_gross: 185000, net_approx: 140000 },
      status: 'submitted',
      saved_at: hoursAgo(13),
      submitted_at: hoursAgo(12),
    },
  ]

  const submission_records = client_financial_responses
    .filter((r) => r.status === 'submitted')
    .map((r) => ({
      id: `sub-${r.id}`,
      client_id: r.client_id,
      section_id: r.section_id,
      response_id: r.id,
      submitted_by: r.client_id === 'client-claire-vance' ? '00000000-0000-0000-0000-000000000003' : '00000000-0000-0000-0000-000000000002',
      snapshot: r.answers,
      submitted_at: r.submitted_at,
    }))

  const activity_logs = [
    {
      id: 'log-1',
      actor_id: '00000000-0000-0000-0000-000000000003',
      client_id: 'client-claire-vance',
      action: 'draft_saved',
      details: { section_id: 'section-1' },
      created_at: hoursAgo(6),
    },
    {
      id: 'log-2',
      actor_id: '00000000-0000-0000-0000-000000000002',
      client_id: 'client-neha-kapoor',
      action: 'section_submitted',
      details: { section_id: 'section-2' },
      created_at: hoursAgo(12),
    },
    {
      id: 'log-3',
      actor_id: '00000000-0000-0000-0000-000000000002',
      client_id: 'client-arjun-mehta',
      action: 'section_submitted',
      details: { section_id: 'section-10' },
      created_at: hoursAgo(18),
    },
    {
      id: 'log-4',
      actor_id: '00000000-0000-0000-0000-000000000002',
      client_id: 'client-priya-nair',
      action: 'section_submitted',
      details: { section_id: 'section-1' },
      created_at: hoursAgo(30),
    },
    {
      id: 'log-5',
      actor_id: '00000000-0000-0000-0000-000000000001',
      client_id: 'client-vikram-iyer',
      action: 'client_created',
      details: {},
      created_at: hoursAgo(72),
    },
  ]

  return {
    profiles,
    client_profiles,
    adviser_client_assignments,
    financial_checklist_sections,
    client_financial_responses,
    submission_records,
    activity_logs,
    client_checklist_configs: [],
    global_checklist_configs: [],
  }
}

function loadDb() {
  try {
    const raw = window.localStorage.getItem(STORE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && Array.isArray(parsed.profiles) && Array.isArray(parsed.client_profiles)) {
        if (!Array.isArray(parsed.client_checklist_configs)) {
          parsed.client_checklist_configs = []
        }
        if (!Array.isArray(parsed.global_checklist_configs)) {
          parsed.global_checklist_configs = []
        }
        if (Array.isArray(parsed.activity_logs)) {
          const orphanIdx = parsed.activity_logs.findIndex(
            (log) =>
              log &&
              log.id === 'log-1798542344907-4734d9' &&
              log.action === 'client_created' &&
              log.client_id === 'client-1798542344907-rdikd1'
          )
          let backfilled = false
          if (orphanIdx >= 0) {
            parsed.activity_logs = parsed.activity_logs.filter((_, i) => i !== orphanIdx)
            backfilled = true
          }
          const clientById = new Map(parsed.client_profiles.map((cp) => [cp.id, cp]))
          parsed.activity_logs = parsed.activity_logs.map((log) => {
            if (!log || !log.client_id) return log
            const cp = clientById.get(log.client_id)
            if (!cp) return log
            const existingDetails =
              log.details && typeof log.details === 'object' ? log.details : {}
            const needsName = !existingDetails.client_name && Boolean(cp.full_name)
            const needsEmail = !existingDetails.client_email && Boolean(cp.email)
            if (!needsName && !needsEmail) return log
            backfilled = true
            return {
              ...log,
              details: {
                ...existingDetails,
                ...(needsName ? { client_name: cp.full_name } : {}),
                ...(needsEmail ? { client_email: cp.email } : {}),
              },
            }
          })
          if (backfilled) {
            saveDb(parsed)
          }
        }
        // Keep client_profiles.completion and status strictly synced to current client_financial_responses
        if (Array.isArray(parsed.client_financial_responses) && Array.isArray(parsed.financial_checklist_sections)) {
          const totalSections = parsed.financial_checklist_sections.filter((s) => s.is_published).length
          let synced = false
          parsed.client_profiles = parsed.client_profiles.map((cp) => {
            const clientRows = parsed.client_financial_responses.filter((r) => r.client_id === cp.id)
            const submittedIds = new Set(
              clientRows.filter((r) => r.status === 'submitted').map((r) => r.section_id)
            )
            const completion = totalSections === 0 ? 0 : Math.round((submittedIds.size / totalSections) * 100)
            const nextStatus =
              totalSections > 0 && submittedIds.size === totalSections
                ? 'complete'
                : clientRows.length > 0
                  ? 'in_progress'
                  : 'pending'
            if (cp.completion !== completion || cp.status !== nextStatus) {
              synced = true
              return { ...cp, completion, status: nextStatus }
            }
            return cp
          })
          if (synced) {
            saveDb(parsed)
          }
        }
        return parsed
      }
    }
  } catch {
    // Fallback to fresh mock seed
  }
  const initial = buildInitialDb()
  saveDb(initial)
  return initial
}

function saveDb(db) {
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(db))
  } catch {
    // Ignore quota errors in demo mode
  }
}

function applyFilters(rows, filters) {
  return rows.filter((row) =>
    filters.every((fn) => fn(row))
  )
}

function createQueryBuilder(tableName) {
  const state = {
    op: 'select',
    payload: null,
    options: {},
    filters: [],
    orders: [],
    maxRows: null,
    singleMode: null,
  }

  const execute = () => {
    const db = loadDb()
    const table = Array.isArray(db[tableName]) ? db[tableName] : []
    const nowIso = new Date().toISOString()

    if (state.op === 'select') {
      let rows = applyFilters(table, state.filters).map((r) => ({ ...r }))
      for (const { col, ascending } of state.orders) {
        rows.sort((a, b) => {
          const av = a[col] ?? ''
          const bv = b[col] ?? ''
          if (av < bv) return ascending ? -1 : 1
          if (av > bv) return ascending ? 1 : -1
          return 0
        })
      }
      if (typeof state.maxRows === 'number') {
        rows = rows.slice(0, state.maxRows)
      }
      if (state.singleMode === 'maybeSingle') {
        return { data: rows[0] ?? null, error: null }
      }
      if (state.singleMode === 'single') {
        return rows[0]
          ? { data: rows[0], error: null }
          : { data: null, error: { message: 'Record not found.' } }
      }
      return { data: rows, error: null }
    }

    if (state.op === 'insert') {
      const items = Array.isArray(state.payload) ? state.payload : [state.payload]
      const inserted = items.map((item) => ({
        id: item.id || makeId(tableName.slice(0, 4)),
        created_at: item.created_at || nowIso,
        updated_at: item.updated_at || nowIso,
        ...item,
      }))
      db[tableName] = [...table, ...inserted]
      saveDb(db)
      return { data: inserted, error: null }
    }

    if (state.op === 'update') {
      const updated = []
      db[tableName] = table.map((row) => {
        if (state.filters.every((fn) => fn(row))) {
          const next = { ...row, ...state.payload, updated_at: nowIso }
          updated.push(next)
          return next
        }
        return row
      })
      saveDb(db)
      return { data: updated, error: null }
    }

    if (state.op === 'upsert') {
      const items = Array.isArray(state.payload) ? state.payload : [state.payload]
      const conflictCols = state.options?.onConflict
        ? state.options.onConflict.split(',').map((c) => c.trim())
        : ['id']
      const nextTable = [...table]
      const result = []

      const pendingSideEffects = []

      for (const item of items) {
        const idx = nextTable.findIndex((row) =>
          conflictCols.every((col) => row[col] !== undefined && row[col] === item[col])
        )
        if (idx >= 0) {
          const prev = nextTable[idx]
          // Prevent stale draft data from overwriting an already submitted response
          if (
            tableName === 'client_financial_responses' &&
            prev.status === 'submitted' &&
            item.status === 'draft' &&
            !item.allowOverwriteSubmitted
          ) {
            result.push(prev)
            continue
          }
          const { allowOverwriteSubmitted: _allowOverwrite, ...cleanItem } = item
          const merged = {
            ...prev,
            ...cleanItem,
            submitted_at:
              cleanItem.status === 'submitted'
                ? prev.submitted_at || nowIso
                : cleanItem.status === 'draft'
                  ? null
                  : prev.submitted_at,
          }
          nextTable[idx] = merged
          result.push(merged)

          if (tableName === 'client_financial_responses' && item.status === 'submitted' && prev.status !== 'submitted') {
            pendingSideEffects.push(merged)
          }
        } else {
          const created = {
            id: item.id || makeId(tableName.slice(0, 4)),
            created_at: nowIso,
            updated_at: nowIso,
            submitted_at: item.status === 'submitted' ? nowIso : null,
            ...item,
          }
          nextTable.push(created)
          result.push(created)

          if (tableName === 'client_financial_responses' && created.status === 'submitted') {
            pendingSideEffects.push(created)
          }
        }
      }

      db[tableName] = nextTable
      for (const row of pendingSideEffects) {
        recordSubmissionSideEffects(db, row, nowIso)
      }
      if (tableName === 'client_financial_responses') {
        const affectedClientIds = new Set(result.map((r) => r.client_id).filter(Boolean))
        const totalSections = (db.financial_checklist_sections || []).filter((s) => s.is_published).length
        for (const cid of affectedClientIds) {
          const clientRows = (db.client_financial_responses || []).filter((r) => r.client_id === cid)
          const submittedIds = new Set(
            clientRows.filter((r) => r.status === 'submitted').map((r) => r.section_id)
          )
          const completedIds = new Set(
            clientRows
              .filter((r) => r.status === 'submitted')
              .map((r) => r.section_id)
          )
          const completion = totalSections === 0 ? 0 : Math.round((completedIds.size / totalSections) * 100)
          const nextStatus =
            totalSections > 0 && submittedIds.size === totalSections
              ? 'complete'
              : clientRows.length > 0
                ? 'in_progress'
                : 'pending'
          db.client_profiles = (db.client_profiles || []).map((cp) =>
            cp.id === cid
              ? { ...cp, completion, status: nextStatus, last_activity_at: nowIso, updated_at: nowIso }
              : cp
          )
        }
      }
      saveDb(db)
      return { data: result, error: null }
    }

    if (state.op === 'delete') {
      const removedRows = table.filter((row) => state.filters.every((fn) => fn(row)))
      db[tableName] = table.filter((row) => !state.filters.every((fn) => fn(row)))
      if (tableName === 'client_profiles' && removedRows.length > 0) {
        const removedIds = new Set(removedRows.map((r) => r.id).filter(Boolean))
        if (removedIds.size > 0 && Array.isArray(db.adviser_client_assignments)) {
          db.adviser_client_assignments = db.adviser_client_assignments.filter(
            (a) => !removedIds.has(a.client_id)
          )
        }
      }
      if (tableName === 'profiles' && removedRows.length > 0) {
        const removedAdviserIds = new Set(
          removedRows.filter((r) => r.role === 'adviser' && r.id).map((r) => r.id)
        )
        if (removedAdviserIds.size > 0 && Array.isArray(db.adviser_client_assignments)) {
          db.adviser_client_assignments = db.adviser_client_assignments.filter(
            (a) => !removedAdviserIds.has(a.adviser_id)
          )
        }
      }
      if (tableName === 'client_financial_responses' && removedRows.length > 0) {
        const affectedClientIds = new Set(removedRows.map((r) => r.client_id).filter(Boolean))
        const totalSections = (db.financial_checklist_sections || []).filter((s) => s.is_published).length
        for (const cid of affectedClientIds) {
          const clientRows = (db.client_financial_responses || []).filter((r) => r.client_id === cid)
          const submittedIds = new Set(
            clientRows.filter((r) => r.status === 'submitted').map((r) => r.section_id)
          )
          const completedIds = new Set(
            clientRows
              .filter((r) => r.status === 'submitted')
              .map((r) => r.section_id)
          )
          const completion = totalSections === 0 ? 0 : Math.round((completedIds.size / totalSections) * 100)
          const nextStatus =
            totalSections > 0 && submittedIds.size === totalSections
              ? 'complete'
              : clientRows.length > 0
                ? 'in_progress'
                : 'pending'
          db.client_profiles = (db.client_profiles || []).map((cp) =>
            cp.id === cid
              ? { ...cp, completion, status: nextStatus, last_activity_at: nowIso, updated_at: nowIso }
              : cp
          )
        }
      }
      saveDb(db)
      return { data: [], error: null }
    }

    return { data: [], error: null }
  }

  const builder = {
    select() {
      return builder
    },
    insert(payload) {
      state.op = 'insert'
      state.payload = payload
      return builder
    },
    update(payload) {
      state.op = 'update'
      state.payload = payload
      return builder
    },
    upsert(payload, options = {}) {
      state.op = 'upsert'
      state.payload = payload
      state.options = options
      return builder
    },
    delete() {
      state.op = 'delete'
      return builder
    },
    eq(col, val) {
      state.filters.push((r) => r[col] === val)
      return builder
    },
    neq(col, val) {
      state.filters.push((r) => r[col] !== val)
      return builder
    },
    in(col, values) {
      state.filters.push((r) => Array.isArray(values) && values.includes(r[col]))
      return builder
    },
    order(col, { ascending = true } = {}) {
      state.orders.push({ col, ascending })
      return builder
    },
    limit(n) {
      state.maxRows = n
      return builder
    },
    maybeSingle() {
      state.singleMode = 'maybeSingle'
      return Promise.resolve(execute())
    },
    single() {
      state.singleMode = 'single'
      return Promise.resolve(execute())
    },
    then(onFulfilled, onRejected) {
      return Promise.resolve(execute()).then(onFulfilled, onRejected)
    },
  }

  return builder
}

function recordSubmissionSideEffects(db, responseRow, nowIso) {
  const clientRecord = (db.client_profiles || []).find((cp) => cp.id === responseRow.client_id)
  db.submission_records = [
    ...(db.submission_records || []),
    {
      id: makeId('sub'),
      client_id: responseRow.client_id,
      section_id: responseRow.section_id,
      response_id: responseRow.id,
      submitted_by: responseRow.client_id,
      snapshot: responseRow.answers || {},
      submitted_at: responseRow.submitted_at || nowIso,
    },
  ]
  db.activity_logs = [
    {
      id: makeId('log'),
      actor_id: '00000000-0000-0000-0000-000000000003',
      client_id: responseRow.client_id,
      action: 'section_submitted',
      details: {
        section_id: responseRow.section_id,
        ...(clientRecord?.full_name ? { client_name: clientRecord.full_name } : {}),
        ...(clientRecord?.email ? { client_email: clientRecord.email } : {}),
      },
      created_at: nowIso,
    },
    ...(db.activity_logs || []),
  ]
  const totalSections = (db.financial_checklist_sections || []).filter((s) => s.is_published).length
  const submittedIds = new Set(
    (db.client_financial_responses || [])
      .filter((r) => r.client_id === responseRow.client_id && r.status === 'submitted')
      .map((r) => r.section_id)
  )
  submittedIds.add(responseRow.section_id)
  const completion = totalSections === 0 ? 0 : Math.round((submittedIds.size * 100) / totalSections)
  db.client_profiles = (db.client_profiles || []).map((cp) =>
    cp.id === responseRow.client_id
      ? {
          ...cp,
          completion,
          status:
            totalSections > 0 && submittedIds.size === totalSections
              ? 'complete'
              : submittedIds.size > 0
                ? 'in_progress'
                : 'pending',
          last_activity_at: nowIso,
          updated_at: nowIso,
        }
      : cp
  )
}

export const mockSupabase = {
  from(tableName) {
    return createQueryBuilder(tableName)
  },
  async rpc(fnName, args = {}) {
    if (fnName === 'save_client_profile') {
      const db = loadDb()
      const nowIso = new Date().toISOString()
      let savedId = args.p_client_id

      if (!savedId) {
        savedId = makeId('client')
        db.client_profiles.push({
          id: savedId,
          user_id: null,
          full_name: String(args.p_full_name || '').trim(),
          email: String(args.p_email || '').trim().toLowerCase(),
          phone: String(args.p_phone || '').trim(),
          status: 'pending',
          completion: 0,
          created_by: args.p_adviser_id || '00000000-0000-0000-0000-000000000001',
          created_at: nowIso,
          updated_at: nowIso,
          last_activity_at: nowIso,
        })
        db.activity_logs.unshift({
          id: makeId('log'),
          actor_id: args.p_adviser_id || '00000000-0000-0000-0000-000000000001',
          client_id: savedId,
          action: 'client_created',
          details: {
            client_name: String(args.p_full_name || '').trim(),
            client_email: String(args.p_email || '').trim().toLowerCase(),
          },
          created_at: nowIso,
        })
      } else {
        const existingClient = db.client_profiles.find((c) => c.id === savedId)
        const updatedName = String(args.p_full_name || existingClient?.full_name || '').trim()
        const updatedEmail = String(args.p_email || existingClient?.email || '').trim().toLowerCase()
        db.client_profiles = db.client_profiles.map((c) =>
          c.id === savedId
            ? {
                ...c,
                full_name: updatedName,
                email: updatedEmail,
                phone: String(args.p_phone ?? c.phone).trim(),
                updated_at: nowIso,
              }
            : c
        )
        db.activity_logs.unshift({
          id: makeId('log'),
          actor_id: args.p_adviser_id || '00000000-0000-0000-0000-000000000001',
          client_id: savedId,
          action: 'client_profile_updated',
          details: {
            client_name: updatedName,
            client_email: updatedEmail,
          },
          created_at: nowIso,
        })
      }

      if (args.p_adviser_id) {
        const exists = db.adviser_client_assignments.some(
          (a) => a.adviser_id === args.p_adviser_id && a.client_id === savedId
        )
        if (!exists) {
          db.adviser_client_assignments.push({
            adviser_id: args.p_adviser_id,
            client_id: savedId,
            assigned_at: nowIso,
          })
        }
      }

      saveDb(db)
      return { data: savedId, error: null }
    }
    return { data: null, error: null }
  },
  auth: {
    async getSession() {
      return { data: { session: null }, error: null }
    },
    onAuthStateChange() {
      return { data: { subscription: { unsubscribe() {} } } }
    },
    async signInWithPassword() {
      return { data: null, error: null }
    },
    async signInWithOAuth() {
      return { data: null, error: null }
    },
    async signUp() {
      return { data: null, error: null }
    },
    async resetPasswordForEmail() {
      return { data: null, error: null }
    },
    async signOut() {
      return { error: null }
    },
  },
}
