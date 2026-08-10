import { StyleSheet, Text, View } from 'react-native';

export default function CreateRideScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create Ride</Text>
      <Text style={styles.subtitle}>
        Create a ride and invite your friends.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },

  title: {
    fontSize: 30,
    fontWeight: '700',
    color : '#cbcfd8',
  },

  subtitle: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
});