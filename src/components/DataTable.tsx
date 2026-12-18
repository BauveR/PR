import type { ReactNode } from 'react'

export interface Column<T> {
  key: string
  header: string
  render: (row: T) => ReactNode
  /** Encabezado solo para lectores de pantalla (p. ej. columna de acciones). */
  srOnlyHeader?: boolean
}

interface Props<T> {
  caption: string
  columns: Column<T>[]
  rows: T[]
  rowKey: (row: T) => string
}

/**
 * Tabla accesible (caption, th con scope) definida por columnas como datos.
 * Sin efecto cristal; el scroll horizontal en móvil no interfiere con Lenis.
 */
export function DataTable<T>({ caption, columns, rows, rowKey }: Props<T>) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white dark:border-paper/10 dark:bg-night" data-lenis-prevent>
      <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-ink/10 dark:border-paper/10">
            {columns.map((col) => (
              <th key={col.key} scope="col" className="px-4 py-3 font-semibold">
                <span className={col.srOnlyHeader ? 'sr-only' : undefined}>{col.header}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)} className="border-b border-ink/5 last:border-0 dark:border-paper/5">
              {columns.map((col) => (
                <td key={col.key} className="px-4 py-3 align-top">
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
