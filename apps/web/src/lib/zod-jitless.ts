import { z } from 'zod';

// ADR-0036: init configura antes del router; los layouts cubren navegación cliente.
// El hook importa este módulo solo en panel y catálogo para no cargar Zod en público.
z.config({ jitless: true });
