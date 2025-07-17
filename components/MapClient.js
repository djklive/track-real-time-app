import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: '/marker-icon-2x.png',
  iconUrl: '/marker-icon.png',
  shadowUrl: '/marker-shadow.png',
});

export default function MapClient({ user1, user2, route }) {
  const lat1 = Number(user1.lat)
  const lng1 = Number(user1.lng)
  const lat2 = Number(user2.lat)
  const lng2 = Number(user2.lng)

  return (
    <MapContainer 
      center={[lat1, lng1]} 
      zoom={6} 
      style={{ height: '400px', width: '100%' }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={[lat1, lng1]}>
        <Popup>Vous</Popup>
      </Marker>
      <Marker position={[lat2, lng2]}>
        <Popup>Destinataire</Popup>
      </Marker>
      {route && route.length > 0 && (
        <Polyline positions={route} color="blue" />
      )}
    </MapContainer>
  )
}