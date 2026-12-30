import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useAuth } from './AuthContext'
import { supabase } from '../lib/supabase'
import { fromSupabaseAnswers, toSupabaseAnswers } from '../lib/clientDataMapper'
import {
  DEMO_CLIENT_PROFILE,
  EMPTY_ANSWERS_TEMPLATE,
  INITIAL_SAMPLE_ANSWERS,
  INITIAL_SAVED_ACTIVITY,
} from '../data/client/demoClientData'
import {
  QUESTIONNAIRE_SECTIONS,
  calculateFinancialTotals,
  createEmptyRowFromTable,
  getSectionById,
  getSectionStatus,
  validateSection,
} from '../data/client/questionnaireSchema'

function clone(obj) {
  return JSON.parse(JSON.stringify(obj))
}

function syncPrimaryProfileFields(personalProfile = {}) {
  const rows = Array.isArray(personalProfile.rows) ? personalProfile.rows : []
  const selfRow = rows.find(
    (row) => row?.relationship && String(row.relationship).trim().toLowerCase() === 'self'
  )
  const firstNamedRow = rows.find((row) => row?.name && String(row.name).trim() !== '')
  const primaryRow = selfRow || firstNamedRow || null

  return {
    ...personalProfile,
    fullName: primaryRow?.name?.trim() || personalProfile.meta?.clientName?.trim() || '',
    email: primaryRow?.email?.trim() || '',
    phone: primaryRow?.mobile?.trim() || '',
  }
}

function normalizeAnswers(rawAnswers) {
  const base = clone(EMPTY_ANSWERS_TEMPLATE)
  if (!rawAnswers || typeof rawAnswers !== 'object') return base

  const merged = { ...base }
  for (const section of QUESTIONNAIRE_SECTIONS) {
    const incoming = rawAnswers[section.id]
    if (!incoming || typeof incoming !== 'object') continue
    merged[section.id] = {
      ...base[section.id],
      ...incoming,
    }
    if (section.includeMetaHeader) {
      merged[section.id].meta = {
        ...base[section.id].meta,
        ...(incoming.meta || {}),
      }
    }
    if (section.table && Array.isArray(incoming[section.table.key])) {
      merged[section.id][section.table.key] = incoming[section.table.key]
    }
  }
  merged['personal-profile'] = syncPrimaryProfileFields(merged['personal-profile'])
  return merged
}

const ClientPortalContext = createContext(null)

