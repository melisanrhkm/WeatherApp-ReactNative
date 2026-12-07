export interface WeatherData {
  city: string;
  country: string;
  temperature: number;
  windspeed: number;
  weathercode: number;
}

interface GeocodingLocation {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
}

interface GeocodingResponse {
  results?: GeocodingLocation[];
}

interface CurrentWeather {
  temperature: number;
  windspeed: number;
  weathercode: number;
}

interface ForecastResponse {
  current_weather?: CurrentWeather;
}

function createWeatherApiError(message: string): Error {
  const error = new Error(message);
  error.name = 'WeatherApiError';
  return error;
}

export async function fetchWeatherByCity(cityName: string): Promise<WeatherData> {
  try {
    const encodedCityName = encodeURIComponent(cityName.trim());
    const geocodingResponse = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodedCityName}&count=1&language=id&format=json`
    );

    if (!geocodingResponse.ok) {
      throw createWeatherApiError('Layanan pencarian kota sedang bermasalah. Coba lagi.');
    }

    const geocodingData = (await geocodingResponse.json()) as GeocodingResponse;
    const location = geocodingData.results?.[0];

    if (!location) {
      throw createWeatherApiError('Kota tidak ditemukan.');
    }

    if (
      typeof location.name !== 'string' ||
      typeof location.country !== 'string' ||
      typeof location.latitude !== 'number' ||
      typeof location.longitude !== 'number'
    ) {
      throw createWeatherApiError('Data lokasi kota tidak tersedia.');
    }

    const weatherResponse = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current_weather=true`
    );

    if (!weatherResponse.ok) {
      throw createWeatherApiError('Layanan cuaca sedang bermasalah. Coba lagi.');
    }

    const weatherData = (await weatherResponse.json()) as ForecastResponse;
    const currentWeather = weatherData.current_weather;

    if (
      !currentWeather ||
      typeof currentWeather.temperature !== 'number' ||
      typeof currentWeather.windspeed !== 'number' ||
      typeof currentWeather.weathercode !== 'number' ||
      !Number.isFinite(currentWeather.temperature) ||
      !Number.isFinite(currentWeather.windspeed) ||
      !Number.isFinite(currentWeather.weathercode)
    ) {
      throw createWeatherApiError('Data cuaca untuk kota ini tidak tersedia.');
    }

    return {
      city: location.name,
      country: location.country,
      temperature: currentWeather.temperature,
      windspeed: currentWeather.windspeed,
      weathercode: currentWeather.weathercode,
    };
  } catch (error) {
    if (error instanceof Error && error.name === 'WeatherApiError') {
      throw error;
    }

    throw new Error('Tidak dapat terhubung ke layanan cuaca. Periksa koneksi internet Anda.');
  }
}
