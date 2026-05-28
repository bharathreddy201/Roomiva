import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert, TouchableOpacity, Text } from 'react-native';
import { colors } from '../../theme/colors';
import { Header, Input, Button, Badge } from '../../components/common';
import { useHostelStore } from '../../store/hostelStore';
import { AMENITIES } from '../../constants';

interface AddHostelScreenProps {
  onBack: () => void;
  onSuccess: () => void;
}

export const AddHostelScreen: React.FC<AddHostelScreenProps> = ({ onBack, onSuccess }) => {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [phone, setPhone] = useState('');
  const [description, setDescription] = useState('');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const addHostel = useHostelStore((s) => s.addHostel);

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
  };

  const handleSubmit = async () => {
    if (!name || !address || !city || !state || !pincode) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }
    setLoading(true);
    try {
      await addHostel({ name, address, city, state, pincode, phone, description, amenities: selectedAmenities });
      Alert.alert('Success', 'Hostel added successfully');
      onSuccess();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to add hostel';
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Header title="Add Hostel" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Input label="Hostel Name *" placeholder="e.g. Sunshine PG" value={name} onChangeText={setName} leftIcon="business-outline" />
        <Input label="Address *" placeholder="Full address" value={address} onChangeText={setAddress} leftIcon="location-outline" multiline />
        <View style={styles.row}>
          <View style={styles.half}>
            <Input label="City *" placeholder="City" value={city} onChangeText={setCity} />
          </View>
          <View style={styles.half}>
            <Input label="State *" placeholder="State" value={state} onChangeText={setState} />
          </View>
        </View>
        <View style={styles.row}>
          <View style={styles.half}>
            <Input label="Pincode *" placeholder="6 digits" value={pincode} onChangeText={setPincode} keyboardType="numeric" maxLength={6} />
          </View>
          <View style={styles.half}>
            <Input label="Phone" placeholder="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
          </View>
        </View>
        <Input label="Description" placeholder="About this hostel..." value={description} onChangeText={setDescription} multiline numberOfLines={3} />

        <Text style={styles.label}>Amenities</Text>
        <View style={styles.amenitiesGrid}>
          {AMENITIES.map((amenity) => (
            <TouchableOpacity key={amenity} onPress={() => toggleAmenity(amenity)}>
              <Badge
                label={amenity}
                variant={selectedAmenities.includes(amenity) ? 'info' : 'default'}
                size="md"
              />
            </TouchableOpacity>
          ))}
        </View>

        <Button title="Add Hostel" onPress={handleSubmit} loading={loading} size="lg" style={styles.submitBtn} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.dark[950] },
  content: { padding: 16, paddingBottom: 40 },
  row: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
  label: { fontSize: 14, fontWeight: '500', color: colors.dark[300], marginBottom: 10 },
  amenitiesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 24 },
  submitBtn: { marginTop: 8 },
});
