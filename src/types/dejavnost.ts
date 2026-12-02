export interface Dejavnost {
  id: string;
  naziv: string;
  opravljeno: boolean;
}

export type Stran = 'seznam' | 'urejanje' | 'brisanje';