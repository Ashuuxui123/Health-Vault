import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, View } from 'react-native';

import { CalendarIcon } from '@/components/line-icons';
import { PrimaryButton, SelectField, Sheet } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { formatDate, fromIsoDate, toIsoDate } from '@/lib/format';

type Props = { value: string | null; onChange: (iso: string | null) => void; label: string };

/** A date shown like "Nov 08, 2025" that opens the system date picker. */
export function DateField({ value, onChange, label }: Props) {
  const [open, setOpen] = useState(false);
  const [temp, setTemp] = useState<Date>(value ? fromIsoDate(value) : new Date());

  function show() {
    const current = value ? fromIsoDate(value) : new Date();
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: current,
        mode: 'date',
        maximumDate: new Date(),
        onChange: (e, d) => {
          if (e.type === 'set' && d) onChange(toIsoDate(d));
        },
      });
      return;
    }
    setTemp(current);
    setOpen(true);
  }

  return (
    <>
      <SelectField
        label={label}
        value={value ? formatDate(value) : null}
        placeholder="Pick a date"
        onPress={show}
        trailing={<CalendarIcon size={18} color={Colors.textSecondary} />}
      />
      <Sheet visible={open} onClose={() => setOpen(false)} title={label}>
        <View style={{ alignItems: 'center' }}>
          <DateTimePicker
            value={temp}
            mode="date"
            display="inline"
            maximumDate={new Date()}
            onChange={(_, d) => d && setTemp(d)}
            accentColor={Colors.blue}
          />
        </View>
        <PrimaryButton
          label="Done"
          onPress={() => {
            onChange(toIsoDate(temp));
            setOpen(false);
          }}
        />
      </Sheet>
    </>
  );
}
