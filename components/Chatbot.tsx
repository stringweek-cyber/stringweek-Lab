import React, { useState, useRef, useEffect } from 'react';
import { type ChatMessage } from '../types';
import { getReagentInfo } from '../services/geminiService';
import Message from './Message';
import { SendIcon } from './Icons';

const Chatbot: React.FC = () => {
  const initialBotMessage: ChatMessage = {
    id: Date.now(),
    sender: 'bot',
    text: `[참고] 실험 폐수통의 종류
•**유기계 폐수통:** 유기 용매(알코올, 아세톤 등)
•**산성 폐수통:** pH 7 미만의 산성 용액
•**알칼리계 폐수통:** pH 7 초과의 염기성 용액
•**무기계 폐수통:** 중금속 이온 포함 또는 비산/염기성 무기물
궁금한 '시약 이름'을 입력하세요.`
  };

  const [messages, setMessages] = useState<ChatMessage[]>([initialBotMessage]);
  const [inputValue, setInputValue] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  };

  const handleSendMessage = async () => {
    const trimmedInput = inputValue.trim();
    if (!trimmedInput || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now(),
      sender: 'user',
      text: trimmedInput,
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const botResponseText = await getReagentInfo(trimmedInput);
      const botMessage: ChatMessage = {
        id: Date.now() + 1,
        sender: 'bot',
        text: botResponseText,
      };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      const errorMessage: ChatMessage = {
        id: Date.now() + 1,
        sender: 'bot',
        text: '정보를 가져오는 데 실패했습니다. 잠시 후 다시 시도해 주세요.',
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col flex-grow bg-white shadow-2xl rounded-b-xl overflow-hidden">
      <div className="flex-grow p-4 overflow-y-auto space-y-4 bg-gray-50">
        {messages.map(msg => (
          <Message key={msg.id} message={msg} />
        ))}
        {isLoading && (
          <div className="flex justify-start">
             <div className="flex items-center space-x-2 bg-gray-200 rounded-2xl p-3 max-w-lg">
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse [animation-delay:-0.3s]"></div>
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse [animation-delay:-0.15s]"></div>
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse"></div>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>
      <div className="bg-white p-4 border-t border-gray-200">
        <div className="flex items-center">
            <input
              type="text"
              value={inputValue}
              onChange={handleInputChange}
              onKeyPress={handleKeyPress}
              placeholder="궁금한 시약 이름을 입력하세요..."
              className="flex-grow bg-gray-100 text-gray-800 rounded-full py-3 px-5 focus:outline-none focus:ring-2 focus:ring-indigo-500 border border-gray-300"
              disabled={isLoading}
            />
            <button
              onClick={handleSendMessage}
              disabled={isLoading || !inputValue.trim()}
              className="ml-3 bg-indigo-600 text-white rounded-full p-3 disabled:bg-gray-400 disabled:cursor-not-allowed hover:bg-indigo-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <SendIcon />
            </button>
        </div>
        <p className="text-center text-gray-500 text-[10px] tracking-tighter mt-3 px-2">
          ※ 이 챗봇의 정보는 과학실험 안전 매뉴얼 등 공개 데이터를 기반으로 하며, AI 생성 정보를 포함합니다. AI는 실수할 수 있으니, 최종 판단은 반드시 공식 MSDS를 교차 확인해주세요.
        </p>
      </div>
    </div>
  );
};

export default Chatbot;