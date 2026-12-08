import { useState, useEffect } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { useStore, MemoryItem } from '../index';

export default function MemoryScreen() {
  const { memoryItems, addMemoryItem, refreshMemory } = useStore();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshMemory();
    setRefreshing(false);
  };

  const renderItem = ({ item }: { item: MemoryItem }) => (
    <TouchableOpacity style={styles.item}>
      <Text style={styles.itemContent}>{item.content}</Text>
      <Text style={styles.itemMeta}>
        {new Date(item.createdAt).toLocaleString()}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Memory</Text>
      
      {memoryItems.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No memories yet</Text>
          <Text style={styles.emptySubtext}>Memory items will appear when created</Text>
        </View>
      ) : (
        <FlatList
          data={memoryItems}
          renderItem={renderItem}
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
  item: {
    backgroundColor: '#16213e',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
  },
  itemContent: {
    fontSize: 14,
    color: '#fff',
    marginBottom: 5,
  },
  itemMeta: {
    fontSize: 12,
    color: '#888',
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