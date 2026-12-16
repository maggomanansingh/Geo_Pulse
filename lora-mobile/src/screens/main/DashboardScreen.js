import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { socket } from '../../services/socket';
import { RadioTower, Satellite, AlertTriangle, Activity, MapPin, TrendingUp, ExternalLink, RefreshCw, ChevronRight } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import MapView, { Marker, Circle } from 'react-native-maps';

const colors = {
  bg: '#0f172a',
  card: '#1e293b',
  border: '#334155',
  primary: '#1A9EFF',
  accent: '#00D4AA',
  text: '#f1f5f9',
  muted: '#94a3b8',
  danger: '#ef4444',
  warning: '#f59e0b',
  violet: '#a855f7',
  cyan: '#06b6d4',
  rose: '#f43f5e',
  amber: '#f59e0b',
};

const statCards = [
  { key: 'transmitters', icon: RadioTower, label: 'Transmitters', tone: 'violet', hint: 'Registered assets' },
  { key: 'receivers', icon: Satellite, label: 'Receivers', tone: 'cyan', hint: 'Gateway modules' },
  { key: 'unreadAlerts', icon: AlertTriangle, label: 'Open Alerts', tone: 'rose', hint: 'Need attention' },
  { key: 'latestTelemetry', icon: Activity, label: 'Telemetry', tone: 'amber', hint: 'Recent packets' },
];

const toneColors = {
  violet: colors.violet,
  cyan: colors.cyan,
  rose: colors.rose,
  amber: colors.amber,
};

