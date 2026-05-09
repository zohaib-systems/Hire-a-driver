const BASE = 'http://localhost:5001/api'

export async function listDrivers(phone) {
  try {
    const url = phone ? `${BASE}/drivers?phone=${encodeURIComponent(phone)}` : `${BASE}/drivers`
    const res = await fetch(url)
    if (!res.ok) return []
    return await res.json()
  } catch (err) {
    console.error(err)
    return []
  }
}

export async function createDriverForm(formData) {
  const res = await fetch(`${BASE}/drivers`, {
    method: 'POST',
    body: formData
  })
  return res.json()
}

export async function updateDriver(id, payload) {
  const res = await fetch(`${BASE}/drivers/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  return res.json()
}

export async function updateDriverForm(id, formData) {
  const res = await fetch(`${BASE}/drivers/${id}/card`, {
    method: 'PUT',
    body: formData
  })
  return res.json()
}

export async function deleteDriver(id) {
  const res = await fetch(`${BASE}/drivers/${id}`, { method: 'DELETE' })
  return res.json()
}
