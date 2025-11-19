import React, { useState } from 'react';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (text: string) => void;
  isProcessing: boolean;
}

const UploadModal: React.FC<UploadModalProps> = ({ isOpen, onClose, onUpload, isProcessing }) => {
  const [file, setFile] = useState<File | null>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = () => {
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      onUpload(text);
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 backdrop-blur-sm">
      <div className="bg-gray-800 rounded-xl p-6 w-full max-w-md border border-gray-700 shadow-2xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-white">Upload WhatsApp Chat</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="mb-6">
          <p className="text-gray-400 text-sm mb-4">
            Export a chat from WhatsApp (without media) and upload the .txt file here. 
            Our AI will extract jobs and services automatically.
          </p>
          
          <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-600 border-dashed rounded-lg cursor-pointer hover:bg-gray-700 transition-colors">
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <i className="fas fa-cloud-upload-alt text-3xl text-gray-400 mb-3"></i>
              <p className="mb-2 text-sm text-gray-400">
                <span className="font-semibold">Click to upload</span> or drag and drop
              </p>
              <p className="text-xs text-gray-500">.TXT files only</p>
            </div>
            <input type="file" className="hidden" accept=".txt" onChange={handleFileChange} />
          </label>
          {file && <p className="text-green-400 text-sm mt-2 text-center"><i className="fas fa-check-circle mr-1"></i> {file.name}</p>}
        </div>

        <button
          onClick={handleSubmit}
          disabled={!file || isProcessing}
          className={`w-full py-3 rounded-lg font-bold text-white flex items-center justify-center gap-2 transition-all ${
            !file || isProcessing
              ? 'bg-gray-600 cursor-not-allowed'
              : 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 shadow-lg shadow-blue-500/30'
          }`}
        >
          {isProcessing ? (
            <>
              <i className="fas fa-spinner fa-spin"></i> Processing...
            </>
          ) : (
            <>
              <i className="fas fa-magic"></i> Analyze & Map
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default UploadModal;
