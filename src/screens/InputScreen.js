import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { addExpense } from '../database/database';

const CATEGORIES = [
  { label: '식비', icon: '🍽️' },
  { label: '교통', icon: '🚌' },
  { label: '쇼핑', icon: '🛍️' },
  { label: '기타', icon: '📌' },
];

const getTodayDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatAmountDisplay = (value) => {
  const num = value.replace(/[^0-9]/g, '');
  if (!num) return '';
  return parseInt(num, 10).toLocaleString('ko-KR');
};

export default function InputScreen() {
  const [amountDisplay, setAmountDisplay] = useState('');
  const [category, setCategory] = useState('식비');
  const [memo, setMemo] = useState('');
  const [date, setDate] = useState(getTodayDate());

  const handleAmountChange = (text) => {
    const formatted = formatAmountDisplay(text);
    setAmountDisplay(formatted);
  };

  const getNumericAmount = () => {
    return parseInt(amountDisplay.replace(/,/g, ''), 10);
  };

  const handleSave = async () => {
    const numericAmount = getNumericAmount();
    if (!amountDisplay || isNaN(numericAmount) || numericAmount <= 0) {
      Alert.alert('입력 오류', '금액을 올바르게 입력해주세요.');
      return;
    }
    if (!date.match(/^\d{4}-\d{2}-\d{2}$/)) {
      Alert.alert('입력 오류', '날짜를 YYYY-MM-DD 형식으로 입력해주세요.\n예) 2025-05-13');
      return;
    }

    try {
      await addExpense(numericAmount, category, memo, date);
      Alert.alert('저장 완료', '지출이 기록되었습니다! 💰', [
        {
          text: '확인',
          onPress: () => {
            setAmountDisplay('');
            setMemo('');
            setDate(getTodayDate());
            setCategory('식비');
          },
        },
      ]);
    } catch (error) {
      Alert.alert('오류', '저장에 실패했습니다. 다시 시도해주세요.');
      console.error(error);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* 금액 */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>금액</Text>
          <View style={styles.amountRow}>
            <TextInput
              style={styles.amountInput}
              placeholder="0"
              placeholderTextColor="#CCCCCC"
              keyboardType="number-pad"
              value={amountDisplay}
              onChangeText={handleAmountChange}
            />
            <Text style={styles.wonLabel}>원</Text>
          </View>
        </View>

        {/* 카테고리 */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>카테고리</Text>
          <View style={styles.categoryRow}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.label}
                style={[
                  styles.categoryChip,
                  category === cat.label && styles.categoryChipActive,
                ]}
                onPress={() => setCategory(cat.label)}
                activeOpacity={0.7}
              >
                <Text style={styles.categoryChipIcon}>{cat.icon}</Text>
                <Text
                  style={[
                    styles.categoryChipLabel,
                    category === cat.label && styles.categoryChipLabelActive,
                  ]}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* 메모 */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>메모 (선택)</Text>
          <TextInput
            style={styles.memoInput}
            placeholder="어디서 쓴 돈인가요?"
            placeholderTextColor="#CCCCCC"
            value={memo}
            onChangeText={setMemo}
            multiline
            maxLength={100}
          />
        </View>

        {/* 날짜 */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>날짜</Text>
          <TextInput
            style={styles.dateInput}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#CCCCCC"
            value={date}
            onChangeText={setDate}
            maxLength={10}
          />
        </View>

        {/* 저장 버튼 */}
        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSave}
          activeOpacity={0.85}
        >
          <Text style={styles.saveButtonText}>저장하기</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6FA',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#AAAAAA',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  amountInput: {
    flex: 1,
    fontSize: 36,
    fontWeight: '700',
    color: '#1A1A1A',
    padding: 0,
  },
  wonLabel: {
    fontSize: 22,
    fontWeight: '500',
    color: '#555555',
    marginLeft: 6,
  },
  categoryRow: {
    flexDirection: 'row',
    gap: 8,
  },
  categoryChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#F5F6FA',
    borderWidth: 1.5,
    borderColor: '#EEEEEE',
  },
  categoryChipActive: {
    backgroundColor: '#EBF2FF',
    borderColor: '#4A90E2',
  },
  categoryChipIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  categoryChipLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#888888',
  },
  categoryChipLabelActive: {
    color: '#4A90E2',
  },
  memoInput: {
    fontSize: 15,
    color: '#1A1A1A',
    minHeight: 60,
    textAlignVertical: 'top',
    padding: 0,
    lineHeight: 22,
  },
  dateInput: {
    fontSize: 17,
    fontWeight: '500',
    color: '#1A1A1A',
    padding: 0,
  },
  saveButton: {
    backgroundColor: '#4A90E2',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#4A90E2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
