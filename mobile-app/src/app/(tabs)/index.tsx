import { useSocket } from '../../contexts/SocketContext';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';

export default function DashboardScreen() {
  const { connected, status } = useSocket();

  return (
    <View style={styles.dashboard}>
      <Text style={styles.title}>Dashboard</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Connection Status</Text>
        <View style={styles.statusRow}>
          <Text style={styles.statusText}>Backend:</Text>
          <View style={[styles.statusDot, { backgroundColor: connected ? '#2ecc71' : '#e74c3c' }]} />
          <Text style={styles.statusText}>{connected ? 'Connected' : 'Offline'}</Text>
        </View>
      </View>

      {status && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>System Info</Text>
          <Text style={styles.infoText}>OS: {status.systemInfo?.os || 'Unknown'}</Text>
          <Text style={styles.infoText}>CPU: {status.systemInfo?.cpu?.cores || '?'} cores</Text>
          <Text style={styles.infoText}>Memory: {Math.floor((status.systemInfo?.memory?.total || 0) / (1024 * 1024))} MB</Text>
          <Text style={styles.infoText}>System Load: {status.systemLoad?.toFixed(1) || '0'}%</Text>
        </View>
      )}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Quick Actions</Text>
        <TouchableOpacity style={styles.actionButton}>
          <Text style={styles.actionText}>Take Screenshot</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dashboard: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#16213e',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 10,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    color: '#888',
    fontSize: 14,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginHorizontal: 8,
  },
  infoText: {
    color: '#888',
    fontSize: 14,
    marginBottom: 5,
  },
  actionButton: {
    backgroundColor: '#4a90d9',
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
    alignItems: 'center',
  },
  actionText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
});