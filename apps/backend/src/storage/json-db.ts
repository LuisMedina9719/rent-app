import { promises as fs } from 'fs'
import * as path from 'path'

type JsonValue = Record<string, any>

export class JsonDB<T extends JsonValue> {
  private filePath: string
  private writing = Promise.resolve()  // cola simple para serializar escrituras

  constructor(baseDir: string, fileName: string, private defaultValue: T) {
    this.filePath = path.resolve(baseDir, fileName)
  }

  private async ensureDir() {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true })
  }

  private async readRaw(): Promise<T> {
    try {
      const buf = await fs.readFile(this.filePath)
      return JSON.parse(buf.toString()) as T
    } catch (e: any) {
      if (e.code === 'ENOENT') return this.defaultValue
      // si el JSON se dañó, respalda y reinicia
      await fs.rename(this.filePath, this.filePath + '.corrupt.' + Date.now())
      return this.defaultValue
    }
  }

  async read(): Promise<T> {
    await this.ensureDir()
    return this.readRaw()
  }

  async write(mutator: (curr: T) => T | Promise<T>) {
    // serializa escrituras para evitar carreras
    this.writing = this.writing.then(async () => {
      await this.ensureDir()
      const curr = await this.readRaw()
      const next = await mutator(curr)
      const tmp = this.filePath + '.tmp'
      await fs.writeFile(tmp, JSON.stringify(next, null, 2), 'utf8')
      await fs.rename(tmp, this.filePath) // escritura atómica
    })
    return this.writing
  }
}