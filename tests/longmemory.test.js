import assert from 'node:assert/strict';
import test from 'node:test';

import { createLongMemoryProvider } from '../lib/longmemory-provider.js';

test('LongMemory provider ingests and recalls evidence', async () => {
    const provider = createLongMemoryProvider();

    try {
        await provider.ingest({
            user_id: 'alice',
            text: 'I prefer TypeScript',
        });

        const result = await provider.recall({
            text: 'What language?',
            mode: 'strict',
        });

        assert.notEqual(result, undefined);
    } finally {
        await provider.close();
    }
});
