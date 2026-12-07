import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState, type ComponentProps } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { fetchWeatherByCity, type WeatherData } from '@/services/weatherApi';

type WeatherIconName = ComponentProps<typeof Ionicons>['name'];

interface WeatherInfo {
  description: string;
  icon: WeatherIconName;
}

function getWeatherInfo(weathercode: number): WeatherInfo {
  if (weathercode === 0) {
    return { description: 'Cerah', icon: 'sunny' };
  }
  if (weathercode >= 1 && weathercode <= 3) {
    return { description: 'Berawan', icon: 'partly-sunny' };
  }
  if (weathercode >= 45 && weathercode <= 48) {
    return { description: 'Berkabut', icon: 'cloudy' };
  }
  if ((weathercode >= 51 && weathercode <= 67) || (weathercode >= 80 && weathercode <= 82)) {
    return { description: 'Hujan', icon: 'rainy' };
  }
  if ((weathercode >= 71 && weathercode <= 77) || (weathercode >= 85 && weathercode <= 86)) {
    return { description: 'Salju', icon: 'snow' };
  }
  if (weathercode >= 95 && weathercode <= 99) {
    return { description: 'Badai Petir', icon: 'thunderstorm' };
  }
  return { description: 'Tidak Diketahui', icon: 'cloud' };
}

export default function HomeScreen() {
  const [city, setCity] = useState<string>('Bandung');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);

  const loadWeather = useCallback(async (cityName: string) => {
    const currentRequestId = ++requestId.current;
    const trimmedCityName = cityName.trim();

    setError(null);
    setWeather(null);

    if (!trimmedCityName) {
      setLoading(false);
      setError('Masukkan nama kota terlebih dahulu.');
      return;
    }

    setLoading(true);
    try {
      const weatherResult = await fetchWeatherByCity(trimmedCityName);
      if (currentRequestId === requestId.current) {
        setWeather(weatherResult);
      }
    } catch (fetchError) {
      if (currentRequestId === requestId.current) {
        setError(
          fetchError instanceof Error
            ? fetchError.message
            : 'Terjadi kesalahan saat mengambil data cuaca.'
        );
      }
    } finally {
      if (currentRequestId === requestId.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) {
        void loadWeather('Bandung');
      }
    });
    return () => {
      active = false;
      requestId.current += 1;
    };
  }, [loadWeather]);

  const handleSearch = useCallback(() => {
    Keyboard.dismiss();
    void loadWeather(city);
  }, [city, loadWeather]);

  const weatherInfo = weather ? getWeatherInfo(weather.weathercode) : null;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Cek Cuaca</Text>
          <Text style={styles.subtitle}>Temukan kondisi cuaca di kota Anda</Text>
        </View>

        <View style={styles.searchRow}>
          <View style={styles.inputContainer}>
            <Ionicons name="location-outline" size={20} color={colors.secondaryText} />
            <TextInput
              accessibilityLabel="Nama kota"
              autoCapitalize="words"
              autoCorrect={false}
              onChangeText={setCity}
              onSubmitEditing={handleSearch}
              placeholder="Masukkan nama kota..."
              placeholderTextColor={colors.secondaryText}
              returnKeyType="search"
              style={styles.input}
              value={city}
            />
          </View>
          <TouchableOpacity
            accessibilityLabel="Cari cuaca"
            accessibilityRole="button"
            disabled={loading}
            onPress={handleSearch}
            style={[styles.searchButton, loading && styles.searchButtonDisabled]}>
            <Ionicons name="search" size={22} color={colors.primaryText} />
          </TouchableOpacity>
        </View>

        {loading && (
          <View style={styles.statusContainer}>
            <ActivityIndicator size="large" color={colors.button} />
            <Text style={styles.statusText}>Memuat data cuaca...</Text>
          </View>
        )}

        {error && (
          <View accessibilityRole="alert" style={styles.errorCard}>
            <Ionicons name="alert-circle-outline" size={22} color={colors.error} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {weather && weatherInfo && (
          <View style={styles.weatherCard}>
            <View style={styles.location}>
              <Ionicons name="location" size={18} color={colors.secondaryText} />
              <Text style={styles.locationText}>
                {weather.city}, {weather.country}
              </Text>
            </View>

            <Ionicons
              name={weatherInfo.icon}
              size={104}
              color={colors.weatherIcon}
              style={styles.weatherIcon}
            />
            <Text style={styles.temperature}>{Math.round(weather.temperature)}°C</Text>
            <Text style={styles.description}>{weatherInfo.description}</Text>

            <View style={styles.divider} />

            <View style={styles.windInfo}>
              <View style={styles.windIcon}>
                <Ionicons name="navigate-outline" size={20} color={colors.button} />
              </View>
              <View>
                <Text style={styles.detailLabel}>Kecepatan angin</Text>
                <Text style={styles.windValue}>{weather.windspeed} km/jam</Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const colors = {
  background: '#0f172a',
  card: '#1e293b',
  primaryText: '#f8fafc',
  secondaryText: '#94a3b8',
  button: '#0284c7',
  weatherIcon: '#facc15',
  error: '#fca5a5',
  errorBackground: '#451a1a',
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 36,
  },
  header: {
    marginBottom: 28,
  },
  title: {
    color: colors.primaryText,
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  subtitle: {
    color: colors.secondaryText,
    fontSize: 15,
    marginTop: 8,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  inputContainer: {
    flex: 1,
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: '#334155',
  },
  input: {
    flex: 1,
    minHeight: 52,
    color: colors.primaryText,
    fontSize: 16,
  },
  searchButton: {
    width: 54,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: colors.button,
  },
  searchButtonDisabled: {
    opacity: 0.6,
  },
  statusContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    paddingVertical: 52,
  },
  statusText: {
    color: colors.secondaryText,
    fontSize: 15,
  },
  errorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 24,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.errorBackground,
  },
  errorText: {
    flex: 1,
    color: colors.error,
    fontSize: 14,
    lineHeight: 20,
  },
  weatherCard: {
    alignItems: 'center',
    marginTop: 28,
    paddingHorizontal: 24,
    paddingVertical: 24,
    borderRadius: 28,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: '#334155',
  },
  location: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  locationText: {
    color: colors.primaryText,
    fontSize: 18,
    fontWeight: '600',
  },
  weatherIcon: {
    marginTop: 22,
  },
  temperature: {
    color: colors.primaryText,
    fontSize: 68,
    fontWeight: '300',
    lineHeight: 78,
  },
  description: {
    color: colors.secondaryText,
    fontSize: 18,
    fontWeight: '500',
    marginTop: 4,
  },
  divider: {
    width: '100%',
    height: 1,
    marginVertical: 22,
    backgroundColor: '#334155',
  },
  windInfo: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  windIcon: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: '#0c4a6e',
  },
  detailLabel: {
    color: colors.secondaryText,
    fontSize: 13,
  },
  windValue: {
    color: colors.primaryText,
    fontSize: 16,
    fontWeight: '600',
    marginTop: 3,
  },
});
