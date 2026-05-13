import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getExpenses, deleteExpense, getMonthlyTotal } from '../database/database';

const CATEGORY_CONFIG = {
  식비: { icon: '🍽️', color: '#FF6B6B', bg: '#FFF0F0' },
  교통: { icon: '🚌', color: '#20C997', bg: '#EDFAF5' },
  쇼핑: { icon: '🛍️', color: '#845EF7', bg: '#F3F0FF' },
  기타: { icon: '📌', color: '#F59F00', bg: '#FFF8E1' },
};

const DEFAULT_CONFIG = { icon: '📌', color: '#AAAAAA', bg: '#F5F5F5' };

const formatAmount = (amount) =>
  parseInt(amount, 10).toLocaleString('ko-KR') + '원';

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-');
  return `${year}년 ${parseInt(month, 10)}월 ${parseInt(day, 10)}일`;
};

const getCurrentMonthLabel = () => {
  const now = new Date();
  return `${now.getFullYear()}년 ${now.getMonth() + 1}월`;
};

export default function HistoryScreen() {
  const [expenses, setExpenses] = useState([]);
  const [monthlyTotal, setMonthlyTotal] = useState(0);

  const loadData = useCallback(async () => {
    try {
      const now = new Date();
      const [data, total] = await Promise.all([
        getExpenses(),
        getMonthlyTotal(now.getFullYear(), now.getMonth() + 1),
      ]);
      setExpenses(data);
      setMonthlyTotal(total);
    } catch (error) {
      console.error('데이터 로드 오류:', error);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const handleDelete = (id) => {
    Alert.alert('삭제 확인', '이 항목을 삭제할까요?', [
      { text: '취소', style: 'cancel' },
      {
        text: '삭제',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteExpense(id);
            loadData();
          } catch (error) {
            Alert.alert('오류', '삭제에 실패했습니다.');
          }
        },
      },
    ]);
  };

  const renderItem = ({ item }) => {
    const config = CATEGORY_CONFIG[item.category] || DEFAULT_CONFIG;
    return (
      <View style={styles.item}>
        <View style={[styles.iconBox, { backgroundColor: config.bg }]}>
          <Text style={styles.icon}>{config.icon}</Text>
        </View>
        <View style={styles.itemBody}>
          <View style={styles.itemTop}>
            <Text style={styles.categoryText}>{item.category}</Text>
            <Text style={[styles.amountText, { color: config.color }]}>
              {formatAmount(item.amount)}
            </Text>
          </View>
          <View style={styles.itemBottom}>
            <Text style={styles.dateText}>{formatDate(item.date)}</Text>
            {!!item.memo && (
              <Text style={styles.memoText} numberOfLines={1}>
                · {item.memo}
              </Text>
            )}
          </View>
        </View>
        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() => handleDelete(item.id)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={styles.deleteBtnText}>✕</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderEmpty = () => (
    <View style={styles.empty}>
      <Text style={styles.emptyEmoji}>📭</Text>
      <Text style={styles.emptyTitle}>내역이 없어요</Text>
      <Text style={styles.emptyDesc}>입력 탭에서 지출을 기록해보세요</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={expenses}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={[
          styles.list,
          expenses.length === 0 && styles.listEmpty,
        ]}
      />
      <View style={styles.footer}>
        <Text style={styles.footerLabel}>{getCurrentMonthLabel()} 총 지출</Text>
        <Text style={styles.footerAmount}>{formatAmount(monthlyTotal)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6FA',
  },
  list: {
    padding: 16,
    paddingBottom: 12,
  },
  listEmpty: {
    flexGrow: 1,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  icon: {
    fontSize: 22,
  },
  itemBody: {
    flex: 1,
  },
  itemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  categoryText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  amountText: {
    fontSize: 16,
    fontWeight: '700',
  },
  itemBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dateText: {
    fontSize: 12,
    color: '#AAAAAA',
  },
  memoText: {
    fontSize: 12,
    color: '#CCCCCC',
    flex: 1,
  },
  deleteBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFF0F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  deleteBtnText: {
    color: '#FF4444',
    fontSize: 11,
    fontWeight: '800',
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 60,
  },
  emptyEmoji: {
    fontSize: 52,
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#444444',
    marginBottom: 6,
  },
  emptyDesc: {
    fontSize: 14,
    color: '#AAAAAA',
  },
  footer: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#888888',
  },
  footerAmount: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1A1A1A',
  },
});
