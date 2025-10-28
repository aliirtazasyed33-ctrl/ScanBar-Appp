import { Asset } from 'expo-asset';
import { LinearGradient } from 'expo-linear-gradient';
import { useRootNavigation } from 'expo-router';
import { useEffect } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function HomeScreen() {
  const navigation = useRootNavigation();

  useEffect(() => {
    Asset.loadAsync(require('../assets/images/icon.png'));
  }, []);

  return (
    <LinearGradient
      colors={['hsla(248, 52%, 28%, 1.00)', '#e6a79bc4', '#3f3f00ff']}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={styles.container}
    >
      <LinearGradient
        colors={['rgba(255, 255, 255, 0.15)', 'transparent']}
        style={styles.headerGradient}
      />

      <View style={styles.content}>
        <Image
          source={require('../assets/images/icon.png')}
          style={styles.icon}
          resizeMode="contain"
        />

        <Text style={styles.title}>ScanBar App</Text>

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('ScannerScreen')}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={['#413083ff', '#a18f35ff']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.buttonGradient}
          >
            <Text style={styles.buttonText}>Start Scanning</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

    
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  headerGradient: {
    position: 'absolute',
    top: 0,
    width: '100%',
    height: 120,
  },

  bottomGradient: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    height: 100,
  },

  content: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  icon: {
    width: 300,
    height: 300,
    marginBottom: 30,
    shadowColor: '#ace51ab3',
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 12,
  },

  title: {
    fontSize: 36,
    color: 'white',
    fontWeight: '700',
    marginBottom: 45,
    letterSpacing: 1.3,
  },

  button: {
    borderRadius: 35,
    overflow: 'hidden',
    shadowColor: '#ae3f3fff',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },

  buttonGradient: {
    paddingVertical: 16,
    paddingHorizontal: 60,
    borderRadius: 35,
  },

  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 18,
    textAlign: 'center',
  },
});
