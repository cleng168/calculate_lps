
import React, { useState, useEffect, useCallback } from 'react';
import { NetworkResult } from './types';
import { ipToInt, intToIp, getMaskFromCidr, toBinary, isValidIp, getNetworkClass } from './utils/ipUtils';
import { InfoCard } from './components/InfoCard';

const App: React.FC = () => {
  const [ipInput, setIpInput] = useState('192.168.1.1/24');
  const [cidr, setCidr] = useState(24);
  const [result, setResult] = useState<NetworkResult | null>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved) return saved as 'dark' | 'light';
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'dark';
  });

  useEffect(() => {
    localStorage.setItem('theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const handleIpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setIpInput(val);

    // Auto-detect CIDR in the input string
    if (val.includes('/')) {
      const parts = val.split('/');
      const cidrPart = parseInt(parts[1], 10);
      if (!isNaN(cidrPart) && cidrPart >= 0 && cidrPart <= 32) {
        setCidr(cidrPart);
      }
    }
  };

  const calculate = useCallback(() => {
    // Extract IP portion from input (handle cases like 192.168.1.1/24)
    const ipOnly = ipInput.split('/')[0].trim();
    
    if (!isValidIp(ipOnly)) return;

    const ipIntValue = ipToInt(ipOnly);
    const maskInt = getMaskFromCidr(cidr);
    const networkInt = (ipIntValue & maskInt) >>> 0;
    const broadcastInt = (networkInt | ~maskInt) >>> 0;
    const wildcardInt = (~maskInt) >>> 0;

    const firstUsableInt = cidr < 31 ? (networkInt + 1) >>> 0 : networkInt;
    const lastUsableInt = cidr < 31 ? (broadcastInt - 1) >>> 0 : broadcastInt;
    
    const totalHosts = Math.pow(2, 32 - cidr);
    const usableHosts = cidr <= 30 ? totalHosts - 2 : (cidr === 31 ? 2 : 1);

    const firstOctet = parseInt(ipOnly.split('.')[0]);

    setResult({
      ip: ipOnly,
      cidr,
      mask: intToIp(maskInt),
      network: intToIp(networkInt),
      broadcast: intToIp(broadcastInt),
      firstUsable: intToIp(firstUsableInt),
      lastUsable: intToIp(lastUsableInt),
      totalHosts,
      usableHosts,
      wildcard: intToIp(wildcardInt),
      binaryIp: toBinary(ipIntValue),
      binaryMask: toBinary(maskInt),
      class: getNetworkClass(firstOctet)
    });
  }, [ipInput, cidr]);

  useEffect(() => {
    calculate();
  }, [calculate]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#020617] p-6 md:p-10 transition-colors duration-300 selection:bg-blue-500/30">
      <header className="max-w-[1600px] mx-auto mb-10 flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="flex-1">
          <h1 className="text-4xl font-bold text-indigo-600 dark:text-indigo-400 tracking-tight">
            NetPulse Engine
          </h1>
          <p className="text-slate-600 dark:text-slate-500 text-sm mt-1 font-medium">Professional Grade IP & Subnet Analysis Tool</p>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={toggleTheme}
            className="p-3 rounded-xl bg-white dark:bg-[#1e293b]/50 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1e293b] transition-all shadow-sm"
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/></svg>
            )}
          </button>
          <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]"></span>
              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-[0.2em]">System Operational</span>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Network Definition Box */}
        <section className="lg:col-span-12">
          <div className="bg-white dark:bg-[#0f172a]/40 border border-slate-200 dark:border-slate-800/60 p-8 rounded-2xl shadow-sm dark:shadow-none">
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-8 flex items-center gap-3">
              <svg className="w-5 h-5 text-blue-600 dark:text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
              Network Definition
            </h2>
            
            <div className="space-y-10">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">IP Address (Support CIDR like /24)</label>
                <input 
                  type="text" 
                  value={ipInput}
                  onChange={handleIpChange}
                  className="w-full bg-slate-50 dark:bg-[#1e293b]/50 border border-slate-200 dark:border-slate-700/50 rounded-xl px-8 py-6 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-2xl font-bold mono"
                  placeholder="192.168.1.1/24"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Subnet Mask (CIDR: /{cidr})</label>
                <div className="relative pt-1 px-2">
                  <input 
                    type="range" 
                    min="0" 
                    max="32" 
                    value={cidr}
                    onChange={(e) => setCidr(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-600 dark:accent-blue-500"
                  />
                  <div className="flex justify-between mt-6 text-[12px] text-slate-500 font-bold mono">
                    <span>/0</span>
                    <span>/8</span>
                    <span>/16</span>
                    <span>/24</span>
                    <span>/32</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Results Grid */}
        <section className="lg:col-span-12 space-y-6">
          {result && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <InfoCard 
                  label="Network Address" 
                  value={`${result.network}/${result.cidr}`} 
                  mono 
                  icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>} 
                />
                <InfoCard 
                  label="Broadcast Address" 
                  value={result.broadcast} 
                  mono 
                  icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/></svg>} 
                />
                <InfoCard 
                  label="Subnet Mask" 
                  value={result.mask} 
                  mono 
                  icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>} 
                />
                <InfoCard 
                  label="First Usable IP" 
                  value={result.firstUsable} 
                  mono 
                  icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 5l7 7-7 7M5 5l7 7-7 7"/></svg>}
                />
                <InfoCard 
                  label="Last Usable IP" 
                  value={result.lastUsable} 
                  mono 
                  icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7"/></svg>}
                />
                <InfoCard 
                  label="Usable Hosts" 
                  value={result.usableHosts.toLocaleString()} 
                  icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg>}
                />
              </div>

              {/* Binary Block */}
              <div className="bg-white dark:bg-[#0f172a]/40 border border-slate-200 dark:border-slate-800/60 p-8 rounded-2xl shadow-sm dark:shadow-none">
                <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-8">Binary Representation</h3>
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-500 dark:text-slate-400">IP Binary:</span>
                    <span className="mono text-blue-600 dark:text-[#3b82f6] text-lg sm:text-xl font-bold tracking-wider break-all">{result.binaryIp}</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-500 dark:text-slate-400">Mask Binary:</span>
                    <span className="mono text-blue-600 dark:text-[#3b82f6] text-lg sm:text-xl font-bold tracking-wider break-all">{result.binaryMask}</span>
                  </div>
                </div>
              </div>
            </>
          )}
        </section>
      </main>

      <footer className="max-w-[1600px] mx-auto mt-20 pb-12 pt-8 border-t border-slate-200 dark:border-slate-900/50 flex flex-col md:flex-row justify-between items-center gap-6 text-slate-500 dark:text-slate-600 text-[10px] font-bold uppercase tracking-[0.2em]">
        <p>&copy; 2024 NetPulse Technologies. Professional Subnet Analysis.</p>
        <div className="flex gap-8">
          <a href="#" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">VLAN Guide</a>
          <a href="#" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">API Reference</a>
          <a href="#" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Infrastructure Support</a>
        </div>
      </footer>
    </div>
  );
};

export default App;
