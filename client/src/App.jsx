import React, { useEffect, useMemo, useState } from 'react'
import DriverList from './components/DriverList'
import { listDrivers, createDriverForm, updateDriverForm } from './api'

const CAR_TYPES = [
  { value: 'sedan', label: 'Sedan', icon: 'sedan' },
  { value: 'suv', label: 'SUV', icon: 'suv' },
  { value: 'hatchback', label: 'Hatchback', icon: 'hatchback' },
  { value: 'truck', label: 'Truck', icon: 'truck' },
  { value: 'van', label: 'Van', icon: 'van' }
]

export default function App() {
  const [drivers, setDrivers] = useState([])
  const [view, setView] = useState('landing')
  const [currentDriverId, setCurrentDriverId] = useState('')
  const [showRegistration, setShowRegistration] = useState(true)
  const [lookupPhone, setLookupPhone] = useState('')
  const [lookupMessage, setLookupMessage] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [carType, setCarType] = useState(CAR_TYPES[0].value)
  const [photo, setPhoto] = useState(null)
  const [editName, setEditName] = useState('')
  const [editPhone, setEditPhone] = useState('')
  const [editAddress, setEditAddress] = useState('')
  const [editCarType, setEditCarType] = useState(CAR_TYPES[0].value)
  const [editPhoto, setEditPhoto] = useState(null)
  const [showEdit, setShowEdit] = useState(false)
  const carIcon = useMemo(() => {
    const hit = CAR_TYPES.find(item => item.value === carType)
    return hit ? hit.icon : ''
  }, [carType])

  const editCarIcon = useMemo(() => {
    const hit = CAR_TYPES.find(item => item.value === editCarType)
    return hit ? hit.icon : ''
  }, [editCarType])

  useEffect(() => {
    refresh()
  }, [])

  useEffect(() => {
    const selected = drivers.find(item => item._id === currentDriverId)
    if (!selected) return
    setEditName(selected.name || '')
    setEditPhone(selected.phone || '')
    setEditAddress(selected.address || '')
    setEditCarType(selected.carType || CAR_TYPES[0].value)
  }, [currentDriverId, drivers])

  async function refresh() {
    const data = await listDrivers()
    setDrivers(data || [])
  }

  async function handleLookup(e) {
    e.preventDefault()
    const normalized = lookupPhone.trim()
    if (!normalized) return

    const matches = await listDrivers(normalized)
    if (matches.length > 0) {
      setCurrentDriverId(matches[0]._id)
      setDrivers(matches)
      setLookupMessage('')
      setShowRegistration(false)
    } else {
      setCurrentDriverId('')
      setDrivers([])
      setLookupMessage('No driver found with that phone number.')
      setShowRegistration(true)
    }
  }

  async function handleAdd(e) {
    e.preventDefault()
    if (!name || !photo) return

    const formData = new FormData()
    formData.append('name', name)
    formData.append('phone', phone)
    formData.append('address', address)
    formData.append('carType', carType)
    formData.append('carIcon', carIcon)
    formData.append('photo', photo)
    const created = await createDriverForm(formData)
    if (created && created._id) {
      setCurrentDriverId(created._id)
      setShowRegistration(false)
    }

    setName('')
    setPhone('')
    setLookupPhone('')
    setLookupMessage('')
    setAddress('')
    setCarType(CAR_TYPES[0].value)
    setPhoto(null)
    refresh()
  }

  async function handleUpdate(e) {
    e.preventDefault()
    if (!currentDriverId) return

    const formData = new FormData()
    formData.append('name', editName)
    formData.append('phone', editPhone)
    formData.append('address', editAddress)
    formData.append('carType', editCarType)
    formData.append('carIcon', editCarIcon)
    formData.append('photoUrl', drivers.find(item => item._id === currentDriverId)?.photoUrl || '')
    if (editPhoto) {
      formData.append('photo', editPhoto)
    }

    const updated = await updateDriverForm(currentDriverId, formData)
    if (updated && updated._id) {
      setCurrentDriverId(updated._id)
      setShowEdit(false)
    }
    setEditPhoto(null)
    refresh()
  }

  return (
    <div className="container">
      <h1>Hire a Driver</h1>
      {view === 'landing' && (
        <div className="landing">
          <p className="muted">Pick your role to continue.</p>
          <div className="landing__buttons">
            <button className="primary" onClick={() => setView('driver')}>I am a Driver</button>
            <button className="ghost" onClick={() => setView('customer')}>I am a Customer</button>
          </div>
        </div>
      )}

      {view !== 'landing' && (
        <div className="section-header">
          <button className="ghost" onClick={() => setView('landing')}>Back</button>
          <h2>{view === 'driver' ? 'Driver Registration' : 'Available Drivers'}</h2>
        </div>
      )}

      {view === 'driver' && (
        <div className="driver-panel">
          <form onSubmit={handleLookup} className="lookup-form">
            <label>
              Find your card by phone
              <input
                value={lookupPhone}
                onChange={e => setLookupPhone(e.target.value)}
                placeholder="Enter your phone number"
              />
            </label>
            <button className="ghost" type="submit">Find my card</button>
            {lookupMessage && <p className="muted">{lookupMessage}</p>}
          </form>

          {!showRegistration && (
            <div className="driver-actions">
              <button className="ghost" type="button" onClick={() => setShowRegistration(true)}>
                Register a new driver
              </button>
              <button className="ghost" type="button" onClick={() => setShowEdit(prev => !prev)}>
                {showEdit ? 'Close edit' : 'Edit my card'}
              </button>
            </div>
          )}

          {showEdit && !showRegistration && (
            <form onSubmit={handleUpdate} className="add-form">
              <div className="grid">
                <label>
                  Name
                  <input value={editName} onChange={e => setEditName(e.target.value)} placeholder="Driver name" />
                </label>
                <label>
                  Phone
                  <input value={editPhone} onChange={e => setEditPhone(e.target.value)} placeholder="Contact number" />
                </label>
                <label>
                  Address
                  <input value={editAddress} onChange={e => setEditAddress(e.target.value)} placeholder="City, area" />
                </label>
                <label>
                  Car Type
                  <select value={editCarType} onChange={e => setEditCarType(e.target.value)}>
                    {CAR_TYPES.map(item => (
                      <option key={item.value} value={item.value}>{item.label}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Update Photo (optional)
                  <input type="file" accept="image/*" onChange={e => setEditPhoto(e.target.files?.[0] || null)} />
                </label>
              </div>
              <button className="primary" type="submit">Update card</button>
            </form>
          )}

          {showRegistration && (
            <form onSubmit={handleAdd} className="add-form">
              <div className="grid">
                <label>
                  Name
                  <input value={name} onChange={e => setName(e.target.value)} placeholder="Driver name" />
                </label>
                <label>
                  Phone
                  <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="Contact number" />
                </label>
                <label>
                  Address
                  <input value={address} onChange={e => setAddress(e.target.value)} placeholder="City, area" />
                </label>
                <label>
                  Car Type
                  <select value={carType} onChange={e => setCarType(e.target.value)}>
                    {CAR_TYPES.map(item => (
                      <option key={item.value} value={item.value}>{item.label}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Driver Photo
                  <input type="file" accept="image/*" onChange={e => setPhoto(e.target.files?.[0] || null)} />
                </label>
              </div>
              <button className="primary" type="submit">Register</button>
            </form>
          )}
        </div>
      )}

      {view !== 'landing' && (
        <DriverList
          drivers={view === 'driver'
            ? drivers.filter(d => d._id === currentDriverId)
            : drivers}
          onRefresh={refresh}
          showHire={view === 'customer'}
          showRemove={view === 'driver'}
          showDownload={view === 'driver'}
        />
      )}
    </div>
  )
}
