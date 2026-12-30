/**
 * Optional LongMemory-backed memory provider.
 *
 * Runtime: Node.js >= 20 and the official `longmemory` npm package
 * (`npm install longmemory@^2.1.6`). The package is loaded lazily, so
 * applications that never select this provider do not load it at all.
 *
 * Usage:
 *
 *     import { createLongMemoryProvider } from './lib/longmemory-provider.js';
 *
 *     const provider = createLongMemoryProvider();
 *     await provider.ingest({ user_id: 'alice', text: 'I prefer TypeScript' });
 *     const result = await provider.recall({ text: 'What language?', mode: 'strict' });
 *     await provider.close();
 *
 * Persistent form:
 *
 *     const provider = createLongMemoryProvider({
 *         store: 'sqlite',
 *         db_path: './longmemory.db',
 *         tenant_id: 'acme',
 *         user_id: 'alice',
 *     });
 *
 * The default in-memory form needs no service. The sqlite form relies on
 * the native dependency shipped with longmemory, so install the package
 * normally (without disabling install scripts) when using that store.
 */
export function createLongMemoryProvider(options = {}) {
    let clientPromise;

    const connect = () => {
        if (!clientPromise) {
            clientPromise = import('longmemory').then(({ createMemory }) =>
                createMemory(options)
            );
        }

        return clientPromise;
    };

    return {
        async ingest(entry) {
            const memory = await connect();
            return memory.ingest(entry);
        },
        async recall(query) {
            const memory = await connect();
            return memory.recall(query);
        },
        async close() {
            if (!clientPromise) {
                return;
            }

            const memory = await clientPromise;
            clientPromise = undefined;
            await memory.close();
        },
    };
}

export default createLongMemoryProvider;
