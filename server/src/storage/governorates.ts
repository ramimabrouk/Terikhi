/** Reference data: the 24 governorates used by the Angular atlas. */
export interface Governorate {
  id: string;
  name: string;
  region: 'Nord' | 'Centre' | 'Sud';
}

export const GOVERNORATES: readonly Governorate[] = [
  { id: 'tunis', name: 'Tunis', region: 'Nord' },
  { id: 'ariana', name: 'Ariana', region: 'Nord' },
  { id: 'ben-arous', name: 'Ben Arous', region: 'Nord' },
  { id: 'manouba', name: 'Manouba', region: 'Nord' },
  { id: 'nabeul', name: 'Nabeul', region: 'Nord' },
  { id: 'bizerte', name: 'Bizerte', region: 'Nord' },
  { id: 'beja', name: 'Béja', region: 'Nord' },
  { id: 'jendouba', name: 'Jendouba', region: 'Nord' },
  { id: 'le-kef', name: 'Le Kef', region: 'Nord' },
  { id: 'siliana', name: 'Siliana', region: 'Nord' },
  { id: 'zaghouan', name: 'Zaghouan', region: 'Nord' },
  { id: 'sousse', name: 'Sousse', region: 'Centre' },
  { id: 'monastir', name: 'Monastir', region: 'Centre' },
  { id: 'mahdia', name: 'Mahdia', region: 'Centre' },
  { id: 'sfax', name: 'Sfax', region: 'Centre' },
  { id: 'kairouan', name: 'Kairouan', region: 'Centre' },
  { id: 'kasserine', name: 'Kasserine', region: 'Centre' },
  { id: 'sidi-bouzid', name: 'Sidi Bouzid', region: 'Centre' },
  { id: 'gabes', name: 'Gabès', region: 'Sud' },
  { id: 'medenine', name: 'Médenine', region: 'Sud' },
  { id: 'tataouine', name: 'Tataouine', region: 'Sud' },
  { id: 'gafsa', name: 'Gafsa', region: 'Sud' },
  { id: 'tozeur', name: 'Tozeur', region: 'Sud' },
  { id: 'kebili', name: 'Kébili', region: 'Sud' },
];
