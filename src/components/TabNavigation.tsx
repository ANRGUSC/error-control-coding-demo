interface TabNavigationProps {
  activeTab: 'hamming' | 'convolutional';
  onTabChange: (tab: 'hamming' | 'convolutional') => void;
}

export function TabNavigation({ activeTab, onTabChange }: TabNavigationProps) {
  return (
    <div className="flex border-b border-slate-700">
      <button
        onClick={() => onTabChange('hamming')}
        className={`px-6 py-3 font-medium transition-all duration-200 ${
          activeTab === 'hamming'
            ? 'bg-slate-800 text-cyan-400 border-t-2 border-x border-cyan-500 border-l-slate-700 border-r-slate-700 rounded-t-lg -mb-px'
            : 'text-slate-400 hover:text-slate-300'
        }`}
      >
        Block Codes (Hamming)
      </button>
      <button
        onClick={() => onTabChange('convolutional')}
        className={`px-6 py-3 font-medium transition-all duration-200 ${
          activeTab === 'convolutional'
            ? 'bg-slate-800 text-cyan-400 border-t-2 border-x border-cyan-500 border-l-slate-700 border-r-slate-700 rounded-t-lg -mb-px'
            : 'text-slate-400 hover:text-slate-300'
        }`}
      >
        Convolutional Codes
      </button>
    </div>
  );
}
