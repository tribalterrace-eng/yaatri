import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// vitest runs without test.globals, so testing-library's automatic cleanup
// never self-registers. Centralized here so no test file has to remember it.
afterEach(() => cleanup());
