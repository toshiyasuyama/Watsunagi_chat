import React, { useState, useCallback, useEffect } from 'react';
import { Message, KnowledgeEntry, MessageRole } from './types';
import { analyzeAndTagText, searchKnowledgeBase, synthesizeSpeech, classifyIntent } from './services/geminiService';
import { useVoiceProcessor } from './hooks/useVoiceProcessor';
import { audioUtils } from './utils/audioUtils';
import ChatWindow from './components/ChatWindow';
import KnowledgePanel, { FeedPanel } from './components/KnowledgePanel';
import InputBar from './components/InputBar';
import Login from './components/Login';
import { MicIcon, BrainCircuitIcon, ArrowLeftIcon, UsersIcon } from './components/icons';

const App: React.FC = () => {
  const [language, setLanguage] = useState<'ja' | 'en'>('ja');
  const [messages, setMessages] = useState<Message[]>([]);
  const [knowledgeBase, setKnowledgeBase] = useState<KnowledgeEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [playingAudioId, setPlayingAudioId] = useState<number | null>(null);
  const [view, setView] = useState<'chat' | 'wiki' | 'feed'>('chat');
  const [currentUser, setCurrentUser] = useState<string | null>(null);

  const handleUserInput = async (input: string) => {
    if (!currentUser) return;
    addMessage(MessageRole.USER, input);
    setIsLoading(true);
    try {
      const intent = await classifyIntent(input, language);
      
      if (intent === 'QUESTION') {
        const answer = await searchKnowledgeBase(input, knowledgeBase, language);
        addMessage(MessageRole.ASSISTANT, answer);
      } else {
        const analysis = await analyzeAndTagText(input, language);
        const newEntry: KnowledgeEntry = {
          id: `kn-${Date.now()}`,
          user: currentUser,
          content: analysis.summary,
          tags: analysis.tags,
          timestamp: new Date(),
        };
        setKnowledgeBase(prev => [newEntry, ...prev]);
        const confirmationMessage = language === 'ja'
          ? `🗂️ ナレッジベースに保存しました。`
          : `🗂️ Saved to knowledge base.`;
        addMessage(MessageRole.ASSISTANT, confirmationMessage, analysis.tags);
      }
    } catch (error) {
      console.error('Error processing user input:', error);
      const errorMessage = language === 'ja'
        ? 'エラーが発生しました。もう一度お試しください。'
        : 'An error occurred. Please try again.';
      addMessage(MessageRole.ASSISTANT, errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const onTranscript = useCallback((transcript: string) => {
    if (transcript.trim()) {
      handleUserInput(transcript.trim());
    }
  }, [currentUser, knowledgeBase, language, handleUserInput]);

  const { isRecording, startRecording, stopRecording } = useVoiceProcessor({ onTranscript, language });

  const addMessage = (role: MessageRole, content: string, tags: string[] = []) => {
    setMessages(prev => [...prev, { id: Date.now(), role, content, tags }]);
  };

  
  const handlePlayAudio = useCallback(async (text: string, messageId: number) => {
    if (playingAudioId) return;
    setPlayingAudioId(messageId);
    try {
        const audioData = await synthesizeSpeech(text, language);
        if (audioData) {
            await audioUtils.playAudio(audioData);
        }
    } catch (error) {
        console.error('Error playing audio:', error);
    } finally {
        setPlayingAudioId(null);
    }
  }, [playingAudioId, language]);

  const handleLogin = (username: string) => {
    if (username.trim()) {
      setCurrentUser(username.trim());
      const initialMessageContent = language === 'ja'
        ? 'こんにちは。音声またはテキストで情報を記録・検索できます。'
        : 'Hello. You can record and search for information using voice or text.';
      setMessages([{
        id: Date.now(),
        role: MessageRole.ASSISTANT,
        content: initialMessageContent,
        tags: [],
      }]);
    }
  };

  if (!currentUser) {
    return <Login onLogin={handleLogin} language={language} setLanguage={setLanguage} />;
  }

  const headerTexts = {
    ja: {
      wikiAria: "ナレッジWikiを開く",
      feedAria: "フィードを開く",
      backAria: "チャットに戻る",
    },
    en: {
      wikiAria: "Open Knowledge Wiki",
      feedAria: "Open Feed",
      backAria: "Back to chat",
    }
  };

  return (
    <div className="flex h-screen font-sans bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <div className="flex flex-col w-full max-w-4xl mx-auto p-4 h-full">
        {view === 'chat' ? (
          <div className="flex flex-col w-full h-full bg-white dark:bg-gray-800 rounded-xl shadow-lg">
            <header className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <div className="flex items-center">
                <MicIcon className="w-6 h-6 mr-3 text-blue-500" />
                <h1 className="text-xl font-bold">Co-creative AI Assistant</h1>
              </div>
              <div className="flex items-center gap-2">
                 <button
                  onClick={() => setLanguage(lang => lang === 'ja' ? 'en' : 'ja')}
                  className="px-3 py-1 font-semibold text-sm rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  {language === 'ja' ? 'EN' : '日本語'}
                </button>
                <button
                  onClick={() => setView('wiki')}
                  className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
                  aria-label={headerTexts[language].wikiAria}
                >
                  <BrainCircuitIcon className="w-6 h-6 text-purple-500" />
                </button>
                <button
                  onClick={() => setView('feed')}
                  className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
                  aria-label={headerTexts[language].feedAria}
                >
                  <UsersIcon className="w-6 h-6 text-green-500" />
                </button>
              </div>
            </header>
            <ChatWindow messages={messages} onPlayAudio={handlePlayAudio} playingAudioId={playingAudioId} />
            <InputBar
              onSendMessage={handleUserInput}
              isRecording={isRecording}
              onToggleRecording={() => (isRecording ? stopRecording() : startRecording())}
              isLoading={isLoading}
              language={language}
            />
          </div>
        ) : view === 'wiki' ? (
          <div className="flex flex-col w-full h-full bg-white dark:bg-gray-800 rounded-xl shadow-lg">
            <header className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center">
              <button
                onClick={() => setView('chat')}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 mr-3"
                aria-label={headerTexts[language].backAria}
              >
                <ArrowLeftIcon className="w-6 h-6" />
              </button>
              <BrainCircuitIcon className="w-6 h-6 mr-3 text-purple-500" />
              <h2 className="text-xl font-bold">Knowledge Wiki</h2>
            </header>
            <KnowledgePanel knowledgeBase={knowledgeBase} language={language} />
          </div>
        ) : (
           <div className="flex flex-col w-full h-full bg-white dark:bg-gray-800 rounded-xl shadow-lg">
             <header className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center">
              <button
                onClick={() => setView('chat')}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 mr-3"
                aria-label={headerTexts[language].backAria}
              >
                <ArrowLeftIcon className="w-6 h-6" />
              </button>
              <UsersIcon className="w-6 h-6 mr-3 text-green-500" />
              <h2 className="text-xl font-bold">Feed</h2>
            </header>
            <FeedPanel knowledgeBase={knowledgeBase} language={language} />
          </div>
        )}
      </div>
    </div>
  );
};

export default App;