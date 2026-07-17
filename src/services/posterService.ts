import { Poster } from '@/types/poster';

/**
 * Persistência de cartazes 100% local (localStorage) — nenhuma API externa.
 * Isto mantém a aplicação totalmente funcional e testável apenas com dados
 * mockados, mantendo os cartazes entre recarregamentos da página.
 */
const STORAGE_KEY = 'poster-studio:posters';

const generateId = (): string =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

/** Monta um cartaz de exemplo com campos de produto já posicionados. */
const buildSampleData = (accent: string): string =>
  JSON.stringify({
    version: '5.3.0',
    objects: [
      {
        type: 'textbox',
        text: 'NOME DO PRODUTO',
        left: 300,
        top: 140,
        width: 460,
        fontSize: 34,
        fontWeight: 'bold',
        fontFamily: 'Poppins',
        textAlign: 'center',
        originX: 'center',
        fill: '#1A1A1A',
        dataField: 'name',
      },
      {
        type: 'textbox',
        text: '00,00',
        left: 300,
        top: 320,
        width: 260,
        fontSize: 84,
        fontWeight: 'bold',
        fontFamily: 'Poppins',
        textAlign: 'center',
        originX: 'center',
        fill: accent,
        dataField: 'price_regular',
      },
      {
        type: 'textbox',
        text: 'Cód. 00000',
        left: 300,
        top: 520,
        width: 220,
        fontSize: 22,
        fontFamily: 'Poppins',
        textAlign: 'center',
        originX: 'center',
        fill: '#6B6B6B',
        dataField: 'code',
      },
    ],
  });

const seedPosters = (): Poster[] => {
  const now = Date.now();
  return [
    {
      id: 'exemplo-oferta-semana',
      title: 'Oferta da Semana',
      thumbnail: '',
      data: buildSampleData('#C2410C'),
      selectedProductId: '',
      createdAt: now - 1000 * 60 * 60 * 24 * 3,
      updatedAt: now - 1000 * 60 * 60 * 24 * 3,
    },
    {
      id: 'exemplo-super-promo',
      title: 'Super Promoção',
      thumbnail: '',
      data: buildSampleData('#B91C1C'),
      selectedProductId: '',
      createdAt: now - 1000 * 60 * 60 * 24,
      updatedAt: now - 1000 * 60 * 60 * 24,
    },
  ];
};

const readStore = (): Poster[] => {
  if (typeof window === 'undefined') return seedPosters();

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const seeded = seedPosters();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }

  try {
    return JSON.parse(raw) as Poster[];
  } catch {
    const seeded = seedPosters();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }
};

const writeStore = (posters: Poster[]): void => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(posters));
};

export const getAllPosters = async (): Promise<Poster[]> =>
  readStore().sort((a, b) => b.updatedAt - a.updatedAt);

export const getPosterById = async (id: string): Promise<Poster | null> =>
  readStore().find((poster) => poster.id === id) ?? null;

export const savePoster = async (
  poster: Omit<Poster, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<Poster> => {
  const now = Date.now();
  const newPoster: Poster = {
    ...poster,
    id: generateId(),
    createdAt: now,
    updatedAt: now,
  };

  const posters = readStore();
  posters.push(newPoster);
  writeStore(posters);

  return newPoster;
};

export const updatePoster = async (
  id: string,
  posterData: Partial<Poster>,
): Promise<Poster | null> => {
  const posters = readStore();
  const index = posters.findIndex((poster) => poster.id === id);
  if (index === -1) return null;

  const updated: Poster = {
    ...posters[index],
    ...posterData,
    id,
    updatedAt: Date.now(),
  };
  posters[index] = updated;
  writeStore(posters);

  return updated;
};

export const deletePoster = async (id: string): Promise<boolean> => {
  const posters = readStore();
  const next = posters.filter((poster) => poster.id !== id);
  if (next.length === posters.length) return false;

  writeStore(next);
  return true;
};

export const duplicatePoster = async (id: string): Promise<Poster | null> => {
  const original = await getPosterById(id);
  if (!original) return null;

  const baseTitle = original.title.replace(/\s*\(cópia\)\s*$/i, '');
  return savePoster({
    title: `${baseTitle} (cópia)`,
    data: original.data,
    thumbnail: original.thumbnail,
    ...(original.selectedProductId
      ? { selectedProductId: original.selectedProductId }
      : {}),
  });
};
