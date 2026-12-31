import { beforeEach, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import localforage from 'localforage'
import StudentDashboard from '@/components/StudentDashboard'
import ClearDataButton from '@/components/ClearDataButton'
import ClassDetails from '@/components/ClassDetails'
import fixture from './fixtures/stored-v1.json'

let store
vi.mock('localforage', () => ({
  default: {
    getItem: vi.fn(async key => store.get(key) ?? null),
    setItem: vi.fn(async (key, value) => {
      store.set(key, value)
      return value
    }),
    removeItem: vi.fn(async key => { store.delete(key) }),
  },
}))

vi.mock('react-signature-pad-wrapper', async () => {
  const React = await import('react')
  return {
    default: React.forwardRef((props, ref) => {
      React.useImperativeHandle(ref, () => ({
        toDataURL: () => 'data:image/png;base64,DDDD',
        clear: () => {},
        isEmpty: () => false,
      }))
      return React.createElement('canvas')
    }),
  }
})

beforeEach(() => {
  vi.clearAllMocks()
  store = new Map(Object.entries(structuredClone(fixture)))
})

it('shows the stored attendance status on each roster card', async () => {
  render(<StudentDashboard />)
  const statuses = ['Signed In', 'Signed Out', 'Not Signed In']
  for (const [index, student] of fixture.studentRoster.entries()) {
    const title = await screen.findByText(student.name)
    const card = title.closest('[data-slot="card"]')
    expect(within(card).getByText(statuses[index])).toBeVisible()
  }
})

function confirm(name) {
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name }))
}

it('appends only the four sign-in fields', async () => {
  render(<StudentDashboard />)
  fireEvent.click(await screen.findByText(fixture.studentRoster[2].name))
  confirm('Sign In')
  await waitFor(() => expect(localforage.setItem).toHaveBeenCalledWith('students', [
    ...fixture.students,
    {
      ...fixture.studentRoster[2],
      timeIn: expect.any(String),
      signatureIn: 'data:image/png;base64,DDDD',
    },
  ]))
})

it('adds only the two sign-out fields and preserves the original record', async () => {
  render(<StudentDashboard />)
  fireEvent.click(await screen.findByText(fixture.studentRoster[0].name))
  confirm('Sign Out')
  confirm('Sign Out')
  await waitFor(() => expect(localforage.setItem).toHaveBeenCalledWith('students', [
    {
      ...fixture.students[0],
      timeOut: expect.any(String),
      signatureOut: 'data:image/png;base64,DDDD',
    },
    fixture.students[1],
  ]))
})

it('removes exactly the three storage keys on confirmation', async () => {
  const reload = vi.fn()
  render(<ClearDataButton />)
  fireEvent.click(screen.getByRole('button', { name: 'Start New Session' }))
  // jsdom makes location.reload non-configurable on the real window.
  vi.stubGlobal('window', Object.create(window, { location: { value: { reload } } }))
  try {
    confirm('Clear All Data')
    await waitFor(() => expect(reload).toHaveBeenCalledOnce())
    expect(localforage.removeItem.mock.calls).toStrictEqual([
      ['students'], ['classDetails'], ['studentRoster'],
    ])
  } finally {
    vi.unstubAllGlobals()
  }
})

it('persists all three class fields when the class name changes', async () => {
  render(<ClassDetails />)
  await screen.findByDisplayValue(fixture.classDetails.className)
  fireEvent.change(screen.getByLabelText('Class Name'), { target: { value: 'New Lab' } })
  expect(localforage.setItem).toHaveBeenCalledWith('classDetails', {
    className: 'New Lab', classWeek: '2', classDay: 'Friday',
  })
})
