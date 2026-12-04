import { z } from 'zod';

// ADR-0036: el panel necesita jitless por CSP; el hook global cargaría Zod en el público.
z.config({ jitless: true });
