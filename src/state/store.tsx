import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { notify } from '@/components/dialogs';

import type { QuizAnswers } from '@/lib/preferences';
import { clearInvalidSizes, defaultState, deserialize, serialize, type AppState, type OwnedItem, type Profile } from '@/lib/store';

const KEY = 'fitted-state-v1';
const emptyQuiz = (): QuizAnswers => ({ likedStyles: {}, likedColors: [], dislikedColors: [] });

type Store = {
  state: AppState;
  updateProfile: (change: (p: Profile) => Profile) => void;
  addItem: (item: OwnedItem) => void;
  removeItem: (id: string) => void;
  /** Quiz answers while onboarding is in progress (kept in memory only). */
  quiz: QuizAnswers;
  setQuiz: (change: (q: QuizAnswers) => QuizAnswers) => void;
  resetQuiz: () => void;
};

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: (loaded: boolean) => ReactNode }) {
  const [state, setState] = useState<AppState | null>(null);
  const [quiz, setQuizState] = useState<QuizAnswers>(emptyQuiz);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((json) => setState(deserialize(json)))
      .catch(() => setState(defaultState()));
  }, []);

  useEffect(() => {
    if (state) AsyncStorage.setItem(KEY, serialize(state)).catch(() => notify("Couldn't save your changes. Your phone's browser storage may be full. Try deleting some closet photos."));
  }, [state]);

  const value: Store | null = state && {
    state,
    // Sizes from another chart are cleared whenever gender or chart changes.
    updateProfile: (change) => setState((s) => s && { ...s, profile: clearInvalidSizes(change(s.profile)) }),
    addItem: (item) => setState((s) => s && { ...s, closet: [item, ...s.closet] }),
    removeItem: (id) => setState((s) => s && { ...s, closet: s.closet.filter((i) => i.id !== id) }),
    quiz,
    setQuiz: (change) => setQuizState(change),
    resetQuiz: () => setQuizState(emptyQuiz()),
  };

  return <StoreContext.Provider value={value}>{children(state !== null)}</StoreContext.Provider>;
}

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore used before the store loaded');
  return store;
}
