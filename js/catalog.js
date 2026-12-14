import data from '../data/data.js';
import { state } from './state.js';

export const cities = data.cities;
export const items = data.items;

export const findCity = (id = state.city) => cities.find((c) => c.id === id);
export const cityName = (id = state.city) => findCity(id)?.[state.lang] ?? '';
export const itemsInCity = (id) => items.filter((item) => item.city === id);
export const findItem = (id) => items.find((item) => item.id === id);

export const localized = (obj, field) => obj[`${field}_${state.lang}`] || obj[`${field}_ru`] || '';

export const normalize = (text) => String(text ?? '').toLowerCase().replaceAll('ё', 'е').replaceAll('\u00a0', ' ');
