import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { socket } from '../../services/socket';
import { AlertTriangle, CheckCheck, MapPin, Clock, RefreshCw } from 'lucide-react-native';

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
  rose: '#f43f5e',
};

export default function AlertsScreen() {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAlerts = async () => {
    try {
      const data = await api.get('/alerts');
      setAlerts(data.alerts);
    } catch (e) {
      console.error('Alerts fetch error:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
    const onAlert = (a) => setAlerts((c) => [a, ...c]);
    socket.on('alert:new', onAlert);
    return () => socket.off('alert:new', onAlert);
  }, []);

  const ack = async (id) => {
    try {
      await api.patch(`/alerts/${id}/acknowledge`);
      setAlerts((c) => c.map((a) => (a._id === id ? { ...a, acknowledged: true } : a)));
    } catch (e) {
      console.error('Ack error:', e);
    }
  };

  const ackAll = async () => {
    try {
      await api.patch('/alerts/acknowledge-all');
      setAlerts((c) => c.map((a) => ({ ...a, acknowledged: true })));
    } catch (e) {
      console.error('Ack all error:', e);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchAlerts();
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading alerts...</Text>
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
          <Text style={styles.eyebrow}>SAFETY</Text>
          <Text style={styles.title}>Alerts</Text>
          <Text style={styles.subtitle}>Geofence exits raised by your own transmitter network</Text>
        </View>
        <TouchableOpacity style={styles.ackAllBtn} onClick={ackAll} disabled={alerts.every(a => a.acknowledged)}>
          <CheckCheck size={18} color={colors.text} style={{marginRight: 6}} />
          <Text style={styles.ackAllBtnText}>Mark All Read</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.panel}>
        {alerts.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <CheckCheck size={48} color={colors.accent} />
            </View>
            <Text style={styles.emptyTitle}>No Alerts</Text>
            <Text style={styles.emptyText}>Your network is inside the configured safe radius</Text>
          </View>
        ) : (
          <FlatList
            data={alerts}
            keyExtractor={(item) => item._id}
            renderItem={({ item }) => <AlertItem alert={item} onAck={ack} />}
            ListEmptyComponent={() => null}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </ScrollView>
  );
}

function AlertItem({ alert, onAck }) {
  const isAcknowledged = alert.acknowledged;
  return (
    <TouchableOpacity
      style={[
        styles.alertItem,
        isAcknowledged && styles.alertItemRead,
      ]}
    >
      <View style={styles.alertIcon}>
        <AlertTriangle size={22} color={isAcknowledged ? colors.muted : colors.danger} />
      </View>
      <View style={styles.alertMain} flex={1}>
        <View style={styles.alertTitleRow}>
          <Text style={styles.alertTitle}>
            {alert.transmitterId?.name || 'Transmitter'}
          </Text>
          <Text style={styles.alertTime}>
            {new Date(alert.timestamp).toLocaleString()}
          </Text>
        </View>
        <Text style={styles.alertMessage}>{alert.message}</Text>
        <View style={styles.alertMeta}>
          <View style={styles.metaItem}>
            <MapPin size={13} color={colors.muted} style={{marginRight: 4}} />
            <Text style={styles.metaText}>{alert.distanceKm.toFixed(2)} km away</Text>
          </View>
          <View style={styles.metaItem}>
            <Clock size={13} color={colors.muted} style={{marginRight: 4}} />
            <Text style={styles.metaText}>Threshold {alert.thresholdKm.toFixed(1)} km</Text>
          </View>
        </View>
        {!isAcknowledged && (
          <TouchableOpacity style={styles.ackBtn} onPress={() => onAck(alert._id)}>
            <CheckCheck size={16} color="white" style={{marginRight: 6}} />
            <Text style={styles.ackBtnText}>Acknowledge</Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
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
  ackAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 4,
  },
  ackAllBtnText: {
    color: 'white',
    fontSize: 13,
    fontWeight: '600',
  },
  panel: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 24,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 6,
  },
  emptyText: {
    color: colors.muted,
    fontSize: 14,
    textAlign: 'center',
  },
  alertItem: {
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  alertItemRead: {
    opacity: 0.6,
    backgroundColor: '#152234',
  },
  alertIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  alertMain: {
    flex: 1,
    justifyContent: 'center',
  },
  alertTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  alertTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  alertTime: {
    fontSize: 11,
    color: colors.muted,
  },
  alertMessage: {
    fontSize: 13,
    color: colors.muted,
    marginBottom: 8,
    lineHeight: 18,
  },
  alertMeta: {
    flexDirection: 'row',
    gap: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 11,
    color: colors.muted,
  },
  ackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  ackBtnText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
});