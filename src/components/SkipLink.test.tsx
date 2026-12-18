import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { SkipLink } from './SkipLink'

describe('SkipLink', () => {
  it('es el primer elemento enfocable y apunta al contenido', async () => {
    const { container } = render(
      <>
        <SkipLink targetId="main">saltar</SkipLink>
        <button type="button">otro</button>
        <main id="main">contenido</main>
      </>,
    )
    await userEvent.tab()
    expect(screen.getByRole('link', { name: 'saltar' })).toHaveFocus()
    expect(screen.getByRole('link', { name: 'saltar' })).toHaveAttribute('href', '#main')
    expect(await axe(container)).toHaveNoViolations()
  })
})
