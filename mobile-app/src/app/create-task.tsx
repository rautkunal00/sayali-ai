import { StyleSheet, View, Text, TouchableOpacity, FlatList, Alert } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { useStore } from '../stores/useStore';

export default function CreateTaskScreen() {
  const { user } = useAuth();
  const { connected } = useSocket();
  const { addTask, tasks } = useStore();
  
  const handleCreateTask = () => {
    if (!user) {
      Alert.alert('Error', 'You must be logged in to create tasks');
      return;
    }
    
    const newTask = {
      id: Date.now().toString(),
      name: `Task ${tasks.length + 1}`,
      description: 'Auto-generated task',
      type: 'general',
      status: 'pending' as const,
      createdAt: new Date().toISOString(),
    };
    
    addTask(newTask);
    router.back();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create Task</Text>
      
      <View style={styles.card}>
        <Text style={styles.label}>Connection Status: {connected ? 'Connected' : 'Offline'}</Text>
        
        <TouchableOpacity style={styles.button} onPress={handleCreateTask}>
          <Text style={styles.buttonText}>Create Task</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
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
    padding: 20,
    alignItems: 'center',
  },
  label: {
    color: '#888',
    fontSize: 14,
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#4a90d9',
    padding: 15,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});