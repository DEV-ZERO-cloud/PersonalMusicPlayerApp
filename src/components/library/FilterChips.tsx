import React from 'react';
import { Box, Chip } from '../ui';

interface FilterChipsProps {
  options: string[];
  selected: string;
  onSelect: (option: string) => void;
  scrollable?: boolean;
}

export const FilterChips = ({ options, selected, onSelect, scrollable = true }: FilterChipsProps) => {
  return (
    <Box
      style={scrollable ? styles.scrollContainer : styles.container}
      gap={8}
      px={scrollable ? 4 : 0}
    >
      {options.map((option) => (
        <Chip
          key={option}
          variant={selected === option ? 'selected' : 'default'}
          onPress={() => onSelect(option)}
          style={{ marginRight: scrollable ? 8 : 0 }}
        >
          {option}
        </Chip>
      ))}
    </Box>
  );
};

const styles = {
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  scrollContainer: {
    flexDirection: 'row',
  },
};