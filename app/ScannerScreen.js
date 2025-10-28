import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  Vibration,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

export default function ScannerScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [zoom, setZoom] = useState(0);
  const navigation = useNavigation();
  const laserAnim = useRef(new Animated.Value(0)).current;

  const SCAN_BOX = {
    x: (width - 260) / 2,
    y: (height - 260) / 2,
    width: 260,
    height: 260,
  };

  useEffect(() => {
    SystemUI.setBackgroundColorAsync('black');
  }, []);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(laserAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
        Animated.timing(laserAnim, { toValue: 0, duration: 1200, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  useEffect(() => {
    if (!permission) requestPermission();
  }, []);

  const handleBarCodeScanned = ({ data, bounds }) => {
    if (scanned) return;

    const { origin, size } = bounds || {};
    if (origin && size) {
      const centerX = origin.x + size.width / 2;
      const centerY = origin.y + size.height / 2;

      // ✅ Only scan inside the center box
      if (
        centerX < SCAN_BOX.x ||
        centerX > SCAN_BOX.x + SCAN_BOX.width ||
        centerY < SCAN_BOX.y ||
        centerY > SCAN_BOX.y + SCAN_BOX.height
      ) {
        return;
      }
    }

    setScanned(true);
    Vibration.vibrate(100);

    // ✅ Pass scannedData only (Details will fetch)
    navigation.replace('DetailsScreen', { scannedData: data });

    setTimeout(() => setScanned(false), 4000);
  };

  if (!permission)
    return (
      <View style={styles.center}>
        <Text style={{ color: 'white' }}>Requesting camera permission...</Text>
      </View>
    );

  if (!permission.granted)
    return (
      <View style={styles.center}>
        <Text style={{ color: 'white' }}>Camera permission not granted.</Text>
      </View>
    );

  return (
    <View style={styles.container}>
      <StatusBar hidden translucent backgroundColor="transparent" />

      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        zoom={zoom}
        onBarcodeScanned={handleBarCodeScanned}
        onCameraReady={() => setCameraReady(true)}
      />

      {!cameraReady && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#00aaff" />
          <Text style={{ color: 'white', marginTop: 10 }}>Opening Camera...</Text>
        </View>
      )}

      {/* Overlay */}
      <View style={styles.overlay}>
        <View style={[styles.dim, { top: 0, height: (height - 260) / 2 }]} />
        <View style={[styles.dim, { bottom: 0, height: (height - 260) / 2 }]} />
        <View style={[styles.dim, { left: 0, top: (height - 260) / 2, width: (width - 260) / 2 }]} />
        <View style={[styles.dim, { right: 0, top: (height - 260) / 2, width: (width - 260) / 2 }]} />

        <View style={styles.scanArea}>
          <Animated.View
            style={[
              styles.laser,
              {
                transform: [
                  {
                    translateY: laserAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, 240],
                    }),
                  },
                ],
              },
            ]}
          />
        </View>
      </View>

      {/* Controls */}
      <SafeAreaView style={styles.bottomContainer}>
        <TouchableOpacity style={styles.iconButton} onPress={() => navigation.replace('index')}>
          <Ionicons name="home-outline" size={28} color="white" />
          <Text style={styles.label}>Home</Text>
        </TouchableOpacity>

        <View style={styles.zoomRow}>
          {[
            { label: '0.5x', level: 0 },
            { label: '1x', level: 0.2 },
            { label: '2x', level: 0.4 },
            { label: '5x', level: 0.7 },
          ].map((item, idx) => (
            <TouchableOpacity
              key={idx}
              onPress={() => setZoom(item.level)}
              style={[styles.zoomButton, zoom === item.level && styles.zoomActive]}
            >
              <Text style={styles.zoomText}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'black' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'black' },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  dim: { position: 'absolute', backgroundColor: 'rgba(0,0,0,0.75)' },
  scanArea: {
    width: 260,
    height: 260,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#fff',
    backgroundColor: 'rgba(255,255,255,0.15)',
    overflow: 'hidden',
  },
  laser: {
    position: 'absolute',
    width: '100%',
    height: 2,
    backgroundColor: '#ff0101ff',
  },
  bottomContainer: {
    position: 'absolute',
    bottom: 20,
    width: '100%',
    alignItems: 'center',
  },
  iconButton: { alignItems: 'center', marginBottom: 15 },
  label: { color: 'white', fontSize: 14, marginTop: 5 },
  zoomRow: { flexDirection: 'row', justifyContent: 'space-evenly', width: '80%' },
  zoomButton: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  zoomActive: { backgroundColor: 'rgba(5, 146, 206, 0.8)' },
  zoomText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
});
