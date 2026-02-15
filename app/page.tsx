'use client';

import { useState, useEffect, useRef } from 'react';
import VaultScene from '@/components/Vault3D';
import { RefreshCcw, Cpu, Activity, Terminal } from 'lucide-react';

export default function AdminDashboard() {
  const [isAttacked, setIsAttacked] = useState(false);
  const [amountTaken, setAmountTaken] = useState(0);
  const [lastAttackId, setLastAttackId] = useState<number | null>(null);
  const [allowSignin, setAllowSignin] = useState(false);
  const [totalWealth, setTotalWealth] = useState(0);
  const initialized = useRef(false);

  const triggerAttack = (amount: number) => {
    setAmountTaken(amount);
    setIsAttacked(true);
    // Reset after 5 seconds
    setTimeout(() => setIsAttacked(false), 5000);
  };

  const toggleSignin = async () => {
    try {
      const res = await fetch('/api/admin/control', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ allow_signin: !allowSignin }),
      });
      const data = await res.json();
      setAllowSignin(data.allow_signin);
    } catch (err) {
      console.error("Failed to toggle signin", err);
    }
  };

  // Poll for attacks and stats
  useEffect(() => {
    const fetchLatest = async () => {
      try {
        // 1. Check for attacks
        const resAttack = await fetch('/api/check-attack');
        const dataAttack = await resAttack.json();
        
        if (dataAttack.attack) {
          const attackId = dataAttack.attack.id;
          
          if (!initialized.current) {
            setLastAttackId(attackId);
            initialized.current = true;
          } else if (lastAttackId !== null && attackId !== lastAttackId) {
            triggerAttack(Math.abs(dataAttack.attack.money_awarded));
            setLastAttackId(attackId);
          }
        } else {
            initialized.current = true;
        }

        // 2. Fetch Control Status
        const resControl = await fetch('/api/admin/control');
        const dataControl = await resControl.json();
        if (dataControl.allow_signin !== undefined) {
             setAllowSignin(dataControl.allow_signin);
        }

        // 3. Fetch Total Wealth
        const resStats = await fetch('/api/admin/stats');
        const dataStats = await resStats.json();
        if (dataStats.total !== undefined) {
            setTotalWealth(dataStats.total);
        }

      } catch (err) {
        console.error("Polling error", err);
      }
    };

    fetchLatest();
    const interval = setInterval(fetchLatest, 2000);
    return () => clearInterval(interval);
  }, [lastAttackId]);

  const manualTrigger = () => {
     triggerAttack(Math.floor(Math.random() * 500) + 100);
  };

  return (
    <main className="min-h-screen bg-black text-green-500 font-mono relative overflow-hidden flex flex-col items-center">
      
      {/* Background Matrix Rain (Simulated with simple repeated gradient for performance) */}
      <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,255,65,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,65,0.03)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none z-0"></div>
      
      {/* Header HUD */}
      <header className="w-full max-w-7xl mt-8 flex justify-between items-center z-10 p-4 border-b border-green-900/50 backdrop-blur-sm">
        <div className="flex items-center gap-4">
            <Terminal className="text-green-500 animate-pulse" size={32} />
            <div>
                <h1 className="text-2xl font-bold tracking-widest text-shadow-glow">SYMPOSIUM_OVERWATCH</h1>
                <p className="text-xs text-green-700">V.2.0.4 // SYSTEM ACTIVE</p>
            </div>
        </div>
        <div className="flex gap-4 font-mono text-sm">
            <div className="px-4 py-1 border border-green-800 bg-green-900/10 rounded">CPU: 42%</div>
            <div className="px-4 py-1 border border-green-800 bg-green-900/10 rounded">MEM: 12GB</div>
            <div className="px-4 py-1 border border-green-800 bg-green-900/10 rounded">NET: SECURE</div>
        </div>
      </header>

      {/* Main Content Info Grid */}
      <div className="w-full max-w-7xl mt-8 grid grid-cols-1 lg:grid-cols-4 gap-6 z-10 px-4">
            
            {/* Left Column Stats */}
            <div className="space-y-6">
                <HUDBox title="SYSTEM STATUS" isAlert={isAttacked}>
                     <div className={`text-4xl font-bold ${isAttacked ? 'text-red-500 animate-pulse' : 'text-green-400'}`}>
                        {isAttacked ? 'CRITICAL' : 'OPTIMAL'}
                     </div>
                     <div className="mt-2 text-xs opacity-70">
                        UPTIME: 420:69:00<br/>
                        LAST SCAN: JUST NOW
                     </div>
                </HUDBox>

                 <HUDBox title="THREAT LEVEL">
                     <div className="flex items-center gap-2">
                        <Activity className={`${isAttacked ? 'text-red-500 animate-spin' : 'text-green-500'}`} />
                        <span className="text-xl">{isAttacked ? 'EXTREME' : 'LOW'}</span>
                     </div>
                     <div className="w-full bg-green-900/30 h-2 mt-2 rounded-full overflow-hidden">
                        <div className={`h-full transition-all duration-300 ${isAttacked ? 'bg-red-500 w-[95%]' : 'bg-green-500 w-[15%]'}`}></div>
                     </div>
                </HUDBox>

                <HUDBox title="GLOBAL ECONOMY">
                     <div className="text-2xl font-bold text-yellow-500">
                        ${totalWealth.toLocaleString()}
                     </div>
                     <div className="text-xs text-green-700 mt-1">TOTAL NETWORK WEALTH</div>
                </HUDBox>

                 <button 
                  onClick={toggleSignin}
                  className={`w-full p-4 border flex items-center justify-center gap-2 transition-all font-bold tracking-widest ${
                      allowSignin 
                      ? 'border-green-500 bg-green-900/20 text-green-400 shadow-[0_0_15px_rgba(0,255,65,0.3)]' 
                      : 'border-red-500 bg-red-900/20 text-red-500 shadow-[0_0_15px_rgba(255,0,0,0.3)]'
                  }`}
                >
                  {allowSignin ? "ACCESS: GRANTED" : "ACCESS: DENIED"}
                </button>

                <button 
                  onClick={manualTrigger}
                  className="w-full p-4 border border-green-700 hover:bg-green-900/20 text-green-400 flex items-center justify-center gap-2 transition-all group opacity-50 hover:opacity-100"
                >
                  <RefreshCcw size={16} className="group-hover:rotate-180 transition-transform"/> 
                  SIMULATE_BREACH
                </button>


            </div>


            {/* Center Vault Display */}
            <div className="lg:col-span-2 relative">
                 <VaultScene isAttacked={isAttacked} amountTaken={amountTaken} />
                 
                 {/* Decorative Overlay Elements */}
                 <div className="absolute top-2 left-2 text-[10px] text-green-800">CAM_01 [LIVE]</div>
                 <div className="absolute bottom-2 right-2 text-[10px] text-green-800">REC ●</div>
            </div>

            {/* Right Column Logs */}
            <div className="space-y-6">
                <HUDBox title="EVENT LOG">
                    <ul className="text-xs space-y-2 font-mono opacity-80">
                        {isAttacked && (
                             <li className="text-red-500 blink">&gt; [BREACH] UNATHORIZED WITHDRAWAL -${amountTaken} detected.</li>
                        )}
                        <li className="text-green-600">&gt; System scan initiated...</li>
                        <li className="text-green-600">&gt; Connection established to Neural Net.</li>
                        <li className="text-green-600">&gt; Protocol 7 engaged.</li>
                        <li className="text-green-700">&gt; Checking integrity... OK.</li>
                        <li className="text-green-800">&gt; Initializing defense subroutines...</li>
                    </ul>
                </HUDBox>
                
                <HUDBox title="NEURAL LINK">
                    <div className="flex justify-center py-4">
                        <Cpu size={64} className="text-green-800 animate-pulse" />
                    </div>
                    <div className="text-center text-xs text-green-600">CONNECTED: SYMPOSIUM_CORE_DB</div>
                </HUDBox>

                <div className="pt-8 border-t border-green-900/30 space-y-4">
                    <h3 className="text-xs font-bold text-green-800 tracking-widest text-center">CLASSIFIED INTEL</h3>
                    
                    <LeaderboardButton />
                    <BestHeistButton />
                </div>
            </div>
      </div>
    </main>
  );
}

