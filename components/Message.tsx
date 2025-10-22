import React from 'react';
import { type ChatMessage } from '../types';
import { BotIcon, UserIcon, StorageIcon, TrashIcon, WarningIcon } from './Icons';

interface MessageProps {
  message: ChatMessage;
}

interface Section {
  title: string;
  content: string;
}

const parseBotResponse = (text: string): (Section | { type: 'initial'; content: string })[] => {
    const sections: Section[] = [];
    const sectionTitles = ['보관법', '폐수 처리', '유해성 정보'];
    const delimiters = sectionTitles.map(title => `===${title}===`);

    if (!delimiters.some(d => text.includes(d))) {
        // Assume it's the initial message or a simple text response
        return [{ type: 'initial', content: text }];
    }

    let remainingText = text;
    for (let i = 0; i < sectionTitles.length; i++) {
        const startDelimiter = delimiters[i];
        const endDelimiter = (i + 1 < sectionTitles.length) ? delimiters[i+1] : undefined;

        const startIndex = remainingText.indexOf(startDelimiter);
        if (startIndex === -1) continue;

        let endIndex = endDelimiter ? remainingText.indexOf(endDelimiter, startIndex) : undefined;
        if (endIndex === -1) endIndex = undefined;
        
        const content = remainingText.substring(startIndex + startDelimiter.length, endIndex).trim();
        sections.push({ title: sectionTitles[i], content });
    }

    return sections;
};

const formatContent = (content: string) => {
    return content.split('\n').filter(line => line.trim()).map((line, index) => {
        const cleanLine = line.replace('•', '').trim();
        const parts = cleanLine.split(':');
        const key = parts[0]?.trim();
        const value = parts.slice(1).join(':').trim();

        if (key && value) {
            let keyColorClass = 'text-gray-700'; // Default color
            if (['보관 장소', '참고 사항'].includes(key)) {
                keyColorClass = 'text-sky-700';
            } else if (['폐수 종류', '분류 사유'].includes(key)) {
                keyColorClass = 'text-green-700';
            } else if (['사고대비물질 기준', '유독물질 기준'].includes(key)) {
                keyColorClass = 'text-red-700';
            }

            return (
                <div key={index} className="text-sm">
                    <span className={`font-semibold ${keyColorClass}`}>{key}:</span> {value}
                </div>
            );
        }

        if (cleanLine.startsWith('※')) {
            return <div key={index} className="text-xs text-gray-500 pt-1">{cleanLine}</div>;
        }

        return <div key={index} className="text-sm">{cleanLine}</div>;
    });
};

const SectionCard: React.FC<{ section: Section }> = ({ section }) => {
    let bgColor, textColor, Icon;
    switch (section.title) {
        case '보관법':
            bgColor = 'bg-sky-50 border-sky-200';
            textColor = 'text-sky-700';
            Icon = StorageIcon;
            break;
        case '폐수 처리':
            bgColor = 'bg-green-50 border-green-200';
            textColor = 'text-green-700';
            Icon = TrashIcon;
            break;
        case '유해성 정보':
            bgColor = 'bg-red-50 border-red-200';
            textColor = 'text-red-700';
            Icon = WarningIcon;
            break;
        default:
            bgColor = 'bg-gray-100 border-gray-200';
            textColor = 'text-gray-700';
            Icon = () => null;
    }

    return (
        <div className={`p-4 rounded-lg border ${bgColor} mt-2 first:mt-0`}>
            <div className={`flex items-center gap-2 font-bold mb-2 ${textColor}`}>
                <Icon />
                <h3 className="text-md">{section.title}</h3>
            </div>
            <div className="space-y-1 text-gray-800">
                {formatContent(section.content)}
            </div>
        </div>
    );
};

const renderInitialText = (text: string) => {
    const lines = text.split('\n');
    const elements: React.ReactNode[] = [];
    let listItems: string[] = [];
  
    const flushList = () => {
      if (listItems.length > 0) {
        elements.push(
          <ul key={`ul-${elements.length}`} className="space-y-1 my-2 list-none pl-2">
            {listItems.map((item, i) => (
              <li key={i} className="flex items-baseline">
                <span className="mr-2 text-indigo-500">🧪</span>
                <span>{formatLine(item)}</span>
              </li>
            ))}
          </ul>
        );
        listItems = [];
      }
    };
  
    const formatLine = (line: string) => {
      if (line.includes('**')) {
        return <>{line.split('**').map((part, i) => i % 2 === 1 ? <strong key={i} className="font-bold">{part}</strong> : part)}</>;
      }
      return line;
    };
  
    lines.forEach((line, index) => {
      if (line.trim().startsWith('•')) {
        listItems.push(line.replace('•', '').trim());
      } else {
        flushList();
        if (line.trim()) {
            elements.push(<p key={index}>{formatLine(line)}</p>);
        }
      }
    });
  
    flushList();
    return elements;
};


const Message: React.FC<MessageProps> = ({ message }) => {
  const isUser = message.sender === 'user';
  const parsedResponse = !isUser ? parseBotResponse(message.text) : [];

  return (
    <div className={`flex items-start gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="flex-shrink-0 w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
          <BotIcon />
        </div>
      )}
      
      <div className={`max-w-md break-words ${isUser ? 'bg-indigo-600 text-white rounded-2xl rounded-tr-lg p-3' : ''}`}>
        {isUser ? (
          <p>{message.text}</p>
        ) : (
            <div>
            {parsedResponse.map((item, index) => {
                if ('type' in item && item.type === 'initial') {
                    return (
                        <div key={index} className="bg-gray-200 text-gray-800 rounded-2xl rounded-bl-none p-4 text-sm">
                           {renderInitialText(item.content)}
                        </div>
                    )
                }
                const section = item as Section;
                return <SectionCard key={index} section={section} />;
            })}
            </div>
        )}
      </div>

      {isUser && (
        <div className="flex-shrink-0 w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
          <UserIcon />
        </div>
      )}
    </div>
  );
};

export default Message;