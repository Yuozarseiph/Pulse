import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import StatusDot from './StatusDot'

describe('StatusDot', () => {
  it('وضعیت آنلاین را به درستی نمایش می‌دهد', () => {
    render(<StatusDot status="online" />)
    expect(screen.getByText('آنلاین')).toBeInTheDocument()
  })

  it('وضعیت خطا را به درستی نمایش می‌دهد', () => {
    render(<StatusDot status="error" />)
    expect(screen.getByText('خطا')).toBeInTheDocument()
  })
})