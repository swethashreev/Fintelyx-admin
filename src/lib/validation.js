// Shared client validation & normalization helpers (frontend-only prototype)

export function validateFullName(raw) {
  const value = String(raw || '').trim()
  if (!value) return { valid: false, value, error: 'Full name is required.' }
  if (value.length < 2) return { valid: false, value, error: 'Enter at least 2 characters.' }
  if (/^(test|demo|asdf|qwerty|na|n\/a|none|abc|xxx)$/i.test(value)) {
    return { valid: false, value, error: 'Enter a valid full name, not a placeholder.' }
  }
  return { valid: true, value, error: null }
}

export function validateEmail(raw) {
  const value = String(raw || '').trim().toLowerCase()
  if (!value) return { valid: false, value, error: 'Email address is required.' }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return { valid: false, value, error: 'Enter a valid email address.' }
  }
  return { valid: true, value, error: null }
}

export function validateIndianPhone(raw) {
  const trimmed = String(raw || '').trim()
  if (!trimmed) return { valid: true, value: '', error: null } // optional field

  const digits = trimmed.replace(/\D/g, '')
  let local = digits

  if (digits.length === 12 && digits.startsWith('91')) {
    local = digits.slice(2)
  } else if (digits.length === 11 && digits.startsWith('0')) {
    local = digits.slice(1)
  }

  if (!/^[6-9]\d{9}$/.test(local)) {
    return {
      valid: false,
      value: trimmed,
      error: 'Enter a valid 10-digit Indian mobile number (with optional +91).',
    }
  }

  return {
    valid: true,
    value: `+91 ${local.slice(0, 5)} ${local.slice(5)}`,
    error: null,
  }
}

export function validateClientForm({ full_name, email, phone }) {
  const nameRes = validateFullName(full_name)
  if (!nameRes.valid) return { valid: false, error: nameRes.error, normalized: null }

  const emailRes = validateEmail(email)
  if (!emailRes.valid) return { valid: false, error: emailRes.error, normalized: null }

  const phoneRes = validateIndianPhone(phone)
  if (!phoneRes.valid) return { valid: false, error: phoneRes.error, normalized: null }

  return {
    valid: true,
    error: null,
    normalized: {
      full_name: nameRes.value,
      email: emailRes.value,
      phone: phoneRes.value,
    },
  }
}
