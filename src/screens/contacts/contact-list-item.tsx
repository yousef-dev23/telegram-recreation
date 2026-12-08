import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ContactRow, type ContactRowModel } from '@/components/contact-row';
import { SectionHeader, useCardItemStyle } from '@/components/grouped-card';
import { weight } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { arText } from '@/utils/rtl';
import type { ContactListItem } from './contacts-list-model';

type Props = {
  item: ContactListItem;
  onContactPress: (model: ContactRowModel) => void;
};

/** One item of the virtualized contacts card: the section header, a letter row, or a contact. */
export const ContactListItemView = memo(function ContactListItemView({ item, onContactPress }: Props) {
  const { colors } = useTheme();
  const card = useCardItemStyle(item.position);
  return (
    <View style={card}>
      {item.kind === 'header' ? (
        <SectionHeader title={item.title} />
      ) : item.kind === 'letter' ? (
        <View style={styles.letter}>
          <Text style={[arText(14, weight.bold), { color: colors.accent }]} maxFontSizeMultiplier={1.3} accessibilityRole="header">
            {item.letter}
          </Text>
        </View>
      ) : (
        <ContactRow model={item.model} onPress={onContactPress} surfaceColor={colors.surface} />
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  letter: { direction: 'rtl', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 2 },
});
