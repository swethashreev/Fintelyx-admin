import { supabase } from './supabase'

/**
 * Two-step draft -> submitted helper for client_financial_responses.
 *
 * Because the existing `response_submission_and_progress` trigger runs
 * BEFORE INSERT OR UPDATE OF status on `client_financial_responses`,
 * inserting a brand-new row directly with `status = 'submitted'` fails
 * the foreign key constraint `submission_records_response_id_fkey` since
 * `new.id` does not yet exist in `client_financial_responses`.
 *
 * Step 1: Ensure a response row exists (insert as 'draft' with submitted_at: null).
 * Step 2: Update that existing row's status to 'submitted' so the trigger
 *         references a committed parent `client_financial_responses.id`.
 *
 * NOTE: Under existing RLS policies, only the owning client
 * (`cp.user_id = auth.uid()`) may insert/update `client_financial_responses`.
 * Admin review actions are recorded safely in `activity_logs`.
 */
export async function submitResponseTwoStep({ clientId, sectionId, answers, existingResponse }) {
  if (!supabase) throw new Error('Supabase client is not initialized.')

  let responseId = existingResponse?.id ?? null

  if (!responseId) {
    const { data: inserted, error: insertError } = await supabase
      .from('client_financial_responses')
      .insert({
        client_id: clientId,
        section_id: sectionId,
        answers: answers ?? {},
        status: 'draft',
        submitted_at: null,
      })
      .select('id, status')
      .single()

    if (insertError) throw insertError
    responseId = inserted.id
  } else if (existingResponse.status === 'draft') {
    const { error: draftUpdateError } = await supabase
      .from('client_financial_responses')
      .update({
        answers: answers ?? existingResponse.answers ?? {},
        saved_at: new Date().toISOString(),
      })
      .eq('id', responseId)

    if (draftUpdateError) throw draftUpdateError
  }

  const { data: submitted, error: submitError } = await supabase
    .from('client_financial_responses')
    .update({
      status: 'submitted',
      answers: answers ?? existingResponse?.answers ?? {},
    })
    .eq('id', responseId)
    .select('id, client_id, section_id, status, submitted_at, saved_at')
    .single()

  if (submitError) throw submitError
  return submitted
}
