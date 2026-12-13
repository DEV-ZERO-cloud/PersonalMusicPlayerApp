import React from 'react';
import { Box, TextComponent, PrimaryButton, Icon, IconButton } from '../ui';

interface SaveBarProps {
  onSave: () => void;
  onCancel: () => void;
  saved?: boolean;
  saving?: boolean;
}

export const SaveBar = ({
  onSave,
  onCancel,
  saved = false,
  saving = false,
}: SaveBarProps) => {
  return (
    <Box px={4} py={4} gap={3} style={styles.container}>
      <PrimaryButton fullWidth size="lg" onPress={onSave} disabled={saving}>
        {saving ? (
          <Box row center gap={2}>
            <Box width={16} height={16} borderRadius={8} borderWidth={2} borderColor="white" borderTopColor="transparent" style={styles.spinner} />
            <TextComponent variant="labelLarge" color="white">Guardando...</TextComponent>
          </Box>
        ) : (
          <Box row center gap={2}>
            <Icon name="check" size={17} color="white" />
            <TextComponent variant="labelLarge" color="white">Guardar cambios</TextComponent>
          </Box>
        )}
      </PrimaryButton>
      {saved && (
        <Box center px={4} py={2} bg="surface" borderRadius="full" style={{ alignSelf: 'center', borderWidth: 1, borderColor: '#24242a' }}>
          <TextComponent variant="labelSmall" color="white">Cambios guardados</TextComponent>
        </Box>
      )}
    </Box>
  );
};

const styles = {
  container: {
    marginTop: 16,
    paddingBottom: 20,
  },
  spinner: {
    animation: '$spin 1s linear infinite',
  },
};