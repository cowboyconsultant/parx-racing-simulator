import React, { useState, useRef } from 'react';

interface ProgramInputProps {
  onAnalyze: (image: string | null, text: string | null) => void;
  isLoading: boolean;
}

export const ProgramInput: React.FC<ProgramInputProps> = ({ onAnalyze, isLoading }) => {
  const [mode, setMode] = useState<'upload' | 'text'>('upload');
  const [textInput, setTextInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        // Strip prefix for API
        setPreview(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = () => {
    let cleanBase64 = null;
    if (preview) {
        cleanBase64 = preview.split(',')[1];
    }
    onAnalyze(cleanBase64, mode === 'text' ? textInput : null);
  };

  return (
    <div className="w-full max-w-3xl mx-auto bg-parx-card p-6 rounded-xl shadow-lg border border-gray-700">
      <div className="flex space-x-4 mb-6">
        <button
          onClick={() => setMode('upload')}
          className={`flex-1 py-3 px-4 rounded-lg font-bold transition-colors ${
            mode === 'upload' 
              ? 'bg-parx-accent text-parx-dark' 
              : 'bg-parx-dark text-gray-400 hover:bg-gray-800'
          }`}
        >
          📸 Upload Program Image
        </button>
        <button
          onClick={() => setMode('text')}
          className={`flex-1 py-3 px-4 rounded-lg font-bold transition-colors ${
            mode === 'text' 
              ? 'bg-parx-accent text-parx-dark' 
              : 'bg-parx-dark text-gray-400 hover:bg-gray-800'
          }`}
        >
          📝 Paste Race Text
        </button>
      </div>

      <div className="min-h-[300px] flex flex-col justify-center">
        {mode === 'upload' ? (
          <div className="border-2 border-dashed border-gray-600 rounded-lg p-8 text-center hover:border-parx-accent transition-colors">
            {preview ? (
              <div className="relative">
                <img src={preview} alt="Preview" className="max-h-64 mx-auto rounded shadow-md" />
                <button 
                    onClick={() => { setPreview(null); if(fileInputRef.current) fileInputRef.current.value = ''; }}
                    className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600"
                >
                    ✕
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="text-6xl">📄</div>
                <p className="text-gray-300 font-medium">Click to upload a screenshot of the race entries</p>
                <p className="text-sm text-gray-500">Supports JPG, PNG (Max 5MB)</p>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*"
                  className="hidden"
                  id="file-upload"
                />
                <label 
                    htmlFor="file-upload"
                    className="inline-block bg-parx-dark text-white py-2 px-6 rounded-full cursor-pointer hover:bg-gray-700 border border-gray-600"
                >
                    Select File
                </label>
              </div>
            )}
          </div>
        ) : (
          <textarea
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Paste the race entry text here (Horse names, Jockeys, Odds)..."
            className="w-full h-64 bg-parx-dark border border-gray-600 rounded-lg p-4 text-gray-300 focus:ring-2 focus:ring-parx-accent focus:outline-none font-mono text-sm"
          />
        )}
      </div>

      <button
        onClick={handleSubmit}
        disabled={isLoading || (!preview && !textInput)}
        className={`w-full mt-6 py-4 rounded-lg font-bold text-lg uppercase tracking-wider transition-all transform hover:scale-[1.01] ${
          isLoading || (!preview && !textInput)
            ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
            : 'bg-gradient-to-r from-parx-accent to-emerald-600 text-white shadow-lg hover:shadow-emerald-500/30'
        }`}
      >
        {isLoading ? 'Processing...' : 'Run Simulations 🚀'}
      </button>
      
      <p className="text-center text-gray-500 text-xs mt-4">
        Optimized for Parx Racing entries from letsgoracingparx.com
      </p>
    </div>
  );
};
