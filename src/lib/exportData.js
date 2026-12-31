import Papa from 'papaparse';

export function buildExport(students, classDetails) {
  const signatures = {};
  let csv = '';
  if (students) {
    if (classDetails) {
      csv = `Class: ${classDetails.className}, Week: ${classDetails.classWeek}, Day: ${classDetails.classDay}\n`;
    }
    csv += Papa.unparse(students.map(student => ({
      'Student Name': student.name,
      'Student ID': student.id,
      'Time In': student.timeIn,
      'Time Out': student.timeOut,
    })), { escapeFormulae: true });

    students.forEach(student => {
      for (const direction of ['in', 'out']) {
        const signature = direction === 'in' ? student.signatureIn : student.signatureOut;
        if (signature) signatures[`${student.id}_sign${direction}.png`] = signature.split(',')[1];
      }
    });
  }

  // Strip characters that are unsafe in filenames before interpolating
  // the user-controlled class details into the download name.
  const safe = (value) => String(value ?? '').replace(/[^a-z0-9_-]+/gi, '_');
  const fileName = classDetails
    ? `${safe(classDetails.className)}_Week${safe(classDetails.classWeek)}_Day${safe(classDetails.classDay)}.zip`
    : 'lab_check_export.zip';
  const classDetailsText = classDetails ? JSON.stringify(classDetails, null, 2) : null;
  return { fileName, csv, classDetailsText, signatures };
}
