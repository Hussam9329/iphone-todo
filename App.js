import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'mahami.tasks.v1';

function TodoScreen() {
  const [text, setText] = useState('');
  const [tasks, setTasks] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (saved) setTasks(JSON.parse(saved));
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)).catch(() => {});
  }, [tasks, loaded]);

  const addTask = () => {
    const title = text.trim();
    if (!title) return;
    setTasks((prev) => [{ id: Date.now().toString(), title, done: false }, ...prev]);
    setText('');
  };

  const toggleTask = (id) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  const deleteTask = (id) => setTasks((prev) => prev.filter((t) => t.id !== id));

  const doneCount = tasks.filter((t) => t.done).length;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <Text style={styles.title}>مهامي</Text>
          {tasks.length > 0 && (
            <Text style={styles.counter}>
              {doneCount} / {tasks.length}
            </Text>
          )}
        </View>

        <View style={styles.row}>
          <TextInput
            style={styles.input}
            value={text}
            onChangeText={setText}
            placeholder="اكتب مهمة جديدة"
            placeholderTextColor="#9AA0A6"
            onSubmitEditing={addTask}
            returnKeyType="done"
          />
          <Pressable
            style={({ pressed }) => [styles.addBtn, pressed && styles.pressed]}
            onPress={addTask}
            accessibilityLabel="إضافة مهمة"
          >
            <Text style={styles.addText}>+</Text>
          </Pressable>
        </View>

        <FlatList
          data={tasks}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            loaded ? <Text style={styles.empty}>ماكو مهام بعد</Text> : null
          }
          renderItem={({ item }) => (
            <View style={styles.task}>
              <Pressable
                style={styles.taskMain}
                onPress={() => toggleTask(item.id)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: item.done }}
              >
                <View style={[styles.check, item.done && styles.checkDone]}>
                  {item.done && <Text style={styles.checkMark}>✓</Text>}
                </View>
                <Text style={[styles.taskText, item.done && styles.done]}>{item.title}</Text>
              </Pressable>
              <Pressable
                onPress={() => deleteTask(item.id)}
                hitSlop={10}
                accessibilityLabel="حذف المهمة"
              >
                <Text style={styles.delete}>حذف</Text>
              </Pressable>
            </View>
          )}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <TodoScreen />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, paddingHorizontal: 20, backgroundColor: '#F2F2F7' },
  header: {
    flexDirection: 'row-reverse',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: 16,
    marginBottom: 20,
  },
  title: { fontSize: 34, fontWeight: '700', color: '#1C1C1E', writingDirection: 'rtl' },
  counter: { fontSize: 15, color: '#8E8E93', fontVariant: ['tabular-nums'], writingDirection: 'ltr' },
  row: { flexDirection: 'row-reverse', marginBottom: 16 },
  input: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    fontSize: 17,
    textAlign: 'right',
    writingDirection: 'rtl',
    color: '#1C1C1E',
  },
  addBtn: {
    backgroundColor: '#007AFF',
    width: 48,
    marginRight: 8,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pressed: { opacity: 0.7 },
  addText: { color: '#fff', fontSize: 26, fontWeight: '500', marginTop: -2 },
  list: { paddingBottom: 40 },
  empty: { textAlign: 'center', color: '#8E8E93', fontSize: 16, marginTop: 40 },
  task: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 8,
  },
  taskMain: { flex: 1, flexDirection: 'row-reverse', alignItems: 'center' },
  check: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#C7C7CC',
    marginLeft: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkDone: { backgroundColor: '#34C759', borderColor: '#34C759' },
  checkMark: { color: '#fff', fontSize: 14, fontWeight: '700' },
  taskText: { flex: 1, fontSize: 17, color: '#1C1C1E', textAlign: 'right', writingDirection: 'rtl' },
  done: { textDecorationLine: 'line-through', color: '#8E8E93' },
  delete: { color: '#FF3B30', fontSize: 15, marginRight: 12 },
});
