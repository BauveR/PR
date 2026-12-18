import { render, screen } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { content } from '@/content'
import { FormField } from './FormField'

describe('FormField', () => {
  it('asocia etiqueta, ayuda y error al campo', async () => {
    const { container } = render(<FormField label="Email" name="email" required hint="Para el reporte" error="No válido" />)
    const input = screen.getByLabelText('Email')
    expect(input).toBeRequired()
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Para el reporte No válido')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('marca los campos opcionales y sin error no es inválido', () => {
    render(<FormField label="Logo" name="logo" />)
    const input = screen.getByRole('textbox', { name: `Logo (${content.es.common.optional})` })
    expect(input).not.toHaveAttribute('aria-invalid')
    expect(input).not.toHaveAttribute('aria-describedby')
  })
})

describe('TextAreaField', () => {
  it('asocia etiqueta y ayuda al área de texto', async () => {
    const { TextAreaField } = await import('./FormField')
    render(<TextAreaField label="Enlaces" name="urls" required hint="Uno por línea" />)
    expect(screen.getByRole('textbox', { name: 'Enlaces' })).toHaveAccessibleDescription('Uno por línea')
  })
})
