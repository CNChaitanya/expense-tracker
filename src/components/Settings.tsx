import React, { useRef, useState, useEffect } from 'react';
import { useExpenses } from '../hooks/useExpenses';
import { exportToCSV, exportToJSON } from '../lib/export';
import { parseCSV } from '../lib/import';
import { Download, Upload, Database, Trash2, Volume2, VolumeX, Settings as SettingsIcon, Palette, FileText, LogOut, Key, Eye, EyeOff } from 'lucide-react';
import { ThemeSelector } from './ThemeSelector';
import { BankImport } from './BankImport';
import { AnimatePresence } from 'framer-motion';
import { useNotifications } from '../hooks/useNotification';

export const Settings: React.FC = () => {
  const { expenses, categories, addExpense } = useExpenses();
  const { addToast } = useNotifications();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [showBankImport, setShowBankImport] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);

  useEffect(() => {
    setSoundEnabled(localStorage.getItem('sound_effects') === 'true');
  }, []);

  const toggleSound = () => {
    const newValue = !soundEnabled;
    setSoundEnabled(newValue);
    localStorage.setItem('sound_effects', String(newValue));
  };

  const handleLogout = () => {
    localStorage.removeItem('exp-auth-user');
    window.location.href = '/login';
  };

  const handleSaveApiKey = () => {
    const key = (document.getElementById('anthropic-key') as HTMLInputElement).value;
    localStorage.setItem('exp-anthropic-key', key);
    addToast("API Key saved!", "success");
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const text = event.target?.result as string;
        const importedData = parseCSV(text, categories);
        for (const item of importedData) {
          if (item) {
            await addExpense(item);
          }
        }
        addToast(`Successfully imported ${importedData.length} transactions!`, "success");
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="space-y-8 pb-24">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Settings</h1>
        <p className="text-sm text-[var(--text-secondary)]">Personalize your Expenso workspace and local data.</p>
      </header>

      <div className="grid grid-cols-1 gap-8">
        {/* Visual Preferences */}
        <section className="surface-card rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3 text-primary-start">
            <Palette size={24} />
            <h2 className="text-xl font-semibold tracking-tight">Appearance</h2>
          </div>
          
          <ThemeSelector />
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <section className="surface-card rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-3 text-primary-start">
              <Database size={24} />
              <h2 className="text-xl font-semibold tracking-tight">Data</h2>
            </div>
            
            <div className="space-y-4">
              <div className="flex flex-col gap-3">
                <button 
                   onClick={() => setShowBankImport(true)}
                   className="w-full flex items-center justify-between rounded-2xl border border-[var(--border-color)] bg-[var(--surface-soft)] p-5 transition-colors hover:border-[var(--border-strong)]"
                >
                   <div className="flex items-center gap-4">
                      <div className="p-3 bg-[var(--brand-muted)] rounded-xl">
                         <FileText size={20} className="text-primary-start" />
                      </div>
                      <span className="text-sm font-semibold text-[var(--text-primary)]">Bank / UPI Import</span>
                   </div>
                </button>

                <div className="grid grid-cols-2 gap-3">
                   <button 
                     onClick={() => exportToCSV(expenses, categories)}
                     className="flex flex-col items-center gap-3 rounded-2xl border border-[var(--border-color)] bg-[var(--surface-soft)] p-5 transition-colors hover:border-[var(--border-strong)]"
                   >
                      <Download size={24} />
                      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-secondary)]">Export CSV</span>
                   </button>

                   <button 
                     onClick={() => exportToJSON(expenses, categories)}
                     className="flex flex-col items-center gap-3 rounded-2xl border border-[var(--border-color)] bg-[var(--surface-soft)] p-5 transition-colors hover:border-[var(--border-strong)]"
                   >
                      <Download size={24} />
                      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-secondary)]">Export JSON</span>
                   </button>
                </div>
              </div>

              <div className="pt-4">
                <input 
                  type="file" 
                  accept=".csv" 
                  className="hidden" 
                  ref={fileInputRef} 
                  onChange={handleImport}
                />
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full flex items-center justify-center gap-3 rounded-2xl border border-dashed border-[var(--border-strong)] p-5 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-secondary)] transition-colors hover:border-[var(--brand)] hover:text-[var(--brand)]"
                >
                  <Upload size={20} />
                  Import from CSV
                </button>
              </div>
            </div>
          </section>

          <section className="surface-card rounded-3xl p-6 sm:p-8 space-y-6 flex flex-col">
            <div className="flex items-center gap-3 text-primary-start">
              <SettingsIcon size={24} />
              <h2 className="text-xl font-semibold tracking-tight">System</h2>
            </div>
            
            <div className="space-y-6 flex-1 flex flex-col">
              <button 
                onClick={toggleSound}
                className="w-full flex items-center justify-between rounded-2xl border border-[var(--border-color)] bg-[var(--surface-soft)] p-5 transition-colors hover:border-[var(--border-strong)]"
              >
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-2xl ${soundEnabled ? 'bg-indigo-500/20 text-indigo-400' : 'bg-white/5 text-gray-400'}`}>
                    {soundEnabled ? <Volume2 size={24} /> : <VolumeX size={24} />}
                  </div>
                  <span className="text-sm font-semibold">Sound Effects</span>
                </div>
                <div className={`w-14 h-7 rounded-full relative transition-colors ${soundEnabled ? 'bg-emerald-500' : 'bg-gray-600'}`}>
                  <div className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-all shadow-lg ${soundEnabled ? 'left-8' : 'left-1'}`} />
                </div>
              </button>

              <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--surface-soft)] p-5 space-y-4">
                 <div className="flex items-center gap-3 text-indigo-400">
                    <Key size={18} />
                    <span className="text-xs font-semibold uppercase tracking-[0.14em]">Coach API Key</span>
                 </div>
                 <div className="flex gap-2">
                    <div className="relative flex-1">
                       <input 
                         id="anthropic-key"
                         type={showApiKey ? "text" : "password"}
                         placeholder="sk-ant-..."
                         defaultValue={localStorage.getItem('exp-anthropic-key') || ''}
                         className="input-field w-full rounded-2xl py-3 pl-5 pr-12 text-sm font-medium focus:focus-ring"
                       />
                       <button 
                         type="button" 
                         onClick={() => setShowApiKey(!showApiKey)}
                         className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                       >
                          {showApiKey ? <EyeOff size={18} /> : <Eye size={18} />}
                       </button>
                    </div>
                    <button onClick={handleSaveApiKey} className="rounded-2xl bg-[var(--brand)] px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-[var(--brand-strong)]">Save</button>
                 </div>
              </div>

              <div className="pt-8 mt-auto space-y-4">
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-3 rounded-2xl border border-[var(--border-color)] bg-[var(--surface-soft)] p-4 text-xs font-semibold uppercase tracking-[0.14em] transition-colors hover:border-red-500/30 hover:text-red-500"
                >
                  <LogOut size={18} /> Logout Session
                </button>
                
                <button 
                  className="w-full flex items-center justify-center gap-3 rounded-2xl border border-red-500/20 bg-red-500/5 p-4 text-xs font-semibold uppercase tracking-[0.14em] text-red-500 transition-colors hover:bg-red-500 hover:text-white"
                  onClick={() => {
                    if(confirm('Are you sure? This will delete ALL local data forever!')) {
                      localStorage.clear();
                      window.location.reload();
                    }
                  }}
                >
                  <Trash2 size={16} />
                  Wipe Local Database
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>

      <AnimatePresence>
         {showBankImport && <BankImport onClose={() => setShowBankImport(false)} />}
      </AnimatePresence>
    </div>
  );
};
