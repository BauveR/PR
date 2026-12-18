interface Props {
  caption: string
  headers: [string, string]
  rows: { key: string; label: string; value: string }[]
}

/** Tabla de dos columnas: la alternativa accesible a cada gráfica. */
export function StatTable({ caption, headers, rows }: Props) {
  return (
    <table className="w-full text-left text-sm">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr className="border-b border-ink/10 dark:border-paper/15">
          <th scope="col" className="py-2 font-semibold">{headers[0]}</th>
          <th scope="col" className="py-2 text-right font-semibold">{headers[1]}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.key} className="border-b border-ink/5 last:border-0 dark:border-paper/10">
            <th scope="row" className="py-1.5 font-normal">{row.label}</th>
            <td className="py-1.5 text-right tabular-nums">{row.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
