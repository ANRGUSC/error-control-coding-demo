import { useState } from 'react';
import { Link } from 'react-router-dom';
import { TabNavigation } from '../components/TabNavigation';
import { HammingTab } from '../components/hamming';
import { ConvTab } from '../components/convolutional';

export function Simulator() {
  const [activeTab, setActiveTab] = useState<'hamming' | 'convolutional'>('hamming');

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200">
      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-cyan-400">
                Error-Control Coding
              </h1>
              <p className="text-slate-400 text-sm">
                Interactive Demo for EE 597 Wireless Networks
              </p>
            </div>
            <nav className="flex gap-4">
              <Link
                to="/quiz"
                className="px-4 py-2 text-slate-300 hover:text-cyan-400 transition-colors"
              >
                Quiz
              </Link>
              <Link
                to="/dig-deeper"
                className="px-4 py-2 text-slate-300 hover:text-cyan-400 transition-colors"
              >
                Dig Deeper
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <div className="max-w-7xl mx-auto px-6 pt-6">
        <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-6">
        {activeTab === 'hamming' ? <HammingTab /> : <ConvTab />}
      </main>

      {/* Footer */}
      <footer className="bg-slate-800 border-t border-slate-700 mt-12">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between text-sm text-slate-500">
            <p>
              EE 597 Wireless Networks - USC
            </p>
            <p>
              Developed by Prof. Bhaskar Krishnamachari with Claude Code
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
