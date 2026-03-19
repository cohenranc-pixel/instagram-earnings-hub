import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, FileText, X } from 'lucide-react';

declare global {
    interface Window {
        pdfjsLib: any;
        mammoth: any;
    }
}

interface FileDropzoneProps {
  onTextExtracted: (text: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

const FileDropzone: React.FC<FileDropzoneProps> = ({ onTextExtracted, setLoading, setError }) => {
  const [file, setFile] = useState<File | null>(null);

  const extractTextFromPdf = async (file: File) => {
    const reader = new FileReader();
    reader.onload = async (event) => {
      if (!event.target?.result) return;
      const typedArray = new Uint8Array(event.target.result as ArrayBuffer);
      try {
        const pdf = await window.pdfjsLib.getDocument(typedArray).promise;
        let text = '';
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          text += content.items.map((item: any) => item.str).join(' ');
        }
        onTextExtracted(text);
      } catch (e) {
        console.error("Error parsing PDF:", e);
        setError("Could not read the PDF file. It may be corrupted or protected.");
      } finally {
        setLoading(false);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const extractTextFromDocx = async (file: File) => {
    const reader = new FileReader();
    reader.onload = async (event) => {
        if (!event.target?.result) return;
        try {
            const result = await window.mammoth.extractRawText({ arrayBuffer: event.target.result });
            onTextExtracted(result.value);
        } catch(e) {
            console.error("Error parsing DOCX:", e);
            setError("Could not read the DOCX file. It might be corrupted.");
        } finally {
            setLoading(false);
        }
    };
    reader.readAsArrayBuffer(file);
  };

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setError(null);
    if (acceptedFiles.length === 0) return;
    
    const acceptedFile = acceptedFiles[0];
    setFile(acceptedFile);
    setLoading(true);

    if (acceptedFile.type === 'application/pdf') {
      extractTextFromPdf(acceptedFile);
    } else if (acceptedFile.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      extractTextFromDocx(acceptedFile);
    } else {
        setError("Unsupported file type. Please upload a PDF or DOCX.");
        setLoading(false);
        setFile(null);
    }
  }, [onTextExtracted, setLoading, setError]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxFiles: 1,
    multiple: false,
  });
  
  const handleRemoveFile = () => {
      setFile(null);
      onTextExtracted('');
  };

  if (file) {
      return (
          <div className="p-4 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="h-6 w-6 text-brand-secondary"/>
                <span className="font-medium text-gray-800 dark:text-gray-200">{file.name}</span>
              </div>
              <button onClick={handleRemoveFile} className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600" aria-label="Remove file">
                  <X className="h-5 w-5 text-gray-500 dark:text-gray-400"/>
              </button>
          </div>
      )
  }

  return (
    <div
      {...getRootProps()}
      className={`p-6 border-2 border-dashed rounded-lg cursor-pointer text-center transition-colors ${
        isDragActive ? 'border-brand-secondary bg-teal-50 dark:bg-teal-900/20' : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
      }`}
    >
      <input {...getInputProps()} />
      <div className="flex flex-col items-center">
        <UploadCloud className="h-12 w-12 text-gray-400" />
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          {isDragActive ? (
            'Drop the file here ...'
          ) : (
            <>
              <span className="font-semibold text-brand-secondary">Click to upload</span> or drag and drop
            </>
          )}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-500">PDF or DOCX</p>
      </div>
    </div>
  );
};

export default FileDropzone;