export function normalizeRoster(rows) {
  // Validate CSV structure
  const requiredColumns = ['name', 'id'];
  const headers = Object.keys(rows[0] || {}).map(h => h.toLowerCase().trim());

  const hasRequiredColumns = requiredColumns.every(col =>
    headers.some(header => header.includes(col) || header.includes('student'))
  );

  if (!hasRequiredColumns) {
    return { error: 'CSV must contain columns for student name and student ID. Expected columns like "name", "student name", "id", "student id"' };
  }

  // Process and normalize the data. Incomplete rows are skipped via the
  // filter below rather than thrown, so the user-facing empty-result
  // handling stays reachable inside this complete callback.
  const processedData = rows.map((row) => {
    const normalizedRow = {};
    Object.keys(row).forEach(key => {
      const normalizedKey = key.toLowerCase().trim();
      if (normalizedKey.includes('name')) {
        normalizedRow.name = (row[key] ?? '').trim();
      } else if (normalizedKey.includes('id')) {
        normalizedRow.id = (row[key] ?? '').trim();
      }
    });

    return normalizedRow;
  }).filter(row => row.name && row.id);

  if (processedData.length === 0) {
    return { error: 'No valid student records found in CSV' };
  }
  return { students: processedData };
}
