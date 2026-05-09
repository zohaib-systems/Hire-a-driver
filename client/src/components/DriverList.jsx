import React from 'react'

export default function DriverList({ drivers = [], onRefresh }) {
  async function remove(id) {
    await fetch(`http://localhost:5000/api/drivers/${id}`, { method: 'DELETE' })
    onRefresh()
  }

  return (
    <div>
      {drivers.length === 0 && <p>No drivers yet.</p>}
      <ul className="driver-list">
        {drivers.map(d => (
          <li key={d._id} className="driver-item">
            <span>{d.name}</span>
            <button onClick={() => remove(d._id)}>Remove</button>
          </li>
        ))}
      </ul>
    </div>
  )
}
