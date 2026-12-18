import { render, screen } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { GlassPanel } from './GlassPanel'
import { Heading } from './Heading'
import { KpiCard } from './KpiCard'
import { Section } from './Section'

describe('componentes base de cristal', () => {
  it('GlassPanel aplica el cristal y admite otra etiqueta', () => {
    render(<GlassPanel as="aside" aria-label="panel">contenido</GlassPanel>)
    expect(screen.getByRole('complementary', { name: 'panel' })).toHaveClass('glass')
  })

  it('Heading usa el nivel indicado', () => {
    render(<Heading level={2}>Título</Heading>)
    expect(screen.getByRole('heading', { level: 2, name: 'Título' })).toHaveClass('font-display')
  })

  it('Heading puede tener el aspecto de otro nivel sin cambiar su semántica', () => {
    render(<Heading level={2} look={3}>Panel</Heading>)
    expect(screen.getByRole('heading', { level: 2, name: 'Panel' })).not.toHaveClass('font-display')
  })

  it('Section asocia su título y muestra descripción y acciones', async () => {
    const { container } = render(
      <Section title="Rendimiento" description="Últimos 30 días" actions={<button type="button">Filtrar</button>}>
        <p>datos</p>
      </Section>,
    )
    expect(screen.getByRole('region', { name: 'Rendimiento' })).toHaveTextContent('Últimos 30 días')
    expect(screen.getByRole('button', { name: 'Filtrar' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('KpiCard expone etiqueta y valor como lista de definición y se marca para aparecer', async () => {
    const { container } = render(<KpiCard label="Clics totales" value="1.351" detail="+12 % esta semana" />)
    expect(screen.getByRole('term')).toHaveTextContent('Clics totales')
    expect(screen.getAllByRole('definition').map((d) => d.textContent)).toEqual(['1.351', '+12 % esta semana'])
    expect(container.querySelector('[data-reveal]')).not.toBeNull()
    expect(await axe(container)).toHaveNoViolations()
  })
})
