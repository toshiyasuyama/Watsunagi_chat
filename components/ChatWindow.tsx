
import React, { useRef, useEffect } from 'react';
import { Message, MessageRole } from '../types';
import { UserIcon, AssistantIcon } from './RoleIcons';
import { SpeakerWaveIcon, LoadingSpinner, TagIcon } from './icons';

interface ChatWindowProps {
  messages: Message[];
  onPlayAudio: (text: string, messageId: number) => void;
  playingAudioId: number | null;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ messages, onPlayAudio, playingAudioId }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div ref={scrollRef} className="flex-1 p-4 space-y-4 overflow-y-auto">
      {messages.map((msg) => (
        <div key={msg.id} className={`flex items-start gap-3 ${msg.role === MessageRole.USER ? 'justify-end' : 'justify-start'}`}>
          {msg.role === MessageRole.ASSISTANT && <AssistantIcon />}
          
          <div className={`max-w-md p-3 rounded-2xl ${msg.role === MessageRole.USER ? 'bg-blue-500 text-white rounded-br-none' : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-bl-none'}`}>
            <p className="whitespace-pre-wrap">{msg.content}</p>
            {msg.tags && msg.tags.length > 0 && (
              <div className="mt-2 pt-2 border-t border-gray-300 dark:border-gray-600 flex flex-wrap gap-2 items-center">
                <TagIcon className="w-4 h-4 text-gray-500 dark:text-gray-400"/>
                {msg.tags.map((tag, index) => (
                  <span key={index} className="px-2 py-1 text-xs bg-gray-300 dark:bg-gray-600 rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
            )}
            {msg.role === MessageRole.ASSISTANT && (
                <button
                    onClick={() => onPlayAudio(msg.content, msg.id)}
                    disabled={!!playingAudioId}
                    className="mt-2 text-gray-500 dark:text-gray-400 hover:text-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {playingAudioId === msg.id ? (
                        <LoadingSpinner className="w-5 h-5" />
                    ) : (
                        <SpeakerWaveIcon className="w-5 h-5" />
                    )}
                </button>
            )}
          </div>

          {msg.role === MessageRole.USER && <UserIcon />}
        </div>
      ))}
    </div>
  );
};


const RoleIcons: React.FC = () => {
    return (
        <>
            <UserIcon/>
            <AssistantIcon />
        </>
    )
}

export default ChatWindow;
