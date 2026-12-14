/**
 * Dónde guarda Supabase la sesión en la app de tienda: IndexedDB.
 *
 * La copia de seguridad de Android trabaja con archivos enteros, y todo
 * `localStorage` es uno solo. Con la sesión dentro, copiar el progreso subía
 * también las llaves de la cuenta. Aquí va en otro archivo, y las reglas de
 * `res/xml/backup_rules.xml` y `data_extraction_rules.xml` copian solo
 * `localStorage`. La web sigue como estaba: allí no hay copia que separar.
 *
 * Si IndexedDB falla, leer devuelve "no hay sesión" y escribir no hace nada: se
 * pide entrar otra vez, que es mejor que una pantalla rota.
 */

const DATABASE = "bintuitive-session";
const STORE = "values";

let opening: Promise<IDBDatabase> | null = null;

function open(): Promise<IDBDatabase> {
  opening ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DATABASE, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  }).catch((error) => {
    opening = null;
    throw error;
  });
  return opening;
}

async function run<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T | null> {
  try {
    const database = await open();
    return await new Promise<T>((resolve, reject) => {
      const transaction = database.transaction(STORE, mode);
      const request = action(transaction.objectStore(STORE));
      // Al completar y no al contestar: hasta entonces lo escrito puede perderse.
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error);
    });
  } catch {
    return null;
  }
}

export const sessionStore = {
  async getItem(key: string): Promise<string | null> {
    const value = await run<unknown>("readonly", (store) => store.get(key));
    return typeof value === "string" ? value : null;
  },
  async setItem(key: string, value: string): Promise<void> {
    await run("readwrite", (store) => store.put(value, key));
  },
  async removeItem(key: string): Promise<void> {
    await run("readwrite", (store) => store.delete(key));
  },
};
