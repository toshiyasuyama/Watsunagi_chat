import React, { useState } from 'react';

interface LoginProps {
  onLogin: (username: string) => void;
  language: 'ja' | 'en';
  setLanguage: (lang: 'ja' | 'en') => void;
}

const Login: React.FC<LoginProps> = ({ onLogin, language, setLanguage }) => {
  const [username, setUsername] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim()) {
      onLogin(username.trim());
    }
  };

  const texts = {
    ja: {
      welcome: "ようこそ",
      prompt: "続けるには名前を入力してください。",
      placeholder: "あなたの名前",
      button: "入室"
    },
    en: {
      welcome: "Welcome",
      prompt: "Please enter your name to continue.",
      placeholder: "Your Name",
      button: "Enter"
    }
  };

  return (
    <div className="flex items-center justify-center h-screen bg-gray-100 dark:bg-gray-900">
      <div className="w-full max-w-sm p-8 space-y-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg relative">
        <div className="absolute top-4 right-4">
            <button 
                onClick={() => setLanguage(language === 'ja' ? 'en' : 'ja')}
                className="px-3 py-1 font-semibold text-sm rounded-md text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
                {language === 'ja' ? 'English' : '日本語'}
            </button>
        </div>
        <h1 className="text-2xl font-bold text-center text-gray-900 dark:text-gray-100 pt-8">
          {texts[language].welcome}
        </h1>
        <p className="text-center text-gray-600 dark:text-gray-400">
          {texts[language].prompt}
        </p>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="username" className="sr-only">
              {texts[language].placeholder}
            </label>
            <input
              id="username"
              name="username"
              type="text"
              required
              className="w-full px-4 py-2 text-gray-900 bg-gray-100 dark:text-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder={texts[language].placeholder}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="w-full px-4 py-2 font-bold text-white bg-blue-500 rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            {texts[language].button}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;