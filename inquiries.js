import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { services } from './content.js'

const limits = { name: 100, email: 254, phone: 32, company: 150, service: 64, message: 4000 }
const serviceIds = new Set([...services.map(s => s.id), 'other'])

export function validate(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { error:'Invalid inquiry.' }
  const data = {}
  for (const [field, max] of Object.entries(limits)) {
    const value = body[field] ?? ''
    if (typeof value !== 'string' || value.length > max || value.includes('\0')) {
      return {field, error:'Check this field and keep it under '+(max+1)+' characters.'}
    }
    data[field] = value.trim()
  }
  if (data.name.length < 2) return {field:'name', error:'Enter your full name.'}
  if (!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/u.test(data.email)) {
    return {field:'email', error:'Enter a complete email address.'}
  }
  const digits = data.phone.replace(/\D/g, '')
  if (!/^\+?[\d ()-]+$/.test(data.phone) || digits.length < 7 || digits.length > 15) {
    return {field:'phone', error:'Enter a phone number with 7 to 15 digits.'}
  }
  if (!serviceIds.has(data.service)) return {field:'service', error:'Select a service.'}
  if (data.message.length < 10) return {field:'message', error:'Describe your project in at least 10 characters.'}
  return {data}
}

export function openStore(directory = process.env.DATA_DIR || 'data') {
  mkdirSync(directory, {recursive:true, mode:0o700})
  const db = new DatabaseSync(join(directory, 'inquiries.sqlite'))
  db.exec(`
    PRAGMA busy_timeout=3000;
    CREATE TABLE IF NOT EXISTS inquiries (
      id INTEGER PRIMARY KEY, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL, company TEXT NOT NULL,
      service TEXT NOT NULL, message TEXT NOT NULL
    ) STRICT
  `)
  // Older databases require a budget value. Preserve their original records.
  const legacy = db.prepare('PRAGMA table_info(inquiries)').all().some(c => c.name === 'budget')
  const insert = db.prepare(`INSERT INTO inquiries (name,email,phone,company,service,message${legacy ? ',budget' : ''})
    VALUES ($name,$email,$phone,$company,$service,$message${legacy ? ",''" : ''})`)
  return {
    save: data => insert.run(data),
    list: () => db.prepare('SELECT * FROM inquiries ORDER BY id DESC').all(),
    close: () => db.close()
  }
}

if (import.meta.main) {
  const store = openStore()
  console.log(JSON.stringify(store.list(), null, 2))
  store.close()
}
