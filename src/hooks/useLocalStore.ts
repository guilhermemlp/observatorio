import { useEffect, useRef, useState } from 'react';
import type { Store } from '../domain/types';
import { KEY, emptyStore, loadDatabase, readStore, saveDatabase } from '../storage/database';

const READ_FAILURE =
  'Não foi possível concluir a leitura/migração dos dados locais. Os dados antigos foram preservados; não limpe o armazenamento do navegador e tente recarregar o aplicativo.';
const WRITE_FAILURE =
  'Não foi possível confirmar o salvamento no dispositivo. Os dados anteriores foram preservados; tente novamente e faça um backup quando possível.';

export type UpdateStore = (updater: (current: Store) => Store) => Promise<boolean>;

/**
 * Dono único dos dados do diário. Escritas passam por uma fila para que duas
 * gravações nunca se sobreponham, e o estado só muda depois de persistir.
 */
export function useLocalStore() {
  const [storageWarning, setStorageWarning] = useState('');
  const [ready, setReady] = useState(false);
  const [store, setStore] = useState<Store>(() => {
    try {
      return readStore();
    } catch {
      return emptyStore;
    }
  });
  const storeRef = useRef<Store>(emptyStore);
  const writeQueue = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const saved = await loadDatabase();
        if (!active) return;
        if (saved) {
          storeRef.current = saved;
          setStore(saved);
        } else {
          const legacy = readStore();
          await saveDatabase(legacy);
          if (!active) return;
          storeRef.current = legacy;
          setStore(legacy);
        }
        setStorageWarning('');
        setReady(true);
      } catch {
        if (active) setStorageWarning(READ_FAILURE);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const updateStore: UpdateStore = async (updater) => {
    let succeeded = false;
    const operation = writeQueue.current.then(async () => {
      const next = updater(storeRef.current);
      await saveDatabase(next);
      storeRef.current = next;
      setStore(next);
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        // IndexedDB é a fonte primária; o espelho em localStorage é opcional.
      }
      setStorageWarning('');
      succeeded = true;
    });
    writeQueue.current = operation.catch(() => {});
    try {
      await operation;
      return succeeded;
    } catch {
      setStorageWarning(WRITE_FAILURE);
      return false;
    }
  };

  return { store, ready, storageWarning, updateStore };
}
