import React from 'react';
import { Box, Chip } from '../ui';

interface QueueTabsProps {
  tabs: string[];
  activeTab: string;
  onTabPress: (tab: string) => void;
}

export const QueueTabs = ({ tabs, activeTab, onTabPress }: QueueTabsProps) => {
  return (
    <Box style={styles.container} gap={12}>
      {tabs.map((tab) => (
        <Chip
          key={tab}
          variant={activeTab === tab ? 'selected' : 'default'}
          onPress={() => onTabPress(tab)}
        >
          {tab}
        </Chip>
      ))}
    </Box>
  );
};

const styles = {
  container: {
    flexDirection: 'row',
    paddingHorizontal: 4,
    paddingBottom: 2,
    borderBottomWidth: 1,
    borderBottomColor: '#24242a',
  },
};