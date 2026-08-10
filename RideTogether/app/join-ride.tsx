import { StyleSheet, Text, View } from 'react-native';

export default function JoinRideScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Join Ride</Text>
      <Text style={styles.subtitle}>
        Enter a ride code to join your group.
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