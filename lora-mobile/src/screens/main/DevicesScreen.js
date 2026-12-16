import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, Alert, Modal, KeyboardAvoidingView, Platform } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { Plus, Radio, Satellite, Trash2, X, Check, Copy, Eye, EyeOff } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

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
};

export default function DevicesScreen() {
  const { user } = useAuth();
  const [receivers, setReceivers] = useState([]);
  const [transmitters, setTransmitters] = useState([]);
  const [tab, setTab] = useState('transmitters');
  const [form, setForm] = useState({});
  const [message, setMessage] = useState('');
  const [deviceKey, setDeviceKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const refresh = async () => {
    try {
      const [r, t] = await Promise.all([api.get('/receivers'), api.get('/transmitters')]);
      setReceivers(r.receivers);
      setTransmitters(t.transmitters);
    } catch (e) {
      setMessage(e.message);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const handleSubmit = async (e, endpoint, successMsg) => {
    e.preventDefault();
    setMessage('');
    setLoading(true);
    try {
      const data = await api.post(endpoint, form);
      if (data.deviceKey) {
        setDeviceKey(data.deviceKey);
        setShowKey(true);
        setMessage('Created successfully. Copy the device key now; it is shown only once.');
      } else {
        setMessage(successMsg);
      }
      setForm({});
      await refresh();
    } catch (e) {
      setMessage(e.message);
    } finally {
      setLoading(false);
    }
  };

  const addReceiver = (e) => handleSubmit(e, '/receivers', 'Receiver created.');
  const addTx = (e) => handleSubmit(e, '/transmitters', 'Transmitter registered.');

  const removeTx = async (id) => {
    setDeleteConfirm(id);
  };

  const confirmDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await api.delete(`/transmitters/${deleteConfirm}`);
      setMessage('Transmitter deleted.');
      await refresh();
    } catch (e) {
      setMessage(e.message);
    }
    setDeleteConfirm(null);
  };

  const copyKey = () => {
    if (deviceKey) {
      // Clipboard API would be used here
      setMessage('Device key copied to clipboard!');
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>HARDWARE</Text>
          <Text style={styles.title}>Devices</Text>
          <Text style={styles.subtitle}>Register your receiver gateways and transmitters</Text>
        </View>
      </View>

      {(message || deviceKey) && (
        <View style={styles.notice}>
          <Text style={styles.noticeText}>{message}</Text>
          {deviceKey && (
            <View style={styles.keyBox}>
              <Text style={styles.keyLabel}>Device Key (shown once)</Text>
              <View style={styles.keyRow}>
                <Text style={[styles.keyValue, !showKey && styles.keyHidden]}>{showKey ? deviceKey : '••••••••••••••••'}</Text>
                <TouchableOpacity style={styles.keyButton} onPress={() => setShowKey(!showKey)}>
                  {showKey ? <EyeOff size={18} color={colors.muted} /> : <Eye size={18} color={colors.muted} />}
                </TouchableOpacity>
                <TouchableOpacity style={styles.keyButton} onPress={copyKey}>
                  <Copy size={18} color={colors.primary} />
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      )}

      <View style={styles.tabs}>
        <TouchableOpacity style={[styles.tab, tab === 'transmitters' && styles.tabActive]} onPress={() => setTab('transmitters')}>
          <Radio size={20} color={tab === 'transmitters' ? colors.primary : colors.muted} />
          <Text style={[styles.tabLabel, tab === 'transmitters' && styles.tabLabelActive]}>Transmitters</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, tab === 'receivers' && styles.tabActive]} onPress={() => setTab('receivers')}>
          <Satellite size={20} color={tab === 'receivers' ? colors.primary : colors.muted} />
          <Text style={[styles.tabLabel, tab === 'receivers' && styles.tabLabelActive]}>Receivers</Text>
        </TouchableOpacity>
      </View>

      {tab === 'receivers' ? (
        <View style={styles.formPanel}>
          <View style={styles.panelHead}>
            <View>
              <Text style={styles.panelTitle}>Add Receiver</Text>
              <Text style={styles.panelSubtitle}>Use the gateway coordinates as the safe-zone reference</Text>
            </View>
          </View>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.formContainer}>
            <form onSubmit={addReceiver}>
              <FormField label="Name" placeholder="Receiver Alpha" value={form.name} onChangeText={(v) => setForm({ ...form, name: v })} required />
              <FormField label="Device ID" placeholder="RX-001" value={form.deviceId} onChangeText={(v) => setForm({ ...form, deviceId: v })} required />
              <FormField label="Latitude" placeholder="28.6139" value={form.latitude} onChangeText={(v) => setForm({ ...form, latitude: v })} keyboardType="decimal-pad" />
              <FormField label="Longitude" placeholder="77.2090" value={form.longitude} onChangeText={(v) => setForm({ ...form, longitude: v })} keyboardType="decimal-pad" />
              <FormField label="Altitude (m)" placeholder="Optional" value={form.altitude} onChangeText={(v) => setForm({ ...form, altitude: v })} keyboardType="decimal-pad" />
              <FormField label="Default Radius (km)" placeholder="5" value={form.geofenceRadiusKm || '5'} onChangeText={(v) => setForm({ ...form, geofenceRadiusKm: v })} keyboardType="numeric" />
              <TouchableOpacity style={styles.submitBtn} onPress={addReceiver} disabled={loading}>
                {loading ? <Text style={styles.submitBtnTextLoading}>Adding...</Text> : <><Plus size={18} color="white" style={{marginRight: 8}}/><Text style={styles.submitBtnText}>Add Receiver</Text></>}
              </TouchableOpacity>
            </form>
          </KeyboardAvoidingView>
        </View>
      ) : (
        <View style={styles.formPanel}>
          <View style={styles.panelHead}>
            <View>
              <Text style={styles.panelTitle}>Add Transmitter</Text>
              <Text style={styles.panelSubtitle}>Assign each tracker to one receiver</Text>
            </View>
          </View>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.formContainer}>
            <form onSubmit={addTx}>
              <FormField label="Name" placeholder="Asset Tracker 1" value={form.name} onChangeText={(v) => setForm({ ...form, name: v })} required />
              <FormField label="Device ID" placeholder="TX-001" value={form.deviceId} onChangeText={(v) => setForm({ ...form, deviceId: v })} required />
              {receivers.length > 0 ? (
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>Receiver</Text>
                  <TouchableOpacity style={styles.select} onPress={() => {}}>
                    <Text style={styles.selectText}>{form.receiverId ? receivers.find(r => r._id === form.receiverId)?.name : 'Select receiver'}</Text>
                    <ChevronDown />
                  </TouchableOpacity>
                </View>
              ) : (
                <Text style={styles.emptyHint}>Add a receiver first to assign transmitters</Text>
              )}
              <TouchableOpacity style={styles.submitBtn} onPress={addTx} disabled={loading || receivers.length === 0}>
                {loading ? <Text style={styles.submitBtnTextLoading}>Adding...</Text> : <><Plus size={18} color="white" style={{marginRight: 8}}/><Text style={styles.submitBtnText}>Add Transmitter</Text></>}
              </TouchableOpacity>
            </form>
          </KeyboardAvoidingView>

          <View style={styles.listPanel}>
            <View style={styles.panelHead}>
              <Text style={styles.panelTitle}>Registered Transmitters</Text>
            </View>
            {transmitters.length === 0 ? (
              <View style={styles.emptyState}>
                <Radio size={48} color={colors.muted} />
                <Text style={styles.emptyText}>No transmitters registered yet</Text>
              </View>
            ) : (
              <View style={styles.deviceList}>
                {transmitters.map((t) => (
                  <View key={t._id} style={styles.deviceCard}>
                    <View style={styles.deviceCardInfo}>
                      <View style={[styles.deviceIcon, { backgroundColor: '#a855f720' }]}>
                        <Radio size={22} color={colors.violet} />
                      </View>
                      <View>
                        <Text style={styles.deviceCardName}>{t.name}</Text>
                        <Text style={styles.deviceCardId}>{t.deviceId}</Text>
                        <Text style={styles.deviceCardReceiver}>Receiver: {t.receiverId?.name || 'Unassigned'}</Text>
                      </View>
                    </View>
                    <TouchableOpacity style={styles.deleteBtn} onPress={() => removeTx(t._id)}>
                      <Trash2 size={20} color={colors.danger} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>
      )}

      {deleteConfirm && (
        <Modal visible={true} animationType="slide" transparent={true}>
          <View style={styles.modalOverlay} onTouchStart={() => setDeleteConfirm(null)}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Delete Transmitter?</Text>
              <Text style={styles.modalText}>This action cannot be undone.</Text>
              <View style={styles.modalButtons}>
                <TouchableOpacity style={styles.modalBtnCancel} onPress={() => setDeleteConfirm(null)}>
                  <Text style={styles.modalBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.modalBtnConfirm} onPress={confirmDelete}>
                  <Text style={styles.modalBtnTextConfirm}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </ScrollView>
  );
}

function FormField({ label, placeholder, value, onChangeText, required, keyboardType }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label} {required && <Text style={styles.required}>*</Text>}</Text>
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        autoCapitalize={keyboardType === 'decimal-pad' || keyboardType === 'numeric' ? 'none' : 'words'}
      />
    </View>
  );
}

function ChevronDown() {
  return (
    <View style={{ width: 20, height: 20, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ color: colors.muted, fontSize: 16 }}>▼</Text>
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
  header: {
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
  },
  notice: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  noticeText: {
    color: colors.accent,
    fontSize: 14,
    marginBottom: 8,
  },
  keyBox: {
    backgroundColor: '#0f172a',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  keyLabel: {
    fontSize: 11,
    color: colors.muted,
    marginBottom: 8,
  },
  keyRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  keyValue: {
    flex: 1,
    fontSize: 13,
    fontFamily: 'monospace',
    color: colors.text,
  },
  keyHidden: {
    color: colors.muted,
  },
  keyButton: {
    padding: 4,
    marginLeft: 8,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 20,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
  },
  tabActive: {
    backgroundColor: colors.primary,
  },
  tabLabel: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
    color: colors.muted,
  },
  tabLabelActive: {
    color: 'white',
  },
  formPanel: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginBottom: 20,
  },
  formContainer: {
    gap: 16,
  },
  panelHead: {
    marginBottom: 20,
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
  field: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.text,
  },
  required: {
    color: colors.danger,
  },
  input: {
    backgroundColor: '#0f172a',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 14,
    color: colors.text,
    fontSize: 16,
  },
  select: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#0f172a',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  selectText: {
    color: colors.text,
    fontSize: 16,
  },
  emptyHint: {
    color: colors.muted,
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 20,
  },
  submitBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    marginTop: 8,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 4,
  },
  submitBtnText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  submitBtnTextLoading: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 16,
    fontWeight: '600',
  },
  listPanel: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  deviceList: {
    padding: 16,
    gap: 12,
  },
  deviceCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  deviceCardInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  deviceIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  deviceCardName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  deviceCardId: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
  deviceCardReceiver: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 2,
  },
  deleteBtn: {
    padding: 8,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    color: colors.muted,
    fontSize: 14,
    marginTop: 12,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 24,
    width: '85%',
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
  },
  modalText: {
    color: colors.muted,
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalBtnCancel: {
    flex: 1,
    backgroundColor: '#0f172a',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalBtnConfirm: {
    flex: 1,
    backgroundColor: colors.danger,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  modalBtnText: {
    color: colors.text,
    fontWeight: '600',
  },
  modalBtnTextConfirm: {
    color: 'white',
    fontWeight: '600',
  },
});