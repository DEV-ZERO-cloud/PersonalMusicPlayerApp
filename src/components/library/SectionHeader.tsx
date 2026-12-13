import React from 'react';
import { Box, TextComponent, IconButton, Icon, Eyebrow } from '../ui';

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  action?: string;
  onAction?: () => void;
  showAction?: boolean;
}

export const SectionHeader = ({
  eyebrow,
  title,
  action = 'Ver todo',
  onAction,
  showAction = true,
}: SectionHeaderProps) => {
  return (
    <Box row justifyContent="between" gap={2} style={styles.container}>
      <Box gap={1}>
        <Eyebrow>{eyebrow}</Eyebrow>
        <TextComponent variant="headlineSmall" style={styles.title}>{title}</TextComponent>
      </Box>
      {showAction && action && onAction && (
        <Box row center gap={1} onPress={onAction}>
          <TextComponent variant="labelMedium" color="muted">{action}</TextComponent>
          <Icon name="chevron-right" size={14} color="muted" />
        </Box>
      )}
    </Box>
  );
};

const styles = {
  container: {
    marginBottom: 2,
  },
  title: {
    marginTop: 4,
  },
};