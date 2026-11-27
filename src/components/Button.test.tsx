import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import Button from './Button'

describe('کامپوننت Button', () => {
  it('کلیک کاربر را به درستی مدیریت می‌کند', () => {
    const handleClick = vi.fn()
    render(<Button onClick={handleClick}>ذخیره</Button>)

    const btn = screen.getByRole('button', { name: 'ذخیره' })
    expect(btn).toBeInTheDocument()

    fireEvent.click(btn)
    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it('در حالت loading دکمه غیرفعال می‌شود', () => {
    render(<Button loading>ذخیره</Button>)
    const btn = screen.getByRole('button')

    expect(btn).toBeDisabled()
  })
})