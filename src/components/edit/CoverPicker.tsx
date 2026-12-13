import React from 'react';
import { Box, TextComponent, AlbumArt, Icon, IconButton } from '../ui';

interface CoverPickerProps {
  source?: any;
  size?: number;
  onChange?: () => void;
  onExtract?: () => void;
}

export const CoverPicker = ({
  source,
  size = 220,
  onChange,
  onExtract,
}: CoverPickerProps) => {
  return (
    <Box center style={styles.container}>
      <Box relative style={{ width: size, height: size, borderRadius: 12, overflow: 'hidden', backgroundColor: '#16161d' }}>
        <AlbumArt source={source} size="xxl" borderRadius="xl" />
        <Box absolute inset={0} style={{ backgroundColor: 'rgba(13, 13, 17, 0.6)' }} />
        <Box absolute inset={0} center>
          <Box row center gap={2} px={4} py={2} bg="rgba(255,255,255,0.9)" borderRadius="full" onPress={onChange}>
            <Icon name="camera" size={15} color="white" />
            <TextComponent variant="labelSmall" color="black">Cambiar portada</TextComponent>
          </Box>
        </Box>
        <Box absolute bottom={8} right={8}>
          <IconButton
            variant="filled"
            size="sm"
            icon={<Icon name="history" size={16} color="white" />}
            onPress={onExtract}
            label="Extraer del archivo"
          />
        </Box>
      </Box>
    </Box>
  );
};

const styles = {
  container: {
    marginTop: 8,
    marginBottom: 2,
  },
};