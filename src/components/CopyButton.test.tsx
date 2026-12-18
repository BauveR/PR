import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { CopyButton } from './CopyButton'

describe('CopyButton', () => {
  it('copia el texto y lo anuncia', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    const { container } = render(<CopyButton text="https://x.example/r/abc" label="Copiar" accessibleLabel="Copiar enlace de Acme" copiedMessage="Copiado" />)
    await userEvent.click(screen.getByRole('button', { name: 'Copiar enlace de Acme' }))
    expect(writeText).toHaveBeenCalledWith('https://x.example/r/abc')
    expect(screen.getByRole('status')).toHaveTextContent('Copiado')
    expect(await axe(container)).toHaveNoViolations()
  })
})
