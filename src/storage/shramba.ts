import AsyncStorage from '@react-native-async-storage/async-storage';
import { Dejavnost } from '../types/dejavnost';

const KLJUC = '@vaja_dejavnosti_v1';

export const naloziDejavnosti = async (): Promise<Dejavnost[]> => {
  try {
    const podatki = await AsyncStorage.getItem(KLJUC);
    return podatki ? JSON.parse(podatki) : [];
  } catch {
    return [];
  }
};

export const shraniDejavnosti = async (seznam: Dejavnost[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(KLJUC, JSON.stringify(seznam));
  } catch {
    // v preprosti šolski vaji napako tukaj prezremo
  }
};