export default function DashboardScreen({ navigation }) {
  const { user } = useAuth();
  const [data, setData] = useState({ transmitters: [], receivers: [], unreadAlerts: 0, latestTelemetry: [] });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [mapRegion, setMapRegion] = useState({
    latitude: 28.6139,
    longitude: 77.2090,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api.get('/telemetry/dashboard');
      setData(result.summary);
    } catch (e) {
      console.error('Dashboard fetch error:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  useEffect(() => {
    const onTelemetry = (payload) => {
      setData((current) => ({
        ...current,
        transmitters: current.transmitters.map((t) =>
          String(t._id) === String(payload.transmitterId)
            ? {
                ...t,
                lastLatitude: payload.latitude,
                lastLongitude: payload.longitude,
                lastAltitude: payload.altitude,
                lastAccelerationX: payload.accelerationX,
                lastAccelerationY: payload.accelerationY,
                lastAccelerationZ: payload.accelerationZ,
                lastSeen: payload.timestamp,
                outsideGeofence: payload.outsideGeofence,
              }
            : t
        ),
        latestTelemetry: [payload, ...current.latestTelemetry].slice(0, 20),
      }));
    };
    const onAlert = () => setData((c) => ({ ...c, unreadAlerts: c.unreadAlerts + 1 }));
    socket.on('telemetry:update', onTelemetry);
    socket.on('alert:new', onAlert);
    return () => {
      socket.off('telemetry:update', onTelemetry);
      socket.off('alert:new', onAlert);
    };
  }, []);

  const selected = data.transmitters.find((t) => String(t._id) === String(selectedId)) || data.transmitters[0];

  useEffect(() => {
    if (selected?.lastLatitude && selected?.lastLongitude) {
      setMapRegion({
        latitude: selected.lastLatitude,
        longitude: selected.lastLongitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    } else if (data.receivers.length > 0) {
      const r = data.receivers[0];
      if (r.latitude && r.longitude) {
        setMapRegion({
          latitude: r.latitude,
          longitude: r.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        });
      }
    }
  }, [selected, data.receivers]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboard();
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>LIVE OPERATIONS</Text>
          <Text style={styles.title}>Tracking Dashboard</Text>
          <Text style={styles.subtitle}>Monitor your receiver network and every transmitter you own</Text>
        </View>
        <View style={styles.liveBadge}>
          <View style={styles.pulseDot} />
          <Text style={styles.liveText}>LIVE</Text>
        </View>
      </View>

      <View style={styles.statGrid}>
        {statCards.map((card) => {
          const value = Array.isArray(data[card.key]) ? data[card.key].length : data[card.key];
          return (
            <View key={card.key} style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: `${toneColors[card.tone]}20` }]}>
                <card.icon size={22} color={toneColors[card.tone]} />
              </View>
              <View>
                <Text style={styles.statValue}>{value}</Text>
                <Text style={styles.statLabel}>{card.label}</Text>
                <Text style={[styles.statHint, { color: toneColors[card.tone] }]}>{card.hint}</Text>
              </View>
            </View>
          );
        })}
      </View>

      <View style={styles.workspaceGrid}>
        <View style={styles.mapPanel}>
          <View style={styles.panelHead}>
            <View>
              <Text style={styles.panelTitle}>Live Map</Text>
              <Text style={styles.panelSubtitle}>Receiver boundary and live transmitter locations</Text>
            </View>
            <TouchableOpacity style={styles.selectWrapper} onPress={() => setSelectedId(null)}>
              <Text style={styles.selectLabel}>
                {selected ? selected.name : 'Auto-select transmitter'}
              </Text>
              <ChevronRight size={16} color={colors.muted} />
            </TouchableOpacity>
          </View>
          <View style={styles.mapContainer}>
            <MapView
              style={styles.map}
              region={mapRegion}
              showsUserLocation={false}
              showsMyLocationButton={false}
              zoomEnabled={true}
              scrollEnabled={true}
              pitchEnabled={false}
              rotateEnabled={false}
            >
              {data.receivers.map((receiver) => (
                receiver.latitude && receiver.longitude ? (
                  <React.Fragment key={receiver._id}>
                    <Circle
                      center={{ latitude: receiver.latitude, longitude: receiver.longitude }}
                      radius={receiver.geofenceRadiusKm * 1000}
                      strokeWidth={2}
                      strokeColor={colors.primary}
                      fillColor={`${colors.primary}20`}
                    />
                    <Marker
                      coordinate={{ latitude: receiver.latitude, longitude: receiver.longitude }}
                      title={receiver.name}
                      description={`Receiver: ${receiver.deviceId}`}
                    >
                      <View style={styles.receiverMarker}>
                        <Satellite size={24} color={colors.cyan} />
                      </View>
                    </Marker>
                  </React.Fragment>
                ) : null
              ))}
              {data.transmitters.map((tx) => (
                tx.lastLatitude && tx.lastLongitude ? (
                  <Marker
                    key={tx._id}
                    coordinate={{ latitude: tx.lastLatitude, longitude: tx.lastLongitude }}
                    title={tx.name}
                    description={`Last seen: ${tx.lastSeen ? new Date(tx.lastSeen).toLocaleString() : 'Never'}`}
                  >
                    <TouchableOpacity
                      style={[
                        styles.transmitterMarker,
                        tx.outsideGeofence && styles.transmitterMarkerDanger,
                        selectedId === tx._id && styles.transmitterMarkerSelected,
                      ]}
                      onPress={() => setSelectedId(tx._id)}
                    >
                      <RadioTower size={tx.outsideGeofence ? 20 : 18} color={tx.outsideGeofence ? colors.danger : colors.violet} />
                    </TouchableOpacity>
                  </Marker>
                ) : null
              ))}
            </MapView>
          </View>
        </View>

        <View style={styles.telemetryPanel}>
          <View style={styles.panelHead}>
            <View>
              <Text style={styles.panelTitle}>Current Telemetry</Text>
              <Text style={styles.panelSubtitle}>{selected?.name || 'Choose a transmitter'}</Text>
            </View>
          </View>
          {selected ? (
            <>
              <View style={styles.telemetryValues}>
                <TelemetryRow label="Latitude" value={selected.lastLatitude?.toFixed(5) ?? '—'} />
                <TelemetryRow label="Longitude" value={selected.lastLongitude?.toFixed(5) ?? '—'} />
                <TelemetryRow label="Altitude" value={selected.lastAltitude != null ? `${selected.lastAltitude.toFixed(1)} m` : '—'} />
                <TelemetryRow label="Accel X" value={selected.lastAccelerationX?.toFixed(2) ?? '—'} />
                <TelemetryRow label="Accel Y" value={selected.lastAccelerationY?.toFixed(2) ?? '—'} />
                <TelemetryRow label="Accel Z" value={selected.lastAccelerationZ?.toFixed(2) ?? '—'} />
              </View>
              <View style={styles.statusStrip}>
                <View style={[styles.statusDot, selected.outsideGeofence && styles.statusDotDanger]} />
                <Text style={styles.statusText}>
                  {selected.outsideGeofence ? 'Outside safe radius' : 'Inside safe radius'}
                </Text>
              </View>
            </>
          ) : (
            <View style={styles.emptyState}>
              <Activity size={28} color={colors.muted} />
              <Text style={styles.emptyText}>No transmitter is registered yet</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.devicesPanel}>
        <View style={styles.panelHead}>
          <View>
            <Text style={styles.panelTitle}>My Transmitters</Text>
            <Text style={styles.panelSubtitle}>Each transmitter is isolated to your account</Text>
          </View>
        </View>
        <View style={styles.deviceTable}>
          <View style={styles.tableRowHead}>
            <Text style={styles.tableCell}>Device</Text>
            <Text style={styles.tableCell}>Receiver</Text>
            <Text style={styles.tableCell}>Last Seen</Text>
            <Text style={styles.tableCell}>Geofence</Text>
          </View>
          {data.transmitters.map((t) => (
            <TouchableOpacity
              key={t._id}
              style={styles.tableRow}
              onPress={() => setSelectedId(t._id)}
            >
              <View style={styles.deviceInfo}>
                <Text style={styles.deviceName}>{t.name}</Text>
                <Text style={styles.deviceId}>{t.deviceId}</Text>
              </View>
              <Text style={styles.tableCell}>{t.receiverId?.name || '—'}</Text>
              <Text style={styles.tableCell}>
                {t.lastSeen ? new Date(t.lastSeen).toLocaleString() : 'No packets yet'}
              </Text>
              <Text style={[styles.tableCell, t.outsideGeofence ? styles.dangerText : styles.safeText]}>
                {t.outsideGeofence ? 'Outside' : 'Safe'}
              </Text>
            </TouchableOpacity>
          ))}
          {data.transmitters.length === 0 && (
            <View style={styles.emptyRow}>
              <Text style={styles.emptyText}>Add your first transmitter from Devices tab</Text>
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

function TelemetryRow({ label, value }) {
  return (
    <View style={styles.telemetryRow}>
      <Text style={styles.telemetryLabel}>{label}</Text>
      <Text style={styles.telemetryValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.bg,
  },
  loadingText: {
    color: colors.muted,
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
    marginTop: 8,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.primary,
    letterSpacing: 1,
    marginBottom: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
  },
  subtitle: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 2,
    maxWidth: 280,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  pulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.danger,
    marginRight: 6,
  },
  liveText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.danger,
    letterSpacing: 0.5,
  },
  statGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
  },
  statLabel: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
  statHint: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 1,
  },
  workspaceGrid: {
    gap: 16,
    marginBottom: 20,
  },
  mapPanel: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  telemetryPanel: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  panelHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  panelTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  panelSubtitle: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
  selectWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0f172a',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  selectLabel: {
    color: colors.text,
    fontSize: 13,
    marginRight: 8,
  },
  mapContainer: {
    height: 280,
    borderRadius: 12,
    overflow: 'hidden',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  receiverMarker: {
    backgroundColor: colors.cyan,
    borderRadius: 20,
    padding: 8,
    borderWidth: 3,
    borderColor: 'white',
  },
  transmitterMarker: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 8,
    borderWidth: 2,
    borderColor: colors.violet,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  transmitterMarkerDanger: {
    borderColor: colors.danger,
  },
  transmitterMarkerSelected: {
    transform: [{ scale: 1.2 }],
    borderWidth: 3,
  },
  telemetryValues: {
    gap: 12,
  },
  telemetryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  telemetryLabel: {
    fontSize: 14,
    color: colors.muted,
  },
  telemetryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    fontFamily: 'monospace',
  },
  statusStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.accent,
    marginRight: 10,
  },
  statusDotDanger: {
    backgroundColor: colors.danger,
  },
  statusText: {
    fontSize: 13,
    color: colors.muted,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyText: {
    color: colors.muted,
    fontSize: 14,
    marginTop: 12,
  },
  devicesPanel: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  deviceTable: {
    gap: 0,
  },
  tableRowHead: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tableCell: {
    flex: 1,
    fontSize: 13,
    color: colors.muted,
  },
  deviceInfo: {
    flex: 1.5,
  },
  deviceName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  deviceId: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 2,
  },
  dangerText: {
    color: colors.danger,
    fontWeight: '600',
  },
  safeText: {
    color: colors.accent,
    fontWeight: '600',
  },
  emptyRow: {
    paddingVertical: 24,
    alignItems: 'center',
  },
});