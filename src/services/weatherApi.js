import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://api.weatherstack.com';
const API_KEY = import.meta.env.VITE_WEATHERSTACK_API_KEY;

const api = axios.create({
  baseURL: BASE_URL,
});

// Helper to handle API-level errors (WeatherStack returns 200 with {success:false})
const handleResponse = (data) => {
  if (data.success === false) {
    const err = data.error;
    throw new Error(`[${err.code}] ${err.type}: ${err.info}`);
  }
  return data;
};

export const getCurrentWeather = async ({ query, units = 'm' }) => {
  const { data } = await api.get('/current', {
    params: { access_key: API_KEY, query, units },
  });
  return handleResponse(data);
};

export const getForecast = async ({ query, forecast_days = 3, hourly = 1, interval = 3, units = 'm' }) => {
  const { data } = await api.get('/forecast', {
    params: { access_key: API_KEY, query, forecast_days, hourly, interval, units },
  });
  return handleResponse(data);
};

export const getHistorical = async ({ query, historical_date, hourly = 1, interval = 3, units = 'm' }) => {
  const { data } = await api.get('/historical', {
    params: { access_key: API_KEY, query, historical_date, hourly, interval, units },
  });
  return handleResponse(data);
};

export const getMarineWeather = async ({ latitude, longitude, tide = 'yes', hourly = 1, interval = 3, units = 'm' }) => {
  const { data } = await api.get('/marine', {
    params: { access_key: API_KEY, latitude, longitude, tide, hourly, interval, units },
  });
  return handleResponse(data);
};

export const getLocationAutocomplete = async ({ query }) => {
  const { data } = await api.get('/autocomplete', {
    params: { access_key: API_KEY, query },
  });
  return handleResponse(data);
};
