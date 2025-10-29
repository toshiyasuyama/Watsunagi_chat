import React, { useState } from 'react';
import { MicIcon, SendIcon, LoadingSpinner } from './icons';

interface InputBarProps {
  onSendMessage: (message: string) => void;
  isRecording: boolean;
  onToggleRecording: () => void;
  isLoading: boolean;
  language: 'ja' | 'en';
}

const InputBar: React.FC<InputBarProps> = ({ onSendMessage, isRecording, onToggleRecording, isLoading, language }) => {
  const [text, setText] = useState('');

  const handleSend = () => {
    if (text.trim() && !isLoading) {
      onSendMessage(text.trim());
      setText('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };
  
  const placeholders = {
    ja: isRecording ? "録音中..." : "メッセージを入力またはマイクをクリック",
    en: isRecording ? "Recording..." : "Type a message or click the mic"
  };

  return (
    <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex items-center space-x-3">
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyPress={handleKeyPress}
        placeholder={placeholders[language]}
        className="flex-1 p-2 bg-gray-100 dark:bg-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        disabled={isLoading || isRecording}
      />
      <button
        onClick={onToggleRecording}
        disabled={isLoading}
        className={`p-2 rounded-full transition-colors duration-200 ${isRecording ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500'}`}
      >
        <MicIcon className="w-6 h-6" />
      </button>
      <button
        onClick={handleSend}
        disabled={isLoading || isRecording || !text.trim()}
        className="p-2 rounded-full bg-blue-500 text-white hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        {isLoading ? <LoadingSpinner className="w-6 h-6"/> : <SendIcon className="w-6 h-6" />}
      </button>
    </div>
  );
};

export default InputBar;