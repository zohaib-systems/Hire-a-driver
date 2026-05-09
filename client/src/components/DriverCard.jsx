import React, { useRef } from 'react'
import html2canvas from 'html2canvas'

const ICONS = {
  sedan: (
    <svg viewBox="0 0 64 40" aria-hidden="true">
      <path d="M8 28h4l6-9c1.3-2 3.5-3 6-3h16c2.5 0 4.8 1.2 6.2 3.2L52 28h4c2.2 0 4 1.8 4 4v4H4v-4c0-2.2 1.8-4 4-4Z" />
      <path d="M18 16h28l5 8H13l5-8Z" />
    </svg>
  ),
  suv: (
    <svg viewBox="0 0 64 40" aria-hidden="true">
      <path d="M6 28h6l7-10c1.2-1.7 3.2-2.7 5.3-2.7h15.4c2.1 0 4.1 1 5.3 2.7L52 28h6c2.2 0 4 1.8 4 4v4H2v-4c0-2.2 1.8-4 4-4Z" />
      <path d="M18 15h28l6 9H12l6-9Z" />
    </svg>
  ),
  hatchback: (
    <svg viewBox="0 0 64 40" aria-hidden="true">
      <path d="M8 28h4l6-9c1.2-1.9 3.3-3 5.6-3h14.6c2.3 0 4.4 1.1 5.6 3l6 9h6c2.2 0 4 1.8 4 4v4H4v-4c0-2.2 1.8-4 4-4Z" />
      <path d="M18 16h22l5 8H13l5-8Z" />
      <path d="M42 16v8h9" />
    </svg>
  ),
  truck: (
    <svg viewBox="0 0 64 40" aria-hidden="true">
      <path d="M4 28h30V16H14l-6 8H4c-2.2 0-4 1.8-4 4v4h4Z" />
      <path d="M34 16h16l6 8v8H34V16Z" />
    </svg>
  ),
  van: (
    <svg viewBox="0 0 64 40" aria-hidden="true">
      <path d="M6 28h4l7-11c1.2-1.8 3.3-2.9 5.6-2.9h22.8c2.3 0 4.4 1.1 5.6 2.9L58 28h2c2.2 0 4 1.8 4 4v4H2v-4c0-2.2 1.8-4 4-4Z" />
      <path d="M20 16h24l6 9H14l6-9Z" />
    </svg>
  )
}

export default function DriverCard({ driver, onHire, onRemove, showHire, showRemove, showDownload }) {
  const cardRef = useRef(null)

  async function downloadCard() {
    if (!cardRef.current) return
    const canvas = await html2canvas(cardRef.current, {
      backgroundColor: '#f9f6ef',
      scale: 3,
      useCORS: true
    })
    const link = document.createElement('a')
    link.download = `${driver.name || 'driver'}-card.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  return (
    <div className="driver-card">
      <div className="driver-card__preview" ref={cardRef}>
        <div className="driver-card__brand">
          <span className="driver-card__icon">{ICONS[driver.carIcon] || ICONS.sedan}</span>
          <span className={`driver-card__badge ${driver.hired ? 'is-hired' : ''}`}>
            {driver.hired ? 'Hired' : 'Available'}
          </span>
        </div>
        <div className="driver-card__main">
          <div className="driver-card__photo-wrap">
            <img className="driver-card__photo" src={driver.photoUrl} alt={driver.name} />
          </div>
          <div>
            <h3 className="driver-card__name">{driver.name}</h3>
            <p className="driver-card__role">Professional Driver</p>
            <p className="driver-card__line"><span>Phone</span>{driver.phone || 'N/A'}</p>
            <p className="driver-card__line"><span>Car</span><span className="driver-card__car">{ICONS[driver.carIcon] || ICONS.sedan}</span></p>
            <p className="driver-card__line"><span>Location</span>{driver.address || 'Address not set'}</p>
            <p className="driver-card__line"><span>ID</span>{driver._id?.slice(-8) || 'N/A'}</p>
          </div>
        </div>
        <div className="driver-card__footer">
          <div>
            <p className="driver-card__small">Valid for sharing • Hire-a-driver</p>
          </div>
          <div className="driver-card__chip" />
        </div>
      </div>
      <div className="driver-card__actions">
        {showDownload && <button className="ghost" onClick={downloadCard}>Download card</button>}
        {showHire && <button className="primary" onClick={onHire} disabled={driver.hired}>Hire</button>}
        {showRemove && <button className="danger" onClick={onRemove}>Remove</button>}
      </div>
    </div>
  )
}