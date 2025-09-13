'use client';
import { useState } from 'react';
import AskQuestions from './components/AskQuestions';
import PdfDropzone from './components/FileUpload';
import Page from './components/page';
import AskPage from './test';

export default function Home() {
  const [selectedFile, setSelectedFile] = useState(null);

  return (
    <div className="w-full">
      {/* <AskPage /> */}
      <PdfDropzone
        selectedFile={selectedFile}
        setSelectedFile={setSelectedFile}
      />
      {selectedFile && <AskQuestions selectedFile={selectedFile} />}
    </div>
  );
}
