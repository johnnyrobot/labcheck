
import React from 'react';
import { Button } from "@/components/ui/button";
import localforage from 'localforage';
import { buildExport } from '@/lib/exportData';
import JSZip from 'jszip';

const ExportButton = () => {
  const handleExport = async () => {
    const zip = new JSZip();
    const students = await localforage.getItem('students');
    const classDetails = await localforage.getItem('classDetails');

    const { fileName, csv, classDetailsText, signatures } = buildExport(students, classDetails);
    if (students) {
      zip.file('sign_in_sheet.csv', csv);
      const folder = zip.folder('signatures');
      for (const [name, data] of Object.entries(signatures)) {
        folder.file(name, data, { base64: true });
      }
    }
    if (classDetailsText) {
      zip.file('class_details.txt', classDetailsText);
    }

    zip.generateAsync({ type: 'blob' }).then(content => {
      const link = document.createElement('a');
      const url = URL.createObjectURL(content);
      link.href = url;
      link.download = fileName;
      link.click();
      URL.revokeObjectURL(url);
    });
  };

  return (
    <Button onClick={handleExport}>
      Export Data
    </Button>
  );
};

export default ExportButton;
