/** Writes content/schema.json from the zod schema, so editors can check IFP files. */
import { writeFileSync } from 'node:fs'
import { z } from 'zod'
import { IfpSchema } from '../shared/ifp.ts'

export const schemaText = () => JSON.stringify(z.toJSONSchema(IfpSchema, { io: 'input' }), null, 2) + '\n'
if (import.meta.main) writeFileSync('content/schema.json', schemaText())
