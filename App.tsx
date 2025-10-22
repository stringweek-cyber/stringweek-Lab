import React from 'react';
import Chatbot from './components/Chatbot';
import { FlaskIcon } from './components/Icons';

const App: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center font-sans p-4">
      <div className="w-full max-w-2xl h-[90vh] max-h-[800px] flex flex-col">
        <header className="bg-indigo-600 text-white p-4 rounded-t-xl text-center shadow-lg flex flex-col items-center justify-center">
          <div className="flex items-center gap-2">
            <FlaskIcon />
            <h1 className="text-2xl font-bold">과학실 시약 관리 챗봇</h1>
          </div>
          <p className="text-sm text-indigo-200 mt-1 font-bold">
            시약 검색 시 <span className="text-sky-300">보관법</span>, <span className="text-green-300">폐수 처리</span>, <span className="text-red-300">유해성 정보</span>를 알려드려요.
          </p>
        </header>
        <Chatbot />
      </div>
    </div>
  );
};

export default App;