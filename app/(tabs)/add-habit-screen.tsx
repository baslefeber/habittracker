import { useState } from "react";
import { View, StyleSheet } from "react-native";
import { Button, Divider, SegmentedButtons, TextInput, useTheme, Text } from "react-native-paper";
import { useAuth } from "@/lib/auth-context";
import { databases, DATABASE_ID, HABITS_COLLECTION_ID } from "@/lib/appwrite";
import { ID } from "react-native-appwrite";
import { useRouter } from "expo-router";

const FREQUENCIES = ["daily", "weekly", "monthly"];

type Frequency = (typeof FREQUENCIES)[number];

export default function AddHabitScreen() {
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [frequency, setFrecuency] = useState<Frequency>("daily");
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const router = useRouter();
  const theme = useTheme();

  const handleSubmit = async () => {
    if (!user) return;

    try {
      await databases.createDocument(DATABASE_ID, HABITS_COLLECTION_ID, ID.unique(), {
        title,
        description,
        frequency,
        user_id: user.$id,
        streak_count: 0,
        last_completed: new Date().toISOString(),
        created_at: new Date().toISOString(),
      });

      router.back();
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message);
        return;
      }
      setError("An error occurred while adding the habit");
    }
  };

  return (
    <View style={styles.container}>
      <Text>Add your habit</Text>
      <TextInput style={styles.input} label="Title" mode="outlined" onChangeText={setTitle} />
      <TextInput
        style={styles.input}
        label="Description"
        mode="outlined"
        onChangeText={setDescription}
      />
      <Divider />
      <View style={styles.frequencyContainer}>
        <SegmentedButtons
          value={frequency}
          onValueChange={(value) => setFrecuency(value as Frequency)}
          style={styles.segmentedButtons}
          buttons={FREQUENCIES.map((freq) => ({
            label: freq.charAt(0).toUpperCase() + freq.slice(1),
            value: freq,
          }))}
        />
      </View>
      <Button
        mode="contained"
        style={styles.button}
        onPress={handleSubmit}
        disabled={!title || !description}
      >
        Add Habit
      </Button>
      {error && <Text style={{ color: theme.colors.error }}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
    padding: 16,
    justifyContent: "center",
  },
  input: {
    marginBottom: 8,
  },
  frequencyContainer: {
    marginBottom: 4,
  },
  segmentedButtons: {
    marginBottom: 4,
  },
  button: {
    marginTop: 4,
  },
});
