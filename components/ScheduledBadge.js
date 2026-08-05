import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

export default function ScheduledBadge({ date }) {
  return (
    <View style={styles.badge}>
      <MaterialCommunityIcons name="clock-outline" size={12} color="#f59e0b" />
      <Text style={styles.text}>
        {date ? `Scheduled: ${date}` : 'Scheduled'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef3c7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: 'flex-start',
    gap: 4,
  },
  text: {
    fontSize: 11,
    color: '#f59e0b',
    fontWeight: '700',
  },
});