export function ClientPortalProvider({ children }) {
  const { user: authUser, profile, clientProfile, isClient, signOut, refreshProfile } = useAuth()

  const user = useMemo(() => {
    if (!authUser) return null
    return {
      ...DEMO_CLIENT_PROFILE,
      id: authUser.id,
      clientId: clientProfile?.id || null,
      fullName: clientProfile?.full_name || profile?.full_name || '',
      email: clientProfile?.email || authUser.email || '',
      phone: clientProfile?.phone || '',
      role: profile?.role || 'client',
      status: clientProfile?.status || 'pending',
      completion: clientProfile?.completion ?? 0,
    }
  }, [authUser, profile, clientProfile])

  const [sectionIdMap, setSectionIdMap] = useState({})
  const [sectionDbStatus, setSectionDbStatus] = useState({})
  const [hiddenFieldsBySection, setHiddenFieldsBySection] = useState({})
  const [answers, setAnswers] = useState(() => normalizeAnswers(clone(EMPTY_ANSWERS_TEMPLATE)))
  const [completedSections, setCompletedSections] = useState({})
  const [recentActivity, setRecentActivity] = useState([])
  const [submission, setSubmission] = useState(null)
  const [dataLoading, setDataLoading] = useState(false)
  const [dataError, setDataError] = useState(null)
  const [savingSectionId, setSavingSectionId] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const clientId = clientProfile?.id ?? null

  const loadClientPortalData = useCallback(async () => {
    if (!supabase || !authUser || !isClient || !clientId) {
      setDataLoading(false)
      return
    }

    setDataLoading(true)
    setDataError(null)

    try {
      const [sectionsRes, responsesRes, activityRes, configsRes] = await Promise.all([
        supabase
          .from('financial_checklist_sections')
          .select('id, section_number, title, is_published')
          .order('section_number', { ascending: true }),
        supabase
          .from('client_financial_responses')
          .select('id, section_id, answers, status, is_complete, saved_at, submitted_at')
          .eq('client_id', clientId),
        supabase
          .from('activity_logs')
          .select('id, action, details, created_at')
          .eq('client_id', clientId)
          .order('created_at', { ascending: false })
          .limit(12),
        supabase
          .from('global_checklist_configs')
          .select('section_id, hidden_fields'),
      ])

      if (sectionsRes.error) throw sectionsRes.error
      if (responsesRes.error) throw responsesRes.error

      const dbSections = sectionsRes.data || []
      const numToSection = new Map(QUESTIONNAIRE_SECTIONS.map((s) => [s.number, s]))
      const uuidToSectionId = {}
      const idMap = {}

      for (const row of dbSections) {
        const local = numToSection.get(Number(row.section_number))
        if (local) {
          idMap[local.id] = row.id
          uuidToSectionId[row.id] = local.id
        }
      }
      setSectionIdMap(idMap)

      const hiddenMap = {}
      if (!configsRes.error && Array.isArray(configsRes.data)) {
        for (const cfg of configsRes.data) {
          const localId = uuidToSectionId[cfg.section_id]
          if (localId && Array.isArray(cfg.hidden_fields)) {
            hiddenMap[localId] = cfg.hidden_fields
          }
        }
      }
      setHiddenFieldsBySection(hiddenMap)

      const loadedRaw = {}
      const dbStatusMap = {}
      const completedMap = {}
      let latestSubmittedAt = null

      for (const resp of responsesRes.data || []) {
        const localId = uuidToSectionId[resp.section_id]
        if (!localId) continue
        loadedRaw[localId] = fromSupabaseAnswers(localId, resp.answers || {})
        dbStatusMap[localId] = resp.status
        if (resp.status === 'submitted') {
          completedMap[localId] = true
          if (!latestSubmittedAt || new Date(resp.submitted_at) > new Date(latestSubmittedAt)) {
            latestSubmittedAt = resp.submitted_at
          }
        }
      }

      setAnswers(normalizeAnswers(loadedRaw))
      setSectionDbStatus(dbStatusMap)
      setCompletedSections(completedMap)

      const allSubmitted =
        QUESTIONNAIRE_SECTIONS.length > 0 &&
        QUESTIONNAIRE_SECTIONS.every((s) => dbStatusMap[s.id] === 'submitted')

      if (allSubmitted && latestSubmittedAt) {
        setSubmission({
          referenceId: `FX-${String(clientId).slice(0, 8).toUpperCase()}`,
          submittedAt: latestSubmittedAt,
          clientName: clientProfile?.full_name || profile?.full_name || '',
          clientEmail: clientProfile?.email || authUser.email || '',
          totalSections: QUESTIONNAIRE_SECTIONS.length,
        })
      } else {
        setSubmission(null)
      }

      if (!activityRes.error && Array.isArray(activityRes.data)) {
        setRecentActivity(
          activityRes.data.map((entry) => {
            const secLocalId = entry.details?.section_id
              ? uuidToSectionId[entry.details.section_id]
              : null
            const section = secLocalId ? getSectionById(secLocalId) : null
            return {
              id: entry.id,
              sectionId: secLocalId || 'personal-profile',
              sectionTitle: section ? section.shortTitle || section.title : 'Questionnaire',
              action: entry.action.replace(/_/g, ' '),
              timestamp: entry.created_at,
            }
          })
        )
      }
    } catch (err) {
      setDataError(err?.message || 'Unable to load questionnaire data from Supabase.')
    } finally {
      setDataLoading(false)
    }
  }, [authUser, isClient, clientId, clientProfile?.full_name, clientProfile?.email, profile?.full_name])

  useEffect(() => {
    if (authUser && isClient && clientId) {
      loadClientPortalData()
    }
  }, [authUser, isClient, clientId, loadClientPortalData])

  const logout = useCallback(async () => {
    await signOut()
  }, [signOut])

  const isSectionLocked = useCallback(
    (sectionId) => sectionDbStatus[sectionId] === 'submitted',
    [sectionDbStatus]
  )

  const isFieldHidden = useCallback(
    (sectionId, fieldKey) => {
      if (!sectionId || !fieldKey) return false
      const list = hiddenFieldsBySection[sectionId]
      if (!Array.isArray(list) || list.length === 0) return false
      const toSnake = (s) => String(s).replace(/([A-Z])/g, '_$1').toLowerCase()
      const target = toSnake(fieldKey)
      return list.some((k) => k === fieldKey || toSnake(k) === target)
    },
    [hiddenFieldsBySection]
  )

  const resetSection = useCallback(
    async (sectionId) => {
      if (!sectionId) return { ok: false, error: 'Missing section ID.' }
      const dbSectionId = sectionIdMap[sectionId]
      setSavingSectionId(sectionId)
      setDataError(null)
      try {
        if (supabase && clientId && dbSectionId) {
          const [respDel, subDel] = await Promise.all([
            supabase
              .from('client_financial_responses')
              .delete()
              .eq('client_id', clientId)
              .eq('section_id', dbSectionId),
            supabase
              .from('submission_records')
              .delete()
              .eq('client_id', clientId)
              .eq('section_id', dbSectionId),
          ])
          if (respDel.error) throw respDel.error
          if (subDel.error) throw subDel.error
        }

        const emptyTemplate = clone(EMPTY_ANSWERS_TEMPLATE[sectionId] || {})
        setAnswers((prev) => ({
          ...prev,
          [sectionId]:
            sectionId === 'personal-profile'
              ? syncPrimaryProfileFields(emptyTemplate)
              : emptyTemplate,
        }))
        setCompletedSections((prev) => {
          const next = { ...prev }
          delete next[sectionId]
          return next
        })
        setSectionDbStatus((prev) => {
          const next = { ...prev }
          delete next[sectionId]
          return next
        })
        setSubmission(null)
        await refreshProfile?.()
        return { ok: true }
      } catch (err) {
        const msg = err?.message || 'Unable to reset section.'
        setDataError(msg)
        return { ok: false, error: msg }
      } finally {
        setSavingSectionId(null)
      }
    },
    [clientId, sectionIdMap, refreshProfile]
  )

  const updateField = useCallback(
    (sectionId, fieldName, value) => {
      if (sectionDbStatus[sectionId] === 'submitted') return
      setAnswers((prev) => {
        const updatedSection = {
          ...(prev[sectionId] || {}),
          [fieldName]: value,
        }
        return {
          ...prev,
          [sectionId]:
            sectionId === 'personal-profile'
              ? syncPrimaryProfileFields(updatedSection)
              : updatedSection,
        }
      })
    },
    [sectionDbStatus]
  )

  const updateMetaField = useCallback(
    (sectionId, metaKey, value) => {
      if (sectionDbStatus[sectionId] === 'submitted') return
      setAnswers((prev) => {
        const current = prev[sectionId] || {}
        const updatedSection = {
          ...current,
          meta: {
            ...(current.meta || {}),
            [metaKey]: value,
          },
        }
        return {
          ...prev,
          [sectionId]:
            sectionId === 'personal-profile'
              ? syncPrimaryProfileFields(updatedSection)
              : updatedSection,
        }
      })
    },
    [sectionDbStatus]
  )

  const updateTableCell = useCallback(
    (sectionId, tableKey, rowId, columnKey, value) => {
      if (sectionDbStatus[sectionId] === 'submitted') return
      setAnswers((prev) => {
        const current = prev[sectionId] || {}
        const rows = Array.isArray(current[tableKey]) ? current[tableKey] : []
        const nextRows = rows.map((row) =>
          row.id === rowId ? { ...row, [columnKey]: value } : row
        )
        const updatedSection = {
          ...current,
          [tableKey]: nextRows,
        }
        return {
          ...prev,
          [sectionId]:
            sectionId === 'personal-profile'
              ? syncPrimaryProfileFields(updatedSection)
              : updatedSection,
        }
      })
    },
    [sectionDbStatus]
  )

  const addTableRow = useCallback(
    (sectionId) => {
      if (sectionDbStatus[sectionId] === 'submitted') return
      const section = getSectionById(sectionId)
      if (!section?.table) return
      const { key, rowPrefix = 'custom' } = section.table
      const newRow = createEmptyRowFromTable(
        section.table,
        `${rowPrefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
      )
      setAnswers((prev) => {
        const current = prev[sectionId] || {}
        const rows = Array.isArray(current[key]) ? current[key] : []
        return {
          ...prev,
          [sectionId]: {
            ...current,
            [key]: [...rows, newRow],
          },
        }
      })
    },
    [sectionDbStatus]
  )

  const removeTableRow = useCallback(
    (sectionId, tableKey, rowId) => {
      if (sectionDbStatus[sectionId] === 'submitted') return
      setAnswers((prev) => {
        const current = prev[sectionId] || {}
        const rows = Array.isArray(current[tableKey]) ? current[tableKey] : []
        const nextRows = rows.filter((row) => row.id !== rowId || row.isFixed === true)
        const updatedSection = {
          ...current,
          [tableKey]: nextRows,
        }
        return {
          ...prev,
          [sectionId]:
            sectionId === 'personal-profile'
              ? syncPrimaryProfileFields(updatedSection)
              : updatedSection,
        }
      })
    },
    [sectionDbStatus]
  )

  const saveSectionDraft = useCallback(
    async (sectionId, { isComplete } = {}) => {
      if (!supabase || !clientId) {
        setDataError('No linked client profile found for this account.')
        return { error: new Error('No linked client profile found.') }
      }
      if (sectionDbStatus[sectionId] === 'submitted') {
        return { error: new Error('Submitted sections are locked and cannot be edited.') }
      }
      const dbSectionId = sectionIdMap[sectionId]
      if (!dbSectionId) {
        return { error: new Error('Checklist section mapping not found in Supabase.') }
      }

      setSavingSectionId(sectionId)
      setDataError(null)

      const payload = toSupabaseAnswers(sectionId, answers[sectionId], { isSubmitting: false })
      const upsertRow = {
        client_id: clientId,
        section_id: dbSectionId,
        answers: payload,
        status: 'draft',
        saved_at: new Date().toISOString(),
      }
      if (isComplete === true) {
        upsertRow.is_complete = true
      }

      const { error } = await supabase
        .from('client_financial_responses')
        .upsert(upsertRow, { onConflict: 'client_id,section_id' })

      setSavingSectionId(null)

      if (error) {
        setDataError(error.message)
        return { error }
      }

      setSectionDbStatus((prev) => ({ ...prev, [sectionId]: 'draft' }))
      const section = getSectionById(sectionId)
      setRecentActivity((prev) =>
        [
          {
            id: `act-${Date.now()}`,
            sectionId,
            sectionTitle: section ? section.shortTitle || section.title : 'Questionnaire',
            action: 'Saved draft to Supabase',
            timestamp: new Date().toISOString(),
          },
          ...prev,
        ].slice(0, 12)
      )
      return { error: null }
    },
    [clientId, sectionIdMap, sectionDbStatus, answers]
  )

  const markSectionComplete = useCallback(
    async (sectionId) => {
      if (sectionDbStatus[sectionId] === 'submitted') {
        setCompletedSections((prev) => ({ ...prev, [sectionId]: true }))
        return
      }
      const dbSectionId = sectionIdMap[sectionId]
      const nowIso = new Date().toISOString()
      setSavingSectionId(sectionId)
      setDataError(null)
      try {
        if (supabase && clientId && dbSectionId) {
          const payload = toSupabaseAnswers(sectionId, answers[sectionId], { isSubmitting: true })
          const { error } = await supabase.from('client_financial_responses').upsert(
            {
              client_id: clientId,
              section_id: dbSectionId,
              answers: payload,
              status: 'submitted',
              is_complete: true,
              saved_at: nowIso,
            },
            { onConflict: 'client_id,section_id' }
          )
          if (error) throw error
        }
        setSectionDbStatus((prev) => ({ ...prev, [sectionId]: 'submitted' }))
        setCompletedSections((prev) => ({ ...prev, [sectionId]: true }))
        await refreshProfile?.()
      } catch (err) {
        setDataError(err?.message || 'Failed to save section.')
        throw err
      } finally {
        setSavingSectionId(null)
      }
    },
    [sectionDbStatus, sectionIdMap, clientId, answers, refreshProfile]
  )

  const submitQuestionnaire = useCallback(async () => {
    if (!supabase || !clientId) {
      throw new Error('No linked client profile found for this account.')
    }

    setSubmitting(true)
    setDataError(null)
    const nowIso = new Date().toISOString()

    try {
      for (const section of QUESTIONNAIRE_SECTIONS) {
        if (sectionDbStatus[section.id] === 'submitted') continue
        const dbSectionId = sectionIdMap[section.id]
        if (!dbSectionId) continue

        const payload = toSupabaseAnswers(section.id, answers[section.id], { isSubmitting: true })
        const { error } = await supabase.from('client_financial_responses').upsert(
          {
            client_id: clientId,
            section_id: dbSectionId,
            answers: payload,
            status: 'submitted',
            saved_at: nowIso,
          },
          { onConflict: 'client_id,section_id' }
        )
        if (error) throw error
      }

      const nextStatusMap = {}
      const nextCompletedMap = {}
      for (const section of QUESTIONNAIRE_SECTIONS) {
        nextStatusMap[section.id] = 'submitted'
        nextCompletedMap[section.id] = true
      }
      setSectionDbStatus(nextStatusMap)
      setCompletedSections(nextCompletedMap)

      const confirmation = {
        referenceId: `FX-${String(clientId).slice(0, 8).toUpperCase()}`,
        submittedAt: nowIso,
        clientName:
          answers['personal-profile']?.fullName || user?.fullName || '',
        clientEmail:
          answers['personal-profile']?.email || user?.email || '',
        totalSections: QUESTIONNAIRE_SECTIONS.length,
      }
      setSubmission(confirmation)
      await refreshProfile()
      return confirmation
    } catch (err) {
      setDataError(err?.message || 'Failed to submit questionnaire.')
      throw err
    } finally {
      setSubmitting(false)
    }
  }, [clientId, sectionIdMap, sectionDbStatus, answers, user, refreshProfile])

  const reopenQuestionnaire = useCallback(() => {
    // Respect RLS submitted-response locks: submitted records cannot be reopened client-side.
    setDataError('Submitted responses are locked by policy and require an administrator to reopen.')
  }, [])

  const resetToEmpty = useCallback(async () => {
    if (supabase && clientId) {
      await Promise.all([
        supabase.from('client_financial_responses').delete().eq('client_id', clientId),
        supabase.from('submission_records').delete().eq('client_id', clientId),
        supabase.from('activity_logs').delete().eq('client_id', clientId),
        supabase
          .from('client_profiles')
          .update({
            completion: 0,
            status: 'pending',
            last_activity_at: new Date().toISOString(),
          })
          .eq('id', clientId),
      ])
    }
    setAnswers(normalizeAnswers(clone(EMPTY_ANSWERS_TEMPLATE)))
    setCompletedSections({})
    setSectionDbStatus({})
    setSubmission(null)
    setRecentActivity([])
    setDataError(null)
    await refreshProfile()
  }, [clientId, refreshProfile])

  const loadSampleData = useCallback(async () => {
    const firstFiveSections = QUESTIONNAIRE_SECTIONS.filter(
      (s) => s.number >= 1 && s.number <= 5
    )
    const sampleNormalized = normalizeAnswers(clone(INITIAL_SAMPLE_ANSWERS))
    const nowIso = new Date().toISOString()

    // Merge only sections 1–5 into local answers; sections 6–12 remain completely untouched.
    setAnswers((prev) => {
      const next = { ...prev }
      for (const section of firstFiveSections) {
        next[section.id] = sampleNormalized[section.id]
      }
      return next
    })
    setRecentActivity(INITIAL_SAVED_ACTIVITY)

    if (supabase && clientId) {
      const statusUpdates = {}
      for (const section of firstFiveSections) {
        const dbSectionId = sectionIdMap[section.id]
        if (!dbSectionId) continue
        const payload = toSupabaseAnswers(section.id, sampleNormalized[section.id], {
          isSubmitting: false,
        })
        await supabase.from('client_financial_responses').upsert(
          {
            client_id: clientId,
            section_id: dbSectionId,
            answers: payload,
            status: 'draft',
            is_complete: false,
            saved_at: nowIso,
            allowOverwriteSubmitted: true,
          },
          { onConflict: 'client_id,section_id' }
        )
        statusUpdates[section.id] = 'draft'
      }
      setSectionDbStatus((prev) => ({ ...prev, ...statusUpdates }))
      setCompletedSections((prev) => {
        const next = { ...prev }
        for (const section of firstFiveSections) {
          delete next[section.id]
        }
        return next
      })
      await refreshProfile?.()
    }
  }, [clientId, sectionIdMap, refreshProfile])

  const financialTotals = useMemo(() => calculateFinancialTotals(answers), [answers])

  const progressSummary = useMemo(() => {
    const sectionStatuses = QUESTIONNAIRE_SECTIONS.map((section) => {
      const dbStatus = sectionDbStatus[section.id]
      const status =
        dbStatus === 'submitted'
          ? 'completed'
          : getSectionStatus(section, answers[section.id], completedSections)
      const errors = validateSection(section, answers[section.id])
      return {
        section,
        status,
        dbStatus: dbStatus || 'none',
        isLocked: dbStatus === 'submitted',
        hasValidationErrors: Object.keys(errors).length > 0,
        errorCount: Object.keys(errors).length,
      }
    })

    const completedCount = sectionStatuses.filter((item) => item.status === 'completed').length
    const inProgressCount = sectionStatuses.filter((item) => item.status === 'in_progress').length
    const pendingCount = sectionStatuses.filter((item) => item.status === 'pending').length
    const percentage = Math.round((completedCount / QUESTIONNAIRE_SECTIONS.length) * 100)

    const nextIncomplete =
      sectionStatuses.find((item) => item.status === 'in_progress') ||
      sectionStatuses.find((item) => item.status === 'pending') ||
      null

    const incompleteSections = sectionStatuses.filter((item) => item.status !== 'completed')
    const isReadyToSubmit =
      incompleteSections.length === 0 && sectionStatuses.every((s) => !s.hasValidationErrors)

    return {
      sectionStatuses,
      completedCount,
      inProgressCount,
      pendingCount,
      totalSections: QUESTIONNAIRE_SECTIONS.length,
      percentage,
      nextIncompleteSectionId: nextIncomplete ? nextIncomplete.section.id : null,
      incompleteSections,
      isReadyToSubmit,
    }
  }, [answers, completedSections, sectionDbStatus])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(authUser && isClient),
      answers,
      completedSections,
      sectionDbStatus,
      hiddenFieldsBySection,
      isFieldHidden,
      isSectionLocked,
      recentActivity,
      submission,
      financialTotals,
      progressSummary,
      dataLoading,
      dataError,
      savingSectionId,
      submitting,
      logout,
      reloadData: loadClientPortalData,
      updateField,
      updateMetaField,
      updateTableCell,
      addTableRow,
      removeTableRow,
      saveSectionDraft,
      markSectionComplete,
      submitQuestionnaire,
      reopenQuestionnaire,
      resetSection,
      resetToEmpty,
      loadSampleData,
    }),
    [
      user,
      authUser,
      isClient,
      answers,
      completedSections,
      sectionDbStatus,
      hiddenFieldsBySection,
      isFieldHidden,
      isSectionLocked,
      recentActivity,
      submission,
      financialTotals,
      progressSummary,
      dataLoading,
      dataError,
      savingSectionId,
      submitting,
      logout,
      loadClientPortalData,
      updateField,
      updateMetaField,
      updateTableCell,
      addTableRow,
      removeTableRow,
      saveSectionDraft,
      markSectionComplete,
      submitQuestionnaire,
      reopenQuestionnaire,
      resetSection,
      resetToEmpty,
      loadSampleData,
    ]
  )

  return <ClientPortalContext.Provider value={value}>{children}</ClientPortalContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useClientPortal() {
  const ctx = useContext(ClientPortalContext)
  if (!ctx) {
    throw new Error('useClientPortal must be used inside a ClientPortalProvider.')
  }
  return ctx
}
