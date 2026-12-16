import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';
import { socket } from '../services/socket';

export function useDashboard(enabled) {
  const [data, setData] = useState({ transmitters: [], receivers: [], unreadAlerts: 0, latestTelemetry: [] });
  const [loading, setLoading] = useState(true);
  const refresh = useCallback(async () => {
    setLoading(true);
    try { const result = await api('/telemetry/dashboard'); setData(result.summary); } finally { setLoading(false); }
  }, []);

  useEffect(() => { if (!enabled) return; refresh().catch(console.error); }, [enabled, refresh]);
  useEffect(() => {
    if (!enabled) return;
    const onTelemetry = (payload) => {
      setData((current) => ({ ...current, transmitters: current.transmitters.map((t) => String(t._id) === String(payload.transmitterId) ? { ...t, lastLatitude: payload.latitude, lastLongitude: payload.longitude, lastAltitude: payload.altitude, lastAccelerationX: payload.accelerationX, lastAccelerationY: payload.accelerationY, lastAccelerationZ: payload.accelerationZ, lastSeen: payload.timestamp, outsideGeofence: payload.outsideGeofence } : t), latestTelemetry: [payload, ...current.latestTelemetry].slice(0, 20) }));
    };
    const onAlert = () => setData((current) => ({ ...current, unreadAlerts: current.unreadAlerts + 1 }));
    socket.on('telemetry:update', onTelemetry); socket.on('alert:new', onAlert);
    return () => { socket.off('telemetry:update', onTelemetry); socket.off('alert:new', onAlert); };
  }, [enabled]);

  return { data, loading, refresh };
}
