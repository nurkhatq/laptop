import { readFile } from 'fs/promises'
import path from 'path'
import { Laptop } from '@/types/laptop'
import Dashboard from '@/components/Dashboard'

async function getLaptops(): Promise<Laptop[]> {
  const filePath = path.join(process.cwd(), 'public', 'laptops.json')
  const raw = await readFile(filePath, 'utf-8')
  return JSON.parse(raw)
}

export default async function Home() {
  const laptops = await getLaptops()
  return <Dashboard laptops={laptops} />
}
