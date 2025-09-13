'use client';

import { useState } from 'react';

export default function AskPage() {
  const [file, setFile] = useState(null);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAsk = async () => {
    if (!file) {
      alert('Please upload a file first');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('question', question);

    const res = await fetch('/api/ask', {
      method: 'POST',
      body: formData,
    });

    const data = await res.json();
    setAnswer(data.answer || data.error);
    setLoading(false);
  };

  return (
    <div className="p-6 max-w-xl mx-auto">
      <h1 className="text-xl font-bold mb-4">Ask Questions About a File</h1>

      <input
        type="file"
        onChange={(e) => setFile(e.target.files[0])}
        className="mb-2 block"
      />
      <input
        type="text"
        placeholder="Ask a question about the file"
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        className="border p-2 w-full mb-2"
      />
      <button
        onClick={handleAsk}
        disabled={loading}
        className="bg-blue-500 text-white px-4 py-2 rounded"
      >
        {loading ? 'Asking...' : 'Ask'}
      </button>

      {answer && (
        <div className="mt-4 p-2 border rounded bg-black ">
          <strong>Answer:</strong> {answer}
        </div>
      )}
    </div>
  );
}