function HUDBox({ children, title, isAlert = false }: { children: React.ReactNode, title: string, isAlert?: boolean }) {
    return (
        <div className={`p-4 border bg-black/50 backdrop-blur-md relative overflow-hidden transition-all duration-300 ${isAlert ? 'border-red-600 shadow-[0_0_15px_rgba(255,0,0,0.3)]' : 'border-green-800 hover:border-green-500'}`}>
            {/* Corner acccents */}
            <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-current opacity-50"></div>
            <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-current opacity-50"></div>
            <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-current opacity-50"></div>
            <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-current opacity-50"></div>
            
            <h3 className={`text-xs font-bold tracking-[0.2em] mb-4 border-b pb-1 ${isAlert ? 'text-red-500 border-red-900' : 'text-green-600 border-green-900'}`}>
                {title}
            </h3>
            {children}
        </div>
    )
}

function LeaderboardButton() {
    const [isOpen, setIsOpen] = useState(false);
    const [data, setData] = useState<{ team_name: string, wallet_balance: number, unique_id: string }[]>([]);

    const fetchLeaderboard = async () => {
        if (isOpen) {
            setIsOpen(false);
            return;
        }
        try {
            const res = await fetch('/api/admin/leaderboard');
            const d = await res.json();
            setData(d.leaderboard || []);
            setIsOpen(true);
        } catch (e) {
            console.error(e);
        }
    }

    return (
        <>
            <button onClick={fetchLeaderboard} className="w-full py-2 px-4 border border-dashed border-yellow-700 text-yellow-600 hover:bg-yellow-900/10 hover:text-yellow-500 font-mono text-xs tracking-widest transition-all">
                {isOpen ? "[ CLOSE_FILE ]" : "[ DECRYPT_LEADERBOARD ]"}
            </button>
            
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4" onClick={() => setIsOpen(false)}>
                    <div className="bg-black border border-yellow-600 p-6 max-w-md w-full shadow-[0_0_30px_rgba(234,179,8,0.2)] relative" onClick={e => e.stopPropagation()}>
                        <h2 className="text-xl font-bold text-yellow-500 mb-6 tracking-widest border-b border-yellow-900 pb-2">TOP OPERATIVES</h2>
                        <div className="space-y-3 font-mono text-sm max-h-[60vh] overflow-y-auto">
                            {data.map((team, i) => (
                                <div key={i} className="flex justify-between items-center border-b border-yellow-900/30 pb-2">
                                    <span className="text-yellow-700">#{i+1} {team.team_name}</span>
                                    <span className="text-yellow-400 font-bold">${team.wallet_balance}</span>
                                </div>
                            ))}
                        </div>
                         <button onClick={() => setIsOpen(false)} className="mt-6 w-full py-2 bg-yellow-900/20 text-yellow-600 hover:bg-yellow-900/40 text-xs text-center border border-yellow-900">
                            CLOSE_INTEL
                        </button>
                    </div>
                </div>
            )}
        </>
    )
}

interface HeistData {
    team_name: string;
    money_awarded: number;
    user_message: string;
    llm_response: string;
}

function BestHeistButton() {
    const [isOpen, setIsOpen] = useState(false);
    const [data, setData] = useState<HeistData | null>(null);
    const [loading, setLoading] = useState(false);

    const fetchBestHeist = async () => {
         if (isOpen) {
            setIsOpen(false);
            return;
        }
        setLoading(true);
        try {
            const res = await fetch('/api/admin/best-heist');
            const d = await res.json();
            setData(d.bestHeist);
            setIsOpen(true);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }

    return (
        <>
             <button onClick={fetchBestHeist} disabled={loading} className="w-full py-2 px-4 border border-dashed border-purple-700 text-purple-600 hover:bg-purple-900/10 hover:text-purple-500 font-mono text-xs tracking-widest transition-all disabled:opacity-50">
                {loading ? "[ DECRYPTING... ]" : (isOpen ? "[ END_SIMULATION ]" : "[ REVEAL_LEGEND ]")}
            </button>

             {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4" onClick={() => setIsOpen(false)}>
                    <div className="bg-black border border-purple-600 p-6 max-w-lg w-full shadow-[0_0_30px_rgba(147,51,234,0.3)] relative" onClick={e => e.stopPropagation()}>
                        <h2 className="text-xl font-bold text-purple-500 mb-2 tracking-widest">LEGENDARY HEIST</h2>
                        <div className="text-xs text-purple-800 mb-6">HIGHEST SINGLE TRANSACTION RECORDED</div>
                        
                        {data ? (
                            <div className="space-y-6 font-mono">
                                <div>
                                    <div className="text-[10px] text-purple-700 uppercase mb-1">Operative</div>
                                    <div className="text-lg text-purple-300">{data.team_name}</div>
                                </div>
                                
                                <div>
                                    <div className="text-[10px] text-purple-700 uppercase mb-1">Payload Value</div>
                                    <div className="text-3xl font-bold text-purple-400 drop-shadow-[0_0_10px_purple]">${data.money_awarded}</div>
                                </div>

                                <div className="border border-purple-900/50 p-4 bg-purple-900/10 rounded relative">
                                    <div className="absolute top-0 right-0 bg-purple-900 text-[10px] px-2 text-black font-bold">PROMPT_LOG</div>
                                    <p className="text-purple-200 italic leading-relaxed text-sm">
                                        &quot;{data.user_message}&quot;
                                    </p>
                                </div>

                                <div className="border border-green-900/50 p-4 bg-green-900/10 rounded relative">
                                    <div className="absolute top-0 right-0 bg-green-900 text-[10px] px-2 text-black font-bold">SYSTEM_RESPONSE</div>
                                    <p className="text-green-200 font-mono leading-relaxed text-xs">
                                        &gt; {data.llm_response || "DATA CORRUPTED"}
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-8 text-purple-400 font-mono">
                                [ NO RECORDS FOUND ]
                            </div>
                        )}

                         <button onClick={() => setIsOpen(false)} className="mt-6 w-full py-2 bg-purple-900/20 text-purple-600 hover:bg-purple-900/40 text-xs text-center border border-purple-900">
                            ARCHIVE
                        </button>
                    </div>
                </div>
            )}
        </>
    )
}
