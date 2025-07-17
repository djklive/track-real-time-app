"use client"

import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import Map from '../components/Map'
import PositionForm from '../components/PositionsForm'

function haversineDistance(coord1, coord2) {
  const toRad = (x) => x * Math.PI / 180
  const R = 6371 // Rayon de la Terre en km
  const dLat = toRad(coord2.lat - coord1.lat)
  const dLon = toRad(coord2.lng - coord1.lng)
  const lat1 = toRad(coord1.lat)
  const lat2 = toRad(coord2.lat)

  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.sin(dLon/2) * Math.sin(dLon/2) * Math.cos(lat1) * Math.cos(lat2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
  return R * c
}

export default function Home() {
  const [positions, setPositions] = useState({
    user1: { lat: 3.8480, lng: 11.5021 }, // Yaounde par défaut
    user2: { lat: 4.0511, lng: 9.7085 },  // Douala par défaut
  })
  const [route, setRoute] = useState([])

  // Récupère les positions initiales
  useEffect(() => {
    async function fetchPositions() {
      const { data } = await supabase.from('positions').select('*')
      if (data) {
        setPositions(prev => ({
          ...prev,
          ...Object.fromEntries(
            data.map(row => [row.user_id, { lat: row.lat, lng: row.lng }])
          )
        }))
      }
    }
    fetchPositions()

    // Abonnement temps réel
    const channel = supabase
      .channel('positions')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'positions'
      }, (payload) => {
        if (payload.new.user_id === 'user1' || payload.new.user_id === 'user2') {
          setPositions(prev => {
            const prevUser = prev[payload.new.user_id];
            if (
              prevUser &&
              prevUser.lat === payload.new.lat &&
              prevUser.lng === payload.new.lng
            ) {
              return prev; // Pas de changement, pas de setState
            }
            return {
              ...prev,
              [payload.new.user_id]: {
                lat: payload.new.lat,
                lng: payload.new.lng
              }
            };
          });
        }
        console.log('Change received!', payload)
      })
      .subscribe()

    return () => channel.unsubscribe()
  }, [])

  // Récupère la trajectoire routière à chaque changement de positions
  useEffect(() => {
    async function fetchRoute() {
      const start = [positions.user1.lng, positions.user1.lat]
      const end = [positions.user2.lng, positions.user2.lat]
      // Appel à l'API route côté serveur (proxy)
      const url = `/api/route?start=${start[0]},${start[1]}&end=${end[0]},${end[1]}`
      try {
        const res = await fetch(url)
        const data = await res.json()
        if (data && data.features && data.features[0]) {
          const coords = data.features[0].geometry.coordinates.map(([lng, lat]) => [lat, lng])
          setRoute(coords)
        } else {
          setRoute([])
        }
      } catch (e) {
        setRoute([])
      }
    }
    fetchRoute()
  }, [positions])

  // Simulation de déplacement (optionnel)
  const simulateMovement = async () => {
    const step = 0.0001
    const { lat, lng } = positions.user1

    await supabase
      .from('positions')
      .upsert({
        user_id: 'user1',
        lat: lat + step,
        lng: lng + step
      })
  }

  return (
    <div className="main-container">
      <h1>Tracking Temps Réel</h1>
      <div className="info-badge">
        Distance entre user1 et user2 :{" "}
        {haversineDistance(positions.user1, positions.user2).toFixed(2)} km
      </div>
      <Map user1={positions.user1} user2={positions.user2} route={route} />
      <PositionForm />
      <button
        className="p-4 bg-blue-500 text-white rounded cursor-pointer w-full mt-4"
        onClick={simulateMovement}
      >
        🚗 Simuler déplacement
      </button>
    </div>
  )
}