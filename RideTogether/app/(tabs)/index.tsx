import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.logo}>🏍️</Text>

      <Text style={styles.title}>RideTogether</Text>

      <Text style={styles.subtitle}>
        Ride together. Stay connected.
      </Text>

      <View style={styles.buttons}>
        {/* Create Ride */}
        <Pressable
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.buttonPressed,
          ]}
          onPress={() => router.push('/create-ride')}
          >
          <Text style={styles.primaryButtonText}>Create Ride</Text>
        </Pressable>

        {/* Join Ride */}
        <Pressable
          style={({ pressed }) => [
            styles.secondaryButton,
            pressed && styles.buttonPressed,
          ]}
          onPress={() => router.push('/join-ride')}
        >
          <Text style={styles.secondaryButtonText}>Join Ride</Text>
        </Pressable>
        <Pressable
            style={styles.secondaryButton}
            onPress={() => router.push('/ride-map')}
          >
            <Text style={styles.secondaryButtonText}>
              Open Map
            </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    backgroundColor: '#FFFFFF',
  },

  logo: {
    fontSize: 64,
    marginBottom: 20,
  },

  title: {
    fontSize: 34,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
  },

  subtitle: {
    marginTop: 10,
    fontSize: 17,
    color: '#4B5563',
    textAlign: 'center',
  },

  buttons: {
    width: '100%',
    marginTop: 48,
    gap: 14,
  },

  primaryButton: {
    width: '100%',
    paddingVertical: 17,
    borderRadius: 14,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',

    // Small shadow
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },

  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },

  secondaryButton: {
    width: '100%',
    paddingVertical: 17,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#16A34A',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  secondaryButtonText: {
    color: '#15803D',
    fontSize: 17,
    fontWeight: '700',
  },

  buttonPressed: {
    opacity: 0.75,
  },
});