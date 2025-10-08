import { Link } from "expo-router";
import { StyleSheet, View, FlatList } from "react-native";
import { Button, Surface, Text, Title } from "react-native-paper";
import { useAuth } from "@/lib/auth-context";
import {
  databases,
  HABITS_COLLECTION_ID,
  DATABASE_ID,
  client,
  RealtimeResponse,
} from "@/lib/appwrite";
import { Query } from "react-native-appwrite";
import { useState, useEffect } from "react";
import { Habit } from "@/types/database.type";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function Index() {
  const { signOut, user } = useAuth();

  const [habits, setHabits] = useState<Habit[]>();

  useEffect(() => {
    if (user) {
      const channel = `databases.${DATABASE_ID}.collections.${HABITS_COLLECTION_ID}.documents`;

      const habitsSubscription = client.subscribe(channel, (response: RealtimeResponse) => {
        if (response.events.includes("databases.*.collections.*.documents.create")) {
          fetchHabits();
        } else if (response.events.includes("databases.*.collections.*.documents.update")) {
          fetchHabits();
        } else if (response.events.includes("databases.*.collections.*.documents.delete")) {
          fetchHabits();
        }
      });

      fetchHabits();

      return () => {
        habitsSubscription();
      };
    }
  }, [user]);

  const fetchHabits = async () => {
    try {
      const response = await databases.listDocuments(DATABASE_ID, HABITS_COLLECTION_ID, [
        Query.equal("user_id", user.$id ?? ""),
      ]);
      console.log(response.documents);
      setHabits(response.documents as Habit[]);
    } catch (error) {
      console.error(error);
    }
  };
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineSmall" style={styles.title}>
          Today's Habits
        </Text>
        <Button mode="text" onPress={signOut} icon="logout">
          Sign Out
        </Button>
      </View>

      {habits?.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText} variant="bodyMedium">
            No habits yet, add one to get started
          </Text>
        </View>
      ) : (
        habits?.map((habit, key) => (
          <Surface style={styles.card} elevation={0}>
            <View key={key} style={styles.cardContent}>
              <Text style={styles.cardTitle}>{habit.title}</Text>
              <Text style={styles.cardDescription}>{habit.description}</Text>
              <View style={styles.cardFooter}>
                <View style={styles.streakBadge}>
                  <MaterialCommunityIcons name="fire" size={18} color={"#ff9800"} />
                  <Text style={styles.streakText}>{habit.streak_count} day streak</Text>
                </View>
                <View style={styles.frequencyBadge}>
                  <Text style={styles.frequencyText}>
                    {habit.frequency.charAt(0).toUpperCase() + habit.frequency.slice(1)}
                  </Text>
                </View>
              </View>
            </View>
          </Surface>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f5f5f5",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
  },
  card: {
    marginBottom: 18,
    borderRadius: 18,
    backgroundColor: "#FFB347", // tertiary
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 4,
  },
  cardContent: {
    padding: 20,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
  },
  cardDescription: {
    fontSize: 16,
    color: "#fff",
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#FFB347",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  streakText: {
    fontSize: 14,
    color: "#fff",
  },
  frequencyBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: "#fff",
    borderRadius: 12,
  },
  frequencyText: {
    fontSize: 14,
    color: "#22223b",
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyStateText: {
    fontSize: 16,
    color: "#000",
  },
  navButton: {
    width: 100,
    height: 20,
    backgroundColor: "coral",
    textAlign: "center",
    borderRadius: 8,
  },
});
