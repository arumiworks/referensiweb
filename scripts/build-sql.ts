/** Writes .sync.sql, which the deploy sends to D1. */
import { writeFileSync } from 'node:fs'
import { readContent } from './content.ts'
import { buildSql } from './sql.ts'

const content = readContent()
if (content.errors.length) throw new Error(content.errors.join('\n'))
const sql = buildSql(content)
writeFileSync('.sync.sql', sql.join('\n') + '\n')
console.log(`${sql.length} statements in .sync.sql`)
