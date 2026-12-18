import { render, screen, within } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { DataTable, type Column } from './DataTable'

type Row = { id: string; name: string }
const columns: Column<Row>[] = [
  { key: 'name', header: 'Nombre', render: (r) => r.name },
  { key: 'actions', header: 'Acciones', srOnlyHeader: true, render: (r) => <button type="button">{`Editar ${r.name}`}</button> },
]

describe('DataTable', () => {
  it('renderiza una tabla accesible con caption y encabezados de columna', async () => {
    const { container } = render(<DataTable caption="Clientes" columns={columns} rows={[{ id: '1', name: 'Acme' }]} rowKey={(r) => r.id} />)
    const table = screen.getByRole('table', { name: 'Clientes' })
    expect(within(table).getAllByRole('columnheader').map((th) => th.textContent)).toEqual(['Nombre', 'Acciones'])
    expect(within(table).getByRole('cell', { name: 'Acme' })).toBeInTheDocument()
    expect(container.querySelector('[data-lenis-prevent]')).not.toBeNull()
    expect(await axe(container)).toHaveNoViolations()
  })
})
