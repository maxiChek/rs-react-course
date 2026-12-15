import type { SavedLocation, WeatherData } from '../types';

export type SavedLocationsAction =
  | { type: 'ADD_LOCATION'; location: SavedLocation }
  | { type: 'REMOVE_LOCATION'; id: string }
  | { type: 'FETCH_START'; id: string }
  | { type: 'FETCH_SUCCESS'; id: string; weather: WeatherData }
  | { type: 'FETCH_ERROR'; id: string; error: string };

export function savedLocationsReducer(
  state: SavedLocation[],
  action: SavedLocationsAction,
): SavedLocation[] {
  switch (action.type) {
    case 'ADD_LOCATION':
      return [...state, action.location];
    case 'REMOVE_LOCATION':
      return state.filter((item) => item.id !== action.id);
    case 'FETCH_START':
      return state.map((item) =>
        item.id === action.id ? { ...item, status: 'loading', error: undefined } : item,
      );
    case 'FETCH_SUCCESS':
      return state.map((item) =>
        item.id === action.id
          ? {
              ...item,
              status: 'success',
              weather: action.weather,
              error: undefined,
            }
          : item,
      );
    case 'FETCH_ERROR':
      return state.map((item) =>
        item.id === action.id ? { ...item, status: 'error', error: action.error } : item,
      );
    default:
      return state;
  }
}
