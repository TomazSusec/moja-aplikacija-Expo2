import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Dejavnost, Stran } from './src/types/dejavnost';
import { naloziDejavnosti, shraniDejavnosti } from './src/storage/shramba';

export default function App() {
  const [stran, setStran] = useState<Stran>('seznam');
  const [izbraniId, setIzbraniId] = useState<string | null>(null);

  const [besedilo, setBesedilo] = useState('');
  const [urediBesedilo, setUrediBesedilo] = useState('');
  const [seznam, setSeznam] = useState<Dejavnost[]>([]);

  useEffect(() => {
    naloziDejavnosti().then(setSeznam);
  }, []);

  const posodobiInShrani = async (novSeznam: Dejavnost[]) => {
    setSeznam(novSeznam);
    await shraniDejavnosti(novSeznam);
  };

  const dodajDejavnost = async () => {
    const cisto = besedilo.trim();
    if (!cisto) return;

    const nova: Dejavnost = {
      id: Date.now().toString(),
      naziv: cisto,
      opravljeno: false,
    };

    setBesedilo('');
    await posodobiInShrani([nova, ...seznam]);
  };

  const preklopiOpravljeno = async (id: string) => {
    const nov = seznam.map((d) =>
      d.id === id ? { ...d, opravljeno: !d.opravljeno } : d
    );
    await posodobiInShrani(nov);
  };

  const odpriUrejanje = (dejavnost: Dejavnost) => {
    setIzbraniId(dejavnost.id);
    setUrediBesedilo(dejavnost.naziv);
    setStran('urejanje');
  };

  const shraniUrejanje = async () => {
    const cisto = urediBesedilo.trim();
    if (!cisto || !izbraniId) return;

    const nov = seznam.map((d) =>
      d.id === izbraniId ? { ...d, naziv: cisto } : d
    );
    await posodobiInShrani(nov);
    setIzbraniId(null);
    setStran('seznam');
  };

  const odpriBrisanje = (dejavnost: Dejavnost) => {
    setIzbraniId(dejavnost.id);
    setStran('brisanje');
  };

  const potrdiBrisanje = async () => {
    if (!izbraniId) return;

    const nov = seznam.filter((d) => d.id !== izbraniId);
    await posodobiInShrani(nov);
    setIzbraniId(null);
    setStran('seznam');
  };

  const izbranaDejavnost = seznam.find((d) => d.id === izbraniId);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar style="dark" />

        {stran === 'seznam' && (
          <>
            <Text style={styles.naslov}>Seznam dejavnosti</Text>

            <View style={styles.vrsticaVnos}>
              <TextInput
                style={styles.vnos}
                placeholder="Vnesi novo dejavnost..."
                value={besedilo}
                onChangeText={setBesedilo}
              />
              <TouchableOpacity style={styles.gumbDodaj} onPress={dodajDejavnost}>
                <Text style={styles.gumbTekst}>Dodaj</Text>
              </TouchableOpacity>
            </View>

            <FlatList
              data={seznam}
              keyExtractor={(item) => item.id}
              ListEmptyComponent={
                <Text style={styles.prazno}>Še ni dodanih dejavnosti.</Text>
              }
              renderItem={({ item }) => (
                <View style={styles.vrstica}>
                  <TouchableOpacity
                    style={styles.tekstWrap}
                    onPress={() => preklopiOpravljeno(item.id)}
                  >
                    <Text
                      style={[styles.tekst, item.opravljeno && styles.opravljeno]}
                    >
                      {item.opravljeno ? '✓ ' : '• '}
                      {item.naziv}
                    </Text>
                  </TouchableOpacity>

                  <View style={styles.gumbiDesno}>
                    <TouchableOpacity
                      style={styles.gumbUredi}
                      onPress={() => odpriUrejanje(item)}
                    >
                      <Text style={styles.gumbUrediTekst}>Uredi</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.gumbIzbrisi}
                      onPress={() => odpriBrisanje(item)}
                    >
                      <Text style={styles.gumbIzbrisiTekst}>Izbriši</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            />
          </>
        )}

        {stran === 'urejanje' && (
          <View style={styles.stranBox}>
            <Text style={styles.naslov}>Urejanje dejavnosti</Text>

            <TextInput
              style={styles.vnosPolno}
              value={urediBesedilo}
              onChangeText={setUrediBesedilo}
              placeholder="Nov naziv dejavnosti..."
            />

            <View style={styles.akcijeSpodaj}>
              <TouchableOpacity
                style={styles.gumbNazaj}
                onPress={() => setStran('seznam')}
              >
                <Text style={styles.gumbNazajTekst}>Nazaj</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.gumbDodaj} onPress={shraniUrejanje}>
                <Text style={styles.gumbTekst}>Shrani</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {stran === 'brisanje' && (
          <View style={styles.stranBox}>
            <Text style={styles.naslov}>Brisanje dejavnosti</Text>

            <View style={styles.karticaIzbrana}>
              <Text style={styles.karticaTekst}>
                {izbranaDejavnost ? izbranaDejavnost.naziv : 'Dejavnost ni najdena'}
              </Text>
            </View>

            <View style={styles.akcijeSpodaj}>
              <TouchableOpacity
                style={styles.gumbNazaj}
                onPress={() => setStran('seznam')}
              >
                <Text style={styles.gumbNazajTekst}>Prekliči</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.gumbPotrdiBrisanje}
                onPress={potrdiBrisanje}
              >
                <Text style={styles.gumbTekst}>Potrdi brisanje</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 20,
    paddingTop: 68,
    paddingBottom: 20,
  },
  naslov: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: 20,
    marginBottom: 14,
    color: '#111111',
  },
  opis: {
    fontSize: 16,
    color: '#444444',
    marginBottom: 12,
  },
  vrsticaVnos: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  vnos: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  vnosPolno: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 16,
  },
  gumbDodaj: {
    backgroundColor: '#2563EB',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  gumbTekst: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
  vrstica: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  tekstWrap: {
    flex: 1,
    marginRight: 8,
  },
  tekst: {
    fontSize: 16,
    color: '#111111',
  },
  opravljeno: {
    textDecorationLine: 'line-through',
    color: '#888888',
  },
  gumbiDesno: {
    flexDirection: 'row',
    gap: 6,
  },
  gumbUredi: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  gumbUrediTekst: {
    color: '#1D4ED8',
    fontWeight: '600',
  },
  gumbIzbrisi: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  gumbIzbrisiTekst: {
    color: '#DC2626',
    fontWeight: '600',
  },
  prazno: {
    textAlign: 'center',
    color: '#666666',
    marginTop: 30,
    fontSize: 15,
  },
  stranBox: {
    marginTop: 16,
  },
  karticaIzbrana: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    marginBottom: 20,
  },
  karticaTekst: {
    fontSize: 17,
    fontWeight: '600',
    color: '#111111',
  },
  akcijeSpodaj: {
    flexDirection: 'row',
    gap: 10,
  },
  gumbNazaj: {
    backgroundColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gumbNazajTekst: {
    color: '#111111',
    fontWeight: '600',
    fontSize: 16,
  },
  gumbPotrdiBrisanje: {
    backgroundColor: '#DC2626',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
  },
});