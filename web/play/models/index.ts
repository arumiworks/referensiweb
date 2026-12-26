import type { ModelName } from '../../../shared/models.ts'
import type { Built } from './kit.ts'
import { cell, machines, molecules, solar, solids } from './made.ts'
import { butterfly, earth, plant, volcano, waterCycle } from './nature.ts'

export const BUILD: Record<ModelName, () => Built> = { solids, earth, volcano, plant, cell, 'water-cycle': waterCycle, solar, molecules, butterfly, machines }
