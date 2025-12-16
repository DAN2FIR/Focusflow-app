
import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { Card } from './ui/Card';

interface HabitsPerformanceChartProps {
  data: { date: string; score: number }[];
}

export const HabitsPerformanceChart: React.FC<HabitsPerformanceChartProps> = ({ data }) => {
  const maxScore = 100;
  const chartHeight = 100;

  return (
    <Card style={styles.container}>
      <View style={styles.chartArea}>
        {data.map((item, index) => {
          const height = (item.score / maxScore) * chartHeight;
          return (
            <View key={index} style={styles.barContainer}>
              <View style={styles.barBackground}>
                <View 
                  style={[
                    styles.barFill, 
                    { height: `${Math.max(5, (item.score / maxScore) * 100)}%` }
                  ]} 
                />
              </View>
              <Text style={styles.label}>{item.date.split(' ')[0]}</Text>
            </View>
          );
        })}
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#1A1A1A',
  },
  chartArea: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 140,
  },
  barContainer: {
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 2,
  },
  barBackground: {
    width: 8,
    height: 100,
    backgroundColor: '#333',
    borderRadius: 4,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    backgroundColor: '#FFD700',
    borderRadius: 4,
  },
  label: {
    color: '#6B7280',
    fontSize: 10,
    marginTop: 8,
    textAlign: 'center',
  }
});

export default HabitsPerformanceChart;
