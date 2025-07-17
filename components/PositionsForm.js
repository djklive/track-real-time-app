import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function PositionForm() {
  const [coords, setCoords] = useState({ lat: '', lng: '' })

  const handleSubmit = async (e) => {
    e.preventDefault()
    await supabase
      .from('positions')
      .upsert({
        user_id: 'user1',
        lat: parseFloat(coords.lat),
        lng: parseFloat(coords.lng)
      })
    setCoords({ lat: '', lng: '' }) // reset après envoi
  }

  return (
    <form onSubmit={handleSubmit}>
      <input 
        type="number" 
        placeholder="Latitude"
        value={coords.lat}
        onChange={(e) => setCoords({...coords, lat: e.target.value})}
        step="0.000001"
        required
      />
      <input 
        type="number" 
        placeholder="Longitude"
        value={coords.lng}
        onChange={(e) => setCoords({...coords, lng: e.target.value})}
        step="0.000001"
        required
      />
      <button
        className="p-4 bg-green-500 text-white rounded"
        type="submit"
      >
        📍 Mettre à jour
      </button>
    </form>
  )
}