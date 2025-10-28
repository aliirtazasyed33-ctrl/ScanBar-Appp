import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function DetailsScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { scannedData } = route.params || {};
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const fetchedOnce = useRef(false);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!scannedData || fetchedOnce.current) return;
      fetchedOnce.current = true;

      try {
        setLoading(true);
        // Try UPCItemDB
        const res = await fetch(`https://api.upcitemdb.com/prod/trial/lookup?upc=${scannedData}`);
        const json = await res.json();

        if (json?.items?.length > 0) {
          setProduct(json.items[0]);
        } else {
          // Fallback to OpenFoodFacts
          const foodRes = await fetch(`https://world.openfoodfacts.org/api/v0/product/${scannedData}.json`);
          const foodJson = await foodRes.json();
          if (foodJson?.status === 1) {
            const p = foodJson.product;
            setProduct({
              title: p.product_name || 'Unknown Product',
              brand: p.brands || 'Unknown Brand',
              description: p.generic_name || 'No description available.',
              category: p.categories || 'N/A',
              images: [p.image_front_url],
            });
          } else {
            setProduct(null);
          }
        }
      } catch (e) {
        console.log('❌ Fetch error:', e);
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [scannedData]);

  return (
    <LinearGradient colors={['#3123b6ff', '#8a1a3aff']} style={styles.container}>
      <StatusBar hidden />
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.replace('ScannerScreen')}
      >
        <Ionicons name="arrow-back" size={26} color="white" />
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#fff" />
          <Text style={{ color: 'white', marginTop: 10 }}>Fetching product info...</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {product?.images?.[0] && (
            <Image
              source={{ uri: product.images[0] }}
              style={styles.image}
              resizeMode="contain"
            />
          )}
          <Text style={styles.title}>{product?.title || 'Unknown Product'}</Text>
          <Text style={styles.info}>Brand: {product?.brand || 'N/A'}</Text>
          <Text style={styles.info}>Category: {product?.category || 'N/A'}</Text>
          <Text style={styles.info}>UPC: {scannedData}</Text>
          <Text style={styles.description}>
            {product?.description || 'No detailed description available.'}
          </Text>

          <TouchableOpacity
            style={styles.googleButton}
            onPress={() => Linking.openURL(`https://www.google.com/search?q=${scannedData}`)}
          >
            <Ionicons name="logo-google" size={22} color="white" />
            <Text style={styles.googleText}>Search on Google</Text>
          </TouchableOpacity>
        </ScrollView>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  backButton: {
    position: 'absolute',
    top: 55,
    left: 20,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 10,
  },
  backText: { color: 'white', fontSize: 18, marginLeft: 6 },
  scroll: { paddingTop: 120, paddingBottom: 60, alignItems: 'center' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  image: {
    width: 220,
    height: 220,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    marginBottom: 25,
  },
  title: { fontSize: 22, fontWeight: '700', color: '#fff', textAlign: 'center', marginBottom: 10 },
  info: { fontSize: 16, color: 'rgba(255,255,255,0.85)', textAlign: 'center', marginBottom: 6 },
  description: {
    marginTop: 20,
    fontSize: 15,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    paddingHorizontal: 25,
    lineHeight: 22,
  },
  googleButton: {
    marginTop: 30,
    backgroundColor: 'rgba(25, 30, 173, 0.87)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 10,
  },
  googleText: { color: 'white', marginLeft: 8, fontWeight: '600', fontSize: 16 },
});
