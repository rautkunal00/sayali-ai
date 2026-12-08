import { useState, useEffect } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { useStore, Task } from '../index';

interface TaskItemProps {
  task: Task;
  onCancel: (id: string) => void;
  onPress: () => void;
}

const TaskItem = ({ task, onCancel, onPress }: TaskItemProps) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return '#2ecc71';
      case 'running': return '#f39c12';
      case 'failed': return '#e74c3c';
      case 'pending': return '#95a5a6';
      case 'canceled': return '#7f8c8d';
      default: return '#95a5a6';
    }
  };

  return (
    <TouchableOpacity style={styles.taskItem} onPress={onPress}>
      <View style={styles.taskHeader}>
        <Text style={styles.taskName}>{task.name}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(task.status) }]}>
          <Text style={styles.statusText}>{task.status}</Text>
        </View>
      </View>
      
      {task.description && (
        <Text style={styles.taskDescription}>{task.description}</Text>
      )}
      
      {task.status === 'running' && (
        <TouchableOpacity 
          style={styles.cancelButton} 
          onPress={() => onCancel(task.id)}
        >
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

export default function TasksScreen() {
  const { tasks, updateTask, removeTask } = useStore();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    // TODO: Fetch tasks from API
    setRefreshing(false);
  };

  const handleCancelTask = async (taskId: string) => {
    try {
      updateTask(taskId, { status: 'canceled' });
      // TODO: Call API to cancel task
    } catch (e) {
      Alert.alert('Error', 'Failed to cancel task');
    }
  };

  const renderTask = ({ item }: { item: Task }) => (
    <TaskItem 
      task={item} 
      onCancel={handleCancelTask}
      onPress={() => console.log('Task pressed', item.id)}
    />
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Tasks</Text>
      
      {tasks.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No tasks yet</Text>
          <Text style={styles.emptySubtext}>Tasks will appear here when created</Text>
        </View>
      ) : (
        <FlatList
          data={tasks}
          renderItem={renderTask}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    padding: 20,
  },
  list: {
    padding: 10,
  },
  taskItem: {
    backgroundColor: '#16213e',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  taskName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  taskDescription: {
    color: '#888',
    fontSize: 14,
    marginBottom: 10,
  },
  cancelButton: {
    marginTop: 10,
    padding: 8,
    backgroundColor: '#e74c3c',
    borderRadius: 6,
    alignItems: 'center',
  },
  cancelText: {
    color: '#fff',
    fontSize: 14,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    color: '#fff',
    marginBottom: 5,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
  },
});