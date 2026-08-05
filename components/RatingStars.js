import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const RatingStars = ({
  rating = 0,
  onRate,
  size = 24,
  readonly = false,
  color = '#f59e0b',
  maxStars = 5,
}) => {
  const stars = [];

  for (let i = 1; i <= maxStars; i++) {
    let iconName = 'star-outline';
    
    if (i <= rating) {
      iconName = 'star';
    } else if (i - 0.5 <= rating) {
      iconName = 'star-half-full';
    }

    const starElement = (
      <MaterialCommunityIcons
        name={iconName}
        size={size}
        color={color}
        style={styles.star}
      />
    );

    if (readonly) {
      stars.push(
        <View key={i} style={styles.starContainer}>
          {starElement}
        </View>
      );
    } else {
      stars.push(
        <TouchableOpacity
          key={i}
          activeOpacity={0.7}
          onPress={() => onRate && onRate(i)}
          style={styles.starContainer}
        >
          {starElement}
        </TouchableOpacity>
      );
    }
  }

  return <View style={styles.container}>{stars}</View>;
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starContainer: {
    padding: 2,
  },
  star: {
    marginHorizontal: 1,
  },
});

export default RatingStars;
