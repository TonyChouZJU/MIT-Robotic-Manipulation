export interface Chapter {
  sources: [number, string][]
  title: string
  core: string
  proof: string
  example: string
  guide: string
  question: [string, number, number, string, string]
}

export const blocks = (raw: string) =>
  raw
    .trim()
    .split('\n')
    .map((line) => {
      const kind = line.startsWith('# ') ? 'heading' : line.startsWith('= ') ? 'formula' : 'body'
      return { kind, value: kind === 'body' ? line : line.slice(2) }
    })
