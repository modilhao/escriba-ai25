import React from 'react';
import { HistoryItem } from '../types';

interface HistoryDashboardProps {
  history: HistoryItem[];
  onLoadHistory: (item: HistoryItem) => void;
  onClearHistory: () => void;
}

const HistoryDashboard: React.FC<HistoryDashboardProps> = ({ history, onLoadHistory, onClearHistory }) => {
  if (history.length === 0) {
    return (
      <div className="text-center py-24">
        <h2 className="text-2xl font-bold font-display text-slate-700">Seu Histórico está Vazio</h2>
        <p className="mt-2 text-slate-500">Quando você gerar mensagens, elas aparecerão aqui para você revisitar.</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-6 border-b border-slate-200 pb-4">
        <h2 className="text-3xl font-bold font-display text-slate-800">Histórico de Mensagens</h2>
        <button 
          onClick={onClearHistory} 
          className="bg-red-50 hover:bg-red-100 text-red-600 font-semibold py-2 px-4 rounded-lg transition-colors text-sm"
        >
          Limpar Histórico
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {history.map(item => (
          <div 
            key={item.id} 
            onClick={() => onLoadHistory(item)}
            className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm cursor-pointer hover:shadow-lg hover:border-blue-400 transition-all duration-200 flex flex-col justify-between"
          >
            <div>
              <p className="font-semibold text-slate-800 text-base mb-2">{item.summary}</p>
              <p className="text-sm text-slate-500 line-clamp-4 mb-4">{item.fullText}</p>
            </div>
            <div className="text-xs text-slate-400 border-t border-slate-100 pt-3 mt-auto">
              {new Date(item.timestamp).toLocaleString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HistoryDashboard;
