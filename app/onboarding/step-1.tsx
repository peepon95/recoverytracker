import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
} from 'react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '@/constants/colors';
import { INJURY_TYPES } from '@/constants/injuries';
import { Button } from '@/components/ui/Button';

const ONBOARDING_KEY = 'onboarding_draft';

export default function Step1() {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState('');

  const filtered = INJURY_TYPES.filter((i) =>
    i.toLowerCase().includes(search.toLowerCase())
  );
  const showCustom =
    search.trim().length > 0 &&
    !INJURY_TYPES.some((i) => i.toLowerCase() === search.toLowerCase());

  const handleNext = async () => {
    if (!selected && !search.trim()) return;
    const injury = selected || search.trim();
    const draft = { injury_type: injury };
    await AsyncStorage.setItem(ONBOARDING_KEY, JSON.stringify(draft));
    router.push('/onboarding/step-2');
  };

  const finalSelected = selected || (showCustom ? '' : search);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.progress}>
          {[1, 2, 3, 4].map((n) => (
            <View key={n} style={[styles.dot, n === 1 && styles.dotActive]} />
          ))}
        </View>

        <Text style={styles.step}>Step 1 of 4</Text>
        <Text style={styles.title}>What's your injury?</Text>
        <Text style={styles.sub}>Search or pick from the list below.</Text>

        <TextInput
          style={styles.search}
          placeholder="Search or type your injury…"
          placeholderTextColor={Colors.textTertiary}
          value={search}
          onChangeText={(t) => { setSearch(t); setSelected(''); }}
        />

        <FlatList
          data={filtered}
          keyExtractor={(item) => item}
          style={styles.list}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.item, selected === item && styles.itemSelected]}
              onPress={() => { setSelected(item); setSearch(item); }}
            >
              <Text style={[styles.itemText, selected === item && styles.itemTextSelected]}>
                {item}
              </Text>
            </TouchableOpacity>
          )}
          ListFooterComponent={
            showCustom ? (
              <TouchableOpacity
                style={[styles.item, styles.customItem]}
                onPress={() => setSelected(search.trim())}
              >
                <Text style={styles.itemText}>
                  Use "<Text style={{ fontWeight: '700' }}>{search.trim()}</Text>"
                </Text>
              </TouchableOpacity>
            ) : null
          }
        />

        <Button
          label="Continue"
          onPress={handleNext}
          disabled={!selected && !search.trim()}
          style={styles.btn}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1, paddingHorizontal: 24, paddingTop: 20, gap: 12 },
  progress: { flexDirection: 'row', gap: 6 },
  dot: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
  },
  dotActive: { backgroundColor: Colors.primary },
  step: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500' },
  title: { fontSize: 26, fontWeight: '800', color: Colors.text },
  sub: { fontSize: 14, color: Colors.textSecondary },
  search: {
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: Colors.text,
  },
  list: { flex: 1 },
  item: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    marginBottom: 6,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  itemSelected: { borderColor: Colors.primary, backgroundColor: Colors.primaryLight },
  customItem: { borderStyle: 'dashed', borderColor: Colors.primary },
  itemText: { fontSize: 14, color: Colors.text },
  itemTextSelected: { color: Colors.primary, fontWeight: '600' },
  btn: { marginBottom: 16 },
});
