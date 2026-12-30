import { expect, it } from 'vitest'
import { normalizeRoster } from './roster'

const student = { name: 'Test One', id: '001' }

it('recognizes Student Name and Student ID and trims values', () => {
  expect(normalizeRoster([{ 'Student Name': ' Test One ', 'Student ID': ' 001 ' }]))
    .toEqual({ students: [student] })
})

it('recognizes lowercase name and id', () => {
  expect(normalizeRoster([student])).toEqual({ students: [student] })
})

it('drops rows missing an ID', () => {
  expect(normalizeRoster([student, { name: 'Test Two' }])).toEqual({ students: [student] })
})

it('reports missing columns', () => {
  expect(normalizeRoster([{ Group: 'A' }])).toEqual({
    error: 'CSV must contain columns for student name and student ID. Expected columns like "name", "student name", "id", "student id"',
  })
})

it('reports an empty roster after filtering', () => {
  expect(normalizeRoster([{ name: '', id: '1' }, { name: 'Test', id: ' ' }]))
    .toEqual({ error: 'No valid student records found in CSV' })
})

it('preserves the legacy last matching column rule', () => {
  expect(normalizeRoster([{ Name: 'Test One', ID: '001', 'Advisor Name': 'Test Advisor' }]))
    .toEqual({ students: [{ name: 'Test Advisor', id: '001' }] })
})
