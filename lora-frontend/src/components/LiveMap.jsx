import { Circle, MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useEffect } from 'react';

const txIcon = L.divIcon({ className: 'tx-marker', html: '<div class="tx-pulse"></div>', iconSize: [22,22], iconAnchor: [11,11] });
const rxIcon = L.divIcon({ className: 'rx-marker', html: '<div class="rx-dot"></div>', iconSize: [18,18], iconAnchor: [9,9] });

function Recenter({ position }) { const map = useMap(); useEffect(() => { if (position) map.setView(position, Math.max(map.getZoom(), 14)); }, [position]); return null; }

export default function LiveMap({ receivers = [], transmitters = [], selectedId = null }) {
  const receiver = receivers.find((r) => r.latitude != null && r.longitude != null);
  const selected = transmitters.find((t) => String(t._id) === String(selectedId)) || transmitters.find((t) => t.lastLatitude != null && t.lastLongitude != null);
  const center = selected ? [selected.lastLatitude, selected.lastLongitude] : receiver ? [receiver.latitude, receiver.longitude] : [28.6139, 77.209];
  return <MapContainer center={center} zoom={13} className="live-map"><TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
    <Recenter position={selected ? [selected.lastLatitude, selected.lastLongitude] : receiver ? [receiver.latitude, receiver.longitude] : null}/>
    {receivers.filter((r) => r.latitude != null && r.longitude != null).map((r) => <div key={`rx-${r._id}`}><Marker position={[r.latitude, r.longitude]} icon={rxIcon}><Popup><strong>{r.name}</strong><br/>Receiver gateway<br/>{r.deviceId}</Popup></Marker>{selected && <Circle center={[r.latitude, r.longitude]} radius={(selected.geofenceRadiusKm || r.geofenceRadiusKm || 5) * 1000} pathOptions={{ color: selected.outsideGeofence ? '#fb7185' : '#5eead4', fillOpacity: 0.08 }}/>}</div>)}
    {transmitters.filter((t) => t.lastLatitude != null && t.lastLongitude != null).map((t) => <Marker key={`tx-${t._id}`} position={[t.lastLatitude, t.lastLongitude]} icon={txIcon}><Popup><strong>{t.name}</strong><br/>{t.deviceId}<br/>{t.outsideGeofence ? 'Outside safe radius' : 'Inside safe radius'}</Popup></Marker>)}
  </MapContainer>;
}
