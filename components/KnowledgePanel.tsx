import React from 'react';
import { KnowledgeEntry } from '../types';
import { TagIcon } from './icons';
import { UserIcon } from './RoleIcons';

interface KnowledgePanelProps {
  knowledgeBase: KnowledgeEntry[];
  language: 'ja' | 'en';
}

const KnowledgePanel: React.FC<KnowledgePanelProps> = ({ knowledgeBase, language }) => {
  const texts = {
    ja: {
      noKnowledge: "まだ知識が登録されていません。",
      hint: "音声かテキストで情報を追加してください。",
    },
    en: {
      noKnowledge: "No knowledge has been registered yet.",
      hint: "Add information using your voice or by typing.",
    }
  }

  return (
    <div className="flex-1 p-4 overflow-y-auto">
      {knowledgeBase.length === 0 ? (
        <div className="text-center text-gray-500 dark:text-gray-400 mt-8">
          <p>{texts[language].noKnowledge}</p>
          <p className="text-sm mt-2">{texts[language].hint}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {knowledgeBase.map((entry) => (
            <div key={entry.id} className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
              <p className="text-sm text-gray-800 dark:text-gray-200">{entry.content}</p>
              <div className="mt-3 pt-2 border-t border-gray-200 dark:border-gray-600">
                 <div className="flex flex-wrap gap-2 items-center">
                    <TagIcon className="w-4 h-4 text-gray-500 dark:text-gray-400"/>
                    {entry.tags.map((tag, index) => (
                    <span key={index} className="px-2 py-1 text-xs bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300 rounded-full">
                        {tag}
                    </span>
                    ))}
                 </div>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-2 text-right">
                  {entry.timestamp.toLocaleString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default KnowledgePanel;


interface FeedPanelProps {
  knowledgeBase: KnowledgeEntry[];
  language: 'ja' | 'en';
}

export const FeedPanel: React.FC<FeedPanelProps> = ({ knowledgeBase, language }) => {
    const texts = {
    ja: {
      noFeed: "まだフィードに表示する情報がありません。",
      hint: "音声かテキストで情報を追加してください。",
      userAdded: (user: string) => `${user}が情報を追加しました。`,
    },
    en: {
      noFeed: "There is no information to display in the feed yet.",
      hint: "Add information using your voice or by typing.",
      userAdded: (user: string) => `${user} added information.`,
    }
  }
  return (
    <div className="flex-1 p-4 sm:p-6 overflow-y-auto">
      {knowledgeBase.length === 0 ? (
        <div className="text-center text-gray-500 dark:text-gray-400 mt-8">
          <p>{texts[language].noFeed}</p>
          <p className="text-sm mt-2">{texts[language].hint}</p>
        </div>
      ) : (
        <div className="relative pl-8 border-l-2 border-gray-200 dark:border-gray-700">
          {knowledgeBase.map((entry) => (
            <div key={entry.id} className="mb-8">
              <div className="absolute -left-4 top-1">
                <UserIcon />
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                <div className="flex justify-between items-start">
                    <p className="font-bold text-gray-800 dark:text-gray-200">{texts[language].userAdded(entry.user)}</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 flex-shrink-0 ml-4">
                      {entry.timestamp.toLocaleString()}
                    </p>
                </div>

                <p className="text-sm text-gray-800 dark:text-gray-200 mt-2">{entry.content}</p>
                
                {entry.tags.length > 0 && (
                  <div className="mt-3 pt-2 border-t border-gray-200 dark:border-gray-600">
                     <div className="flex flex-wrap gap-2 items-center">
                        <TagIcon className="w-4 h-4 text-gray-500 dark:text-gray-400"/>
                        {entry.tags.map((tag, index) => (
                        <span key={index} className="px-2 py-1 text-xs bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300 rounded-full">
                            {tag}
                        </span>
                        ))}
                     </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};