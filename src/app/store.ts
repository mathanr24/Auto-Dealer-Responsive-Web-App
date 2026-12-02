import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { motoApi } from './api';
import bookingReducer from '../features/booking/bookingSlice';

const rootReducer = combineReducers({
  [motoApi.reducerPath]: motoApi.reducer,
  booking: bookingReducer,
});

export function setupStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(motoApi.middleware),
    preloadedState,
  });
}

export const store = setupStore();

export type RootState = ReturnType<typeof rootReducer>;
export type AppStore = ReturnType<typeof setupStore>;
export type AppDispatch = AppStore['dispatch'];
