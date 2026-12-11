import { createElement } from 'react';
import { StyleSheet, View } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';
import { toIsoDate } from '@/lib/format';

type Props = { value: string | null; onChange: (iso: string | null) => void; label: string };

/** Web: the browser's own date input, styled like the other fields. */
export function DateField({ value, onChange, label }: Props) {
  return (
    <View style={styles.field}>
      {createElement('input', {
        type: 'date',
        value: value ?? '',
        max: toIsoDate(new Date()),
        'aria-label': label,
        onChange: (e: { target: { value: string } }) => onChange(e.target.value || null),
        style: {
          border: 'none',
          outline: 'none',
          background: 'transparent',
          fontFamily: Fonts.medium,
          fontSize: 15,
          color: Colors.text,
          width: '100%',
          height: 46,
        },
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.fieldBg,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
});
