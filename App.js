import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, Text, View, FlatList, TouchableOpacity, 
  Modal, TextInput, Alert, SafeAreaView, StatusBar, ScrollView 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

// --- MÔ TẢ DỮ LIỆU (DATA MODEL) ---
// Habit structure:
// {
//   id: string,
//   title: string,
//   icon: string,
//   description: string,
//   frequency: 'daily' | 'weekly' | 'custom',
//   color: string,
//   completedDates: [], // Danh sách ngày đã hoàn thành (YYYY-MM-DD)
//   streak: number
// }

export default function App() {
  const [habits, setHabits] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  
  // State cho form thêm mới (FR-1)
  const [newHabitTitle, setNewHabitTitle] = useState('');
  const [newHabitDesc, setNewHabitDesc] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('run');
  const [selectedColor, setSelectedColor] = useState('#4F46E5');
  const [selectedFrequency, setSelectedFrequency] = useState('daily');

  // Danh sách Icon mẫu để chọn (FR-1)
  const iconList = ['run', 'book-open-variant', 'water', 'meditation', 'dumbbell', 'bed', 'music', 'code-tags'];
  const colorList = ['#4F46E5', '#EF4444', '#10B981', '#F59E0B', '#EC4899'];

  // Lấy ngày hiện tại format YYYY-MM-DD
  const getTodayDate = () => {
    return new Date().toISOString().split('T')[0];
  };

  // --- FR-1: CREATE HABITS ---
  const addHabit = () => {
    if (!newHabitTitle.trim()) {
      Alert.alert("Lỗi", "Tiêu đề không được để trống!");
      return;
    }

    const newHabit = {
      id: Date.now().toString(),
      title: newHabitTitle,
      description: newHabitDesc,
      icon: selectedIcon,
      frequency: selectedFrequency, // FR-1: Target frequency
      color: selectedColor,
      completedDates: [],
      streak: 0,
      createdAt: getTodayDate() // FR-1: Start date default today
    };

    setHabits([...habits, newHabit]);
    resetForm();
    setModalVisible(false);
  };

  const resetForm = () => {
    setNewHabitTitle('');
    setNewHabitDesc('');
    setSelectedIcon('run');
    setSelectedFrequency('daily');
  };

  // --- FR-2: DELETE HABITS ---
  const deleteHabit = (id) => {
    Alert.alert(
      "Xóa thói quen",
      "Bạn có chắc chắn muốn xóa vĩnh viễn không?",
      [
        { text: "Hủy", style: "cancel" },
        { 
          text: "Xóa", 
          style: "destructive", 
          onPress: () => setHabits(habits.filter(h => h.id !== id)) 
        }
      ]
    );
  };

  // --- FR-4: MARK HABIT AS COMPLETED & FR-6: STREAK TRACKING ---
  const toggleCompletion = (id) => {
    const today = getTodayDate();
    
    setHabits(habits.map(habit => {
      if (habit.id === id) {
        const isCompletedToday = habit.completedDates.includes(today);
        let newDates;
        let newStreak = habit.streak;

        if (isCompletedToday) {
          // Nếu đã xong -> Bỏ tích (Undo)
          newDates = habit.completedDates.filter(d => d !== today);
          // Logic giảm streak đơn giản (thực tế cần tính toán lại dựa trên lịch sử)
          newStreak = Math.max(0, newStreak - 1); 
        } else {
          // Nếu chưa xong -> Tích hoàn thành
          newDates = [...habit.completedDates, today];
          newStreak += 1;
        }

        return { ...habit, completedDates: newDates, streak: newStreak };
      }
      return habit;
    }));
  };

  // Render từng item trong list (FR-3)
  const renderHabitItem = ({ item }) => {
    const isCompletedToday = item.completedDates.includes(getTodayDate());

    return (
      <View style={[styles.card, { borderLeftColor: item.color, borderLeftWidth: 5 }]}>
        {/* FR-3: Icon */}
        <View style={[styles.iconContainer, { backgroundColor: item.color + '20' }]}>
          <MaterialCommunityIcons name={item.icon} size={28} color={item.color} />
        </View>

        <View style={styles.infoContainer}>
          {/* FR-3: Title */}
          <Text style={styles.habitTitle}>{item.title}</Text>
          {item.description ? <Text style={styles.habitDesc}>{item.description}</Text> : null}
          
          {/* FR-3: Streak Count */}
          <View style={styles.statsRow}>
            <MaterialCommunityIcons name="fire" size={16} color="#F59E0B" />
            <Text style={styles.streakText}>{item.streak} ngày liên tiếp</Text>
          </View>
        </View>

        {/* FR-4: Mark Habit as Completed */}
        <TouchableOpacity onPress={() => toggleCompletion(item.id)}>
          <MaterialCommunityIcons 
            name={isCompletedToday ? "check-circle" : "circle-outline"} 
            size={36} 
            color={isCompletedToday ? item.color : "#ccc"} 
          />
        </TouchableOpacity>
        
        {/* Nút xóa (FR-2) - Giữ lâu để xóa */}
        <TouchableOpacity 
          onPress={() => deleteHabit(item.id)} 
          style={styles.deleteBtn}
        >
           <MaterialCommunityIcons name="trash-can-outline" size={20} color="#999" />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      <View style={styles.header}>
        <Text style={styles.headerTitle}>HabitTracker Pro</Text>
        <TouchableOpacity onPress={() => setModalVisible(true)} style={styles.addButton}>
          <MaterialCommunityIcons name="plus" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* FR-3: Habit List View */}
      <FlatList
        data={habits}
        renderItem={renderHabitItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>Chưa có thói quen nào. Hãy tạo mới!</Text>
          </View>
        }
      />

      {/* MODAL TẠO THÓI QUEN (FR-1) */}
      <Modal visible={modalVisible} animationType="slide">
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Tạo Thói Quen Mới</Text>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <MaterialCommunityIcons name="close" size={28} color="#333" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.formContainer}>
            {/* Title (Required) */}
            <Text style={styles.label}>Tên thói quen *</Text>
            <TextInput 
              style={styles.input} 
              placeholder="Ví dụ: Đọc sách, Tập gym..." 
              value={newHabitTitle}
              onChangeText={setNewHabitTitle}
            />

            {/* Description (Optional) */}
            <Text style={styles.label}>Mô tả</Text>
            <TextInput 
              style={styles.input} 
              placeholder="Ghi chú thêm..." 
              value={newHabitDesc}
              onChangeText={setNewHabitDesc}
            />

            {/* Icon Selection */}
            <Text style={styles.label}>Chọn biểu tượng *</Text>
            <View style={styles.selectionRow}>
              {iconList.map(icon => (
                <TouchableOpacity 
                  key={icon} 
                  onPress={() => setSelectedIcon(icon)}
                  style={[styles.iconOption, selectedIcon === icon && styles.selectedOption]}
                >
                  <MaterialCommunityIcons name={icon} size={24} color={selectedIcon === icon ? "#fff" : "#555"} />
                </TouchableOpacity>
              ))}
            </View>

            {/* Frequency */}
            <Text style={styles.label}>Tần suất</Text>
            <View style={styles.selectionRow}>
              {['daily', 'weekly'].map(freq => (
                <TouchableOpacity 
                  key={freq} 
                  onPress={() => setSelectedFrequency(freq)}
                  style={[styles.freqOption, selectedFrequency === freq && styles.selectedFreq]}
                >
                  <Text style={{color: selectedFrequency === freq ? '#fff' : '#333'}}>
                    {freq === 'daily' ? 'Hằng ngày' : 'Hằng tuần'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            
            {/* Color Theme */}
            <Text style={styles.label}>Màu chủ đạo</Text>
            <View style={styles.selectionRow}>
              {colorList.map(color => (
                <TouchableOpacity 
                  key={color} 
                  onPress={() => setSelectedColor(color)}
                  style={[styles.colorOption, {backgroundColor: color}, selectedColor === color && styles.selectedColorOption]}
                />
              ))}
            </View>

            <TouchableOpacity style={styles.saveButton} onPress={addHabit}>
              <Text style={styles.saveButtonText}>Lưu Thói Quen</Text>
            </TouchableOpacity>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 20, backgroundColor: '#fff', elevation: 2
  },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#111' },
  addButton: { backgroundColor: '#4F46E5', padding: 10, borderRadius: 50 },
  
  listContent: { padding: 16 },
  card: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    padding: 16, borderRadius: 12, marginBottom: 12, elevation: 1,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5
  },
  iconContainer: { padding: 10, borderRadius: 10, marginRight: 12 },
  infoContainer: { flex: 1 },
  habitTitle: { fontSize: 18, fontWeight: '600', color: '#1F2937' },
  habitDesc: { fontSize: 14, color: '#6B7280', marginTop: 2 },
  statsRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  streakText: { fontSize: 12, color: '#F59E0B', marginLeft: 4, fontWeight: 'bold' },
  deleteBtn: { marginLeft: 10 },

  emptyState: { alignItems: 'center', marginTop: 50 },
  emptyText: { color: '#9CA3AF', fontSize: 16 },

  // Modal Styles
  modalContainer: { flex: 1, backgroundColor: '#fff' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, borderBottomWidth: 1, borderColor: '#eee' },
  modalTitle: { fontSize: 20, fontWeight: 'bold' },
  formContainer: { padding: 20 },
  label: { fontSize: 16, fontWeight: '600', color: '#374151', marginTop: 16, marginBottom: 8 },
  input: { backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E5E7EB', padding: 12, borderRadius: 8, fontSize: 16 },
  selectionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  iconOption: { padding: 10, borderRadius: 8, borderWidth: 1, borderColor: '#E5E7EB' },
  selectedOption: { backgroundColor: '#4F46E5', borderColor: '#4F46E5' },
  freqOption: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1, borderColor: '#E5E7EB' },
  selectedFreq: { backgroundColor: '#4F46E5', borderColor: '#4F46E5' },
  colorOption: { width: 40, height: 40, borderRadius: 20 },
  selectedColorOption: { borderWidth: 3, borderColor: '#333' },
  saveButton: { backgroundColor: '#4F46E5', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 30, marginBottom: 50 },
  saveButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});