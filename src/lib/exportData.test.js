import { expect, it } from 'vitest'
import { buildExport } from './exportData'
import { students, classDetails } from '../test/fixtures/stored-v1.json'

it('keeps the class line, column order, quoting and line endings', () => {
  expect(buildExport(students, classDetails).csv).toBe(
    'Class: Test Lab, Week: 2, Day: Friday\n' +
    'Student Name,Student ID,Time In,Time Out\r\n' +
    'Test Student One,001,"1/2/2026, 9:00:00 AM",\r\n' +
    'Test Student Two,002,"1/2/2026, 9:01:00 AM","1/2/2026, 10:00:00 AM"'
  )
})

it('sanitizes the download name', () => {
  expect(buildExport(students, {
    className: 'Bio 3/Lab', classWeek: '2', classDay: 'Mon',
  }).fileName).toBe('Bio_3_Lab_Week2_DayMon.zip')
})

it('uses the fallback name without class details', () => {
  const result = buildExport(students, null)
  expect(result.fileName).toBe('lab_check_export.zip')
  expect(result.classDetailsText).toBeNull()
  expect(result.csv).toMatch(/^Student Name,/)
})

it('preserves the signature names and base64 payloads', () => {
  expect(buildExport(students, classDetails).signatures).toEqual({
    '001_signin.png': 'AAAA',
    '002_signin.png': 'BBBB',
    '002_signout.png': 'CCCC',
  })
})

it('keeps formatted class details even without attendance', () => {
  const result = buildExport(null, classDetails)
  expect(result.classDetailsText).toBe(JSON.stringify(classDetails, null, 2))
  expect(result.signatures).toEqual({})
  expect(result.csv).toBe('')
})

it('prefixes formula-like student names with an apostrophe', () => {
  const { csv } = buildExport([{ ...students[0], name: '=HYPERLINK("x")' }], null)
  expect(csv.split('\r\n')[1]).toMatch(/^"'=HYPERLINK\(""x""\)",001,/)
})
