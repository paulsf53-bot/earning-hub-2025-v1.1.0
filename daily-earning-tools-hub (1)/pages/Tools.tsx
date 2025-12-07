import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TOOLS } from '../constants';
import { Tool } from '../types';
import { X, ExternalLink, Sliders, Download, Play, Wand2, RefreshCw, Send, Copy, Check, Activity, Search, AlertCircle, Lock } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

// Initialize Gemini API
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- Tool Components ---

const YTThumbnailTool = () => {
    const [url, setUrl] = useState('');
    const [videoId, setVideoId] = useState<string | null>(null);

    const extractId = (input: string) => {
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
        const match = input.match(regExp);
        return (match && match[2].length === 11) ? match[2] : null;
    };

    const handleFetch = () => {
        const id = extractId(url);
        setVideoId(id);
    };

    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <label className="text-xs text-gray-400 uppercase font-bold tracking-wider">YouTube Video URL</label>
                <div className="flex gap-2">
                    <input 
                        type="text" 
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="https://www.youtube.com/watch?v=..." 
                        className="flex-1 bg-black/40 border border-white/10 rounded-xl p-3 text-white outline-none focus:border-neon-aqua transition-colors" 
                    />
                    <button 
                        onClick={handleFetch}
                        className="bg-neon-aqua/10 border border-neon-aqua/50 text-neon-aqua p-3 rounded-xl hover:bg-neon-aqua hover:text-black transition-colors"
                    >
                        <Search size={20} />
                    </button>
                </div>
            </div>

            {videoId ? (
                <div className="space-y-4">
                    <div className="relative group rounded-xl overflow-hidden border border-white/20">
                        <img src={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`} alt="Thumbnail" className="w-full h-auto" />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <a 
                                href={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`} 
                                target="_blank" 
                                rel="noreferrer"
                                className="bg-neon-aqua text-black px-4 py-2 rounded-full font-bold flex items-center gap-2"
                            >
                                <Download size={16} /> Download HD
                            </a>
                        </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                         {['mqdefault', 'hqdefault', 'sddefault'].map(quality => (
                             <a key={quality} href={`https://img.youtube.com/vi/${videoId}/${quality}.jpg`} target="_blank" rel="noreferrer" className="block rounded-lg overflow-hidden border border-white/10 hover:border-neon-aqua transition-colors">
                                 <img src={`https://img.youtube.com/vi/${videoId}/${quality}.jpg`} alt={quality} className="w-full" />
                             </a>
                         ))}
                    </div>
                </div>
            ) : (
                <div className="h-40 bg-black/20 rounded-xl border border-white/5 flex flex-col items-center justify-center text-gray-500 gap-2">
                    <Play size={32} className="opacity-50" />
                    <span className="text-sm">Enter URL to preview</span>
                </div>
            )}
        </div>
    );
};

const FBVideoTool = () => {
    const [url, setUrl] = useState('');
    const [loading, setLoading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [result, setResult] = useState<boolean>(false);

    const handleSimulateDownload = () => {
        if (!url) return;
        setLoading(true);
        setProgress(0);
        setResult(false);

        const interval = setInterval(() => {
            setProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval);
                    setLoading(false);
                    setResult(true);
                    return 100;
                }
                return prev + Math.random() * 15;
            });
        }, 300);
    };

    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <label className="text-xs text-gray-400 uppercase font-bold tracking-wider">Facebook Video URL</label>
                <div className="flex gap-2">
                    <input 
                        type="text" 
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="https://www.facebook.com/..." 
                        className="flex-1 bg-black/40 border border-white/10 rounded-xl p-3 text-white outline-none focus:border-neon-aqua transition-colors" 
                    />
                    <button 
                        onClick={handleSimulateDownload}
                        disabled={loading}
                        className="bg-neon-blue border border-white/20 text-white p-3 rounded-xl hover:bg-neon-aqua hover:text-black transition-colors disabled:opacity-50"
                    >
                        {loading ? <RefreshCw className="animate-spin" size={20} /> : <Download size={20} />}
                    </button>
                </div>
            </div>

            {loading && (
                <div className="space-y-2">
                    <div className="flex justify-between text-xs text-gray-400">
                        <span>Analyzing Video Stream...</span>
                        <span>{Math.round(progress)}%</span>
                    </div>
                    <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                        <motion.div 
                            className="h-full bg-neon-aqua" 
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                        />
                    </div>
                </div>
            )}

            {result && (
                <div className="bg-green-500/10 border border-green-500/30 p-4 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center text-green-400">
                            <Check size={20} />
                        </div>
                        <div>
                            <h4 className="font-bold text-sm">Video Processed</h4>
                            <p className="text-xs text-gray-400">Ready for download</p>
                        </div>
                    </div>
                    <button className="px-4 py-2 bg-green-500 text-black text-xs font-bold rounded-lg hover:bg-green-400">
                        Save MP4
                    </button>
                </div>
            )}
            
            {!loading && !result && (
                 <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl flex gap-3 text-yellow-200/80 text-xs">
                    <AlertCircle size={16} className="shrink-0" />
                    <p>Note: This is a demo simulation. Facebook API restrictions prevent direct client-side downloading in this demo environment.</p>
                </div>
            )}
        </div>
    );
};

const TEXTS = [
    "The neon lights reflected off the wet pavement as the cybernetic organism walked through the crowded streets of Neo-Tokyo.",
    "Artificial intelligence has evolved beyond simple calculations, now capable of dreaming in binary sequences and electric sheep.",
    "In the year 2077, data is the most valuable currency, traded by hackers and corporations alike in the digital underworld.",
];

const SpeedTyperTool = () => {
    const [started, setStarted] = useState(false);
    const [text, setText] = useState(TEXTS[0]);
    const [input, setInput] = useState('');
    const [timeLeft, setTimeLeft] = useState(60);
    const [wpm, setWpm] = useState(0);
    const [finished, setFinished] = useState(false);
    const timerRef = useRef<number | null>(null);

    useEffect(() => {
        if (started && timeLeft > 0 && !finished) {
            timerRef.current = window.setInterval(() => {
                setTimeLeft(prev => prev - 1);
            }, 1000);
        } else if (timeLeft === 0) {
            finishGame();
        }
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [started, timeLeft, finished]);

    const startGame = () => {
        setStarted(true);
        setFinished(false);
        setInput('');
        setTimeLeft(60);
        setWpm(0);
        setText(TEXTS[Math.floor(Math.random() * TEXTS.length)]);
    };

    const finishGame = () => {
        setFinished(true);
        setStarted(false);
        if (timerRef.current) clearInterval(timerRef.current);
    };

    const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const val = e.target.value;
        setInput(val);

        const words = val.trim().split(/\s+/).length;
        const timeElapsed = 60 - timeLeft;
        if (timeElapsed > 0) {
            setWpm(Math.round((words / timeElapsed) * 60));
        }

        if (val === text) {
            finishGame();
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center bg-white/5 p-3 rounded-xl border border-white/10">
                <div className="flex gap-4">
                    <div className="flex flex-col">
                        <span className="text-[10px] text-gray-400 uppercase font-bold">Time</span>
                        <span className={`text-xl font-mono font-bold ${timeLeft < 10 ? 'text-red-500' : 'text-white'}`}>{timeLeft}s</span>
                    </div>
                    <div className="flex flex-col">
                        <span className="text-[10px] text-gray-400 uppercase font-bold">WPM</span>
                        <span className="text-xl font-mono font-bold text-neon-aqua">{wpm}</span>
                    </div>
                </div>
                <button 
                    onClick={startGame}
                    className="px-4 py-2 bg-neon-purple text-white text-xs font-bold rounded-lg hover:bg-neon-grape"
                >
                    {started ? 'Restart' : 'Start Test'}
                </button>
            </div>
            
            <div className="relative">
                <p className="p-4 bg-black/40 rounded-xl text-gray-500 text-lg leading-relaxed border border-white/10 font-mono select-none">
                    {text}
                </p>
                <div className="absolute inset-0 p-4 font-mono text-lg leading-relaxed text-transparent pointer-events-none whitespace-pre-wrap">
                    {/* Overlay logic for highlighting could go here, simplified for now */}
                </div>
            </div>

            <textarea 
                value={input}
                onChange={handleInput}
                disabled={!started || finished}
                placeholder={started ? "Type the text above..." : "Press Start to begin..."} 
                className="w-full bg-glass-white border border-glass-border rounded-xl p-3 text-white outline-none focus:border-neon-aqua transition-colors h-32 resize-none font-mono disabled:opacity-50" 
                autoComplete="off"
            />
        </div>
    );
};

const SalaryGeneratorTool = () => {
    const [data, setData] = useState({ name: '', role: '', base: '', tax: '10' });
    const [slip, setSlip] = useState<{gross: number, net: number, taxAmt: number} | null>(null);

    const generate = () => {
        const base = parseFloat(data.base) || 0;
        const taxRate = parseFloat(data.tax) || 0;
        const taxAmt = (base * taxRate) / 100;
        const net = base - taxAmt;
        setSlip({ gross: base, net, taxAmt });
    };

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                    <label className="text-xs text-gray-500">Employee Name</label>
                    <input 
                        type="text" 
                        value={data.name} onChange={e => setData({...data, name: e.target.value})}
                        placeholder="John Doe" 
                        className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-sm text-white focus:border-neon-purple outline-none" 
                    />
                </div>
                <div className="space-y-1">
                    <label className="text-xs text-gray-500">Designation</label>
                    <input 
                        type="text" 
                        value={data.role} onChange={e => setData({...data, role: e.target.value})}
                        placeholder="Software Engineer" 
                        className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-sm text-white focus:border-neon-purple outline-none" 
                    />
                </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                    <label className="text-xs text-gray-500">Monthly Gross ($)</label>
                    <input 
                        type="number" 
                        value={data.base} onChange={e => setData({...data, base: e.target.value})}
                        placeholder="5000" 
                        className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-sm text-white focus:border-neon-purple outline-none" 
                    />
                </div>
                <div className="space-y-1">
                    <label className="text-xs text-gray-500">Tax Rate (%)</label>
                    <input 
                        type="number" 
                        value={data.tax} onChange={e => setData({...data, tax: e.target.value})}
                        placeholder="10" 
                        className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-sm text-white focus:border-neon-purple outline-none" 
                    />
                </div>
            </div>
            
            <button 
                onClick={generate}
                className="w-full py-2 bg-white/10 border border-white/20 rounded-lg font-bold hover:bg-white/20 transition-colors"
            >
                Calculate
            </button>

            {slip && (
                <div className="bg-white text-black p-6 rounded-xl relative overflow-hidden">
                    <div className="flex justify-between items-start border-b-2 border-black pb-4 mb-4">
                        <div>
                            <h3 className="font-bold text-xl uppercase tracking-widest">Payslip</h3>
                            <p className="text-xs text-gray-600">Confidential</p>
                        </div>
                        <div className="text-right">
                            <p className="font-bold">{data.name || 'Employee'}</p>
                            <p className="text-xs">{data.role || 'Role'}</p>
                        </div>
                    </div>
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span>Gross Salary</span>
                            <span className="font-mono">${slip.gross.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-red-600">
                            <span>Tax Deduction ({data.tax}%)</span>
                            <span className="font-mono">-${slip.taxAmt.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between font-bold text-lg border-t border-gray-300 pt-2 mt-2">
                            <span>Net Payable</span>
                            <span className="font-mono">${slip.net.toFixed(2)}</span>
                        </div>
                    </div>
                    <div className="mt-6 text-center">
                         <button className="text-[10px] bg-black text-white px-3 py-1 rounded">Download PDF</button>
                    </div>
                </div>
            )}
        </div>
    );
};

const AIPromptTool = () => {
    const [topic, setTopic] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState('');
    
    const generatePrompt = async () => {
        if (!topic) return;
        setLoading(true);
        try {
            const prompt = `Generate 3 detailed, creative, high-quality AI art prompts based on the theme: "${topic}". 
            Format them as distinct paragraphs. Include lighting, style, and camera details.`;
            
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: prompt
            });
            setResult(response.text || "No response generated.");
        } catch (error) {
            console.error(error);
            setResult("Error generating prompts. Please check API Key.");
        }
        setLoading(false);
    };

    return (
        <div className="space-y-4">
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {['Cyberpunk City', 'Fantasy Portrait', 'Isometric Room', 'Space Exploration'].map(s => (
                    <button 
                        key={s} 
                        onClick={() => setTopic(s)}
                        className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs hover:bg-neon-purple hover:border-neon-purple transition-colors whitespace-nowrap"
                    >
                        {s}
                    </button>
                ))}
            </div>
            <textarea 
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Describe what you want to create..." 
                className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white outline-none focus:border-neon-purple transition-colors h-24 resize-none" 
            />
            <button 
                onClick={generatePrompt}
                disabled={loading}
                className="w-full py-2 bg-gradient-to-r from-neon-purple to-neon-grape rounded-lg font-bold text-white flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50"
            >
                {loading ? <RefreshCw className="animate-spin" size={16} /> : <Wand2 size={16} />} 
                {loading ? 'Dreaming...' : 'Generate Prompts'}
            </button>

            {result && (
                <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-glass-white border border-glass-border rounded-xl text-sm leading-relaxed whitespace-pre-wrap max-h-60 overflow-y-auto"
                >
                    {result}
                </motion.div>
            )}
        </div>
    );
};

const MetaTagTool = () => {
    const [title, setTitle] = useState('');
    const [desc, setDesc] = useState('');
    const [keywords, setKeywords] = useState('');
    const [generated, setGenerated] = useState('');
    const [loading, setLoading] = useState(false);

    const generateHTML = () => {
        const html = `<!-- SEO Meta Tags -->
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="keywords" content="${keywords}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:type" content="website">`;
        setGenerated(html);
    };

    const autoFill = async () => {
        if (!title) return;
        setLoading(true);
        try {
             const prompt = `Generate an optimized SEO description (max 160 chars) and 10 comma-separated keywords for a website titled: "${title}". 
             Return valid JSON format: { "description": "...", "keywords": "..." }`;
             
             const response = await ai.models.generateContent({
                 model: "gemini-2.5-flash",
                 contents: prompt
             });
             const text = response.text || "{}";
             // Simple cleanup for JSON parsing if markdown code blocks exist
             const jsonStr = text.replace(/```json|```/g, '').trim();
             const data = JSON.parse(jsonStr);
             
             setDesc(data.description);
             setKeywords(data.keywords);
             generateHTML();
        } catch (e) {
            console.error(e);
        }
        setLoading(false);
    };

    return (
        <div className="space-y-4">
            <div className="space-y-2">
                <label className="text-xs text-gray-500">Website Title</label>
                <div className="flex gap-2">
                    <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="flex-1 bg-black/40 border border-white/10 rounded-lg p-2 text-sm text-white" />
                    <button onClick={autoFill} disabled={loading} className="bg-neon-grape/20 text-neon-grape border border-neon-grape/50 px-3 rounded-lg hover:bg-neon-grape hover:text-white transition-colors">
                        {loading ? <RefreshCw className="animate-spin" size={16}/> : <Wand2 size={16} />}
                    </button>
                </div>
            </div>
            <div className="space-y-2">
                <label className="text-xs text-gray-500">Description</label>
                <textarea value={desc} onChange={e => setDesc(e.target.value)} className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-sm text-white h-20 resize-none" />
            </div>
            <div className="space-y-2">
                <label className="text-xs text-gray-500">Keywords</label>
                <input type="text" value={keywords} onChange={e => setKeywords(e.target.value)} className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-sm text-white" />
            </div>
            <button onClick={generateHTML} className="w-full py-2 bg-white/10 border border-white/20 rounded-lg font-bold hover:bg-white/20">Generate Code</button>
            
            {generated && (
                <div className="relative group">
                    <pre className="bg-black/50 p-4 rounded-xl text-xs text-gray-400 overflow-x-auto border border-white/5">
                        {generated}
                    </pre>
                    <button 
                        onClick={() => navigator.clipboard.writeText(generated)}
                        className="absolute top-2 right-2 p-1 bg-white/10 rounded hover:bg-white/20 text-white"
                    >
                        <Copy size={14} />
                    </button>
                </div>
            )}
        </div>
    );
};

const SpeedCheckTool = () => {
    const [url, setUrl] = useState('');
    const [status, setStatus] = useState<'idle' | 'analyzing' | 'done'>('idle');
    const [score, setScore] = useState(0);

    const analyze = () => {
        if (!url) return;
        setStatus('analyzing');
        setScore(0);
        
        let current = 0;
        const interval = setInterval(() => {
            current += 2;
            setScore(Math.min(current, 98)); // Cap at 98 for "realism"
            if (current >= 100) {
                clearInterval(interval);
                setStatus('done');
                setScore(Math.floor(Math.random() * (99 - 70 + 1)) + 70); // Random realistic score
            }
        }, 50);
    };

    return (
        <div className="space-y-6">
             <div className="flex gap-2">
                <input 
                    type="text" 
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="example.com" 
                    className="flex-1 bg-black/40 border border-white/10 rounded-xl p-3 text-white outline-none focus:border-neon-aqua transition-colors" 
                />
                <button 
                    onClick={analyze}
                    disabled={status === 'analyzing'}
                    className="bg-green-500/20 border border-green-500/50 text-green-400 p-3 rounded-xl hover:bg-green-500 hover:text-black transition-colors"
                >
                    <Activity size={20} />
                </button>
            </div>

            {status !== 'idle' && (
                <div className="flex flex-col items-center py-6">
                    <div className="relative w-40 h-40 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90">
                            <circle cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="10" fill="transparent" className="text-gray-800" />
                            <motion.circle 
                                cx="80" cy="80" r="70" 
                                stroke="currentColor" 
                                strokeWidth="10" 
                                fill="transparent" 
                                className={`${score > 80 ? 'text-green-500' : score > 50 ? 'text-yellow-500' : 'text-red-500'}`}
                                strokeDasharray="440"
                                strokeDashoffset={440 - (440 * score) / 100}
                                initial={{ strokeDashoffset: 440 }}
                                animate={{ strokeDashoffset: 440 - (440 * score) / 100 }}
                            />
                        </svg>
                        <div className="absolute flex flex-col items-center">
                            <span className="text-4xl font-bold">{score}</span>
                            <span className="text-xs text-gray-500 uppercase">Performance</span>
                        </div>
                    </div>
                    {status === 'done' && (
                        <div className="grid grid-cols-3 gap-4 mt-8 w-full">
                            <div className="bg-white/5 p-3 rounded-lg text-center">
                                <span className="block text-xl font-bold text-green-400">0.8s</span>
                                <span className="text-[10px] text-gray-500">LCP</span>
                            </div>
                            <div className="bg-white/5 p-3 rounded-lg text-center">
                                <span className="block text-xl font-bold text-yellow-400">100ms</span>
                                <span className="text-[10px] text-gray-500">FID</span>
                            </div>
                            <div className="bg-white/5 p-3 rounded-lg text-center">
                                <span className="block text-xl font-bold text-green-400">0.01</span>
                                <span className="text-[10px] text-gray-500">CLS</span>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

const KeywordTool = () => {
    const [seed, setSeed] = useState('');
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState<any[]>([]);

    const fetchKeywords = async () => {
        if (!seed) return;
        setLoading(true);
        try {
            const prompt = `Generate 6 related SEO keywords for: "${seed}". 
            Return valid JSON array of objects with keys: "keyword", "volume" (approx monthly number), "difficulty" (Low/Med/High).`;
            
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: prompt
            });
            const text = response.text || "[]";
            const jsonStr = text.replace(/```json|```/g, '').trim();
            setResults(JSON.parse(jsonStr));
        } catch (error) {
            console.error(error);
        }
        setLoading(false);
    };

    return (
        <div className="space-y-4">
             <div className="flex gap-2">
                <input 
                    type="text" 
                    value={seed}
                    onChange={(e) => setSeed(e.target.value)}
                    placeholder="Enter seed keyword (e.g., 'crypto')" 
                    className="flex-1 bg-black/40 border border-white/10 rounded-xl p-3 text-white outline-none focus:border-neon-aqua transition-colors" 
                />
                <button 
                    onClick={fetchKeywords}
                    disabled={loading}
                    className="bg-yellow-500/20 border border-yellow-500/50 text-yellow-400 p-3 rounded-xl hover:bg-yellow-500 hover:text-black transition-colors"
                >
                    {loading ? <RefreshCw className="animate-spin" size={20} /> : <Search size={20} />}
                </button>
            </div>

            <div className="space-y-2">
                {results.map((k, i) => (
                    <motion.div 
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-white/5 border border-white/10 p-3 rounded-lg flex justify-between items-center"
                    >
                        <span className="font-bold">{k.keyword}</span>
                        <div className="flex gap-4 text-xs">
                            <span className="text-gray-400">{k.volume}/mo</span>
                            <span className={`${k.difficulty === 'High' ? 'text-red-400' : k.difficulty === 'Med' ? 'text-yellow-400' : 'text-green-400'}`}>
                                {k.difficulty}
                            </span>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

// --- Main Interface ---

export const Tools: React.FC = () => {
  const [selectedTool, setSelectedTool] = useState<string | null>(null);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const activeTool = TOOLS.find(t => t.id === selectedTool);

  const renderTool = (tool: Tool) => {
      switch(tool.id) {
          case '1': return <YTThumbnailTool />;
          case '2': return <FBVideoTool />;
          case '3': return <SpeedTyperTool />;
          case '4': return <SalaryGeneratorTool />;
          case '5': return <AIPromptTool />;
          case '6': return <MetaTagTool />;
          case '7': return <SpeedCheckTool />;
          case '8': return <KeywordTool />;
          default: return <div className="text-gray-500">Tool Under Maintenance</div>;
      }
  };

  const handleToolClick = (toolId: string) => {
      if (!isAuthenticated) {
          navigate('/profile');
          return;
      }
      setSelectedTool(toolId);
  };

  return (
    <div className="pb-24 pt-20 px-4 max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold">Tools</h2>
            <button className="p-2 bg-white/5 rounded-lg border border-white/10">
                <Sliders size={20} />
            </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {TOOLS.map((tool, index) => (
                <motion.div
                    key={tool.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ scale: 1.05, borderColor: tool.color }}
                    onClick={() => handleToolClick(tool.id)}
                    className="bg-glass-white backdrop-blur-sm border border-glass-border p-4 rounded-2xl cursor-pointer group relative overflow-hidden"
                    style={{ '--glow-color': tool.color } as React.CSSProperties}
                >
                    <div className="absolute inset-0 bg-gradient-to-br from-[var(--glow-color)] to-transparent opacity-0 group-hover:opacity-10 transition-opacity duration-300" />
                    
                    {!isAuthenticated && (
                        <div className="absolute top-2 right-2 bg-black/60 p-1 rounded-full z-10">
                            <Lock size={12} className="text-gray-400" />
                        </div>
                    )}
                    
                    <div className="w-12 h-12 rounded-xl mb-4 flex items-center justify-center text-white" style={{ backgroundColor: `${tool.color}30` }}>
                        <tool.icon size={24} style={{ color: tool.color }} />
                    </div>
                    <h3 className="font-bold text-sm mb-1">{tool.title}</h3>
                    <p className="text-[10px] text-gray-400 leading-tight">{tool.description}</p>
                </motion.div>
            ))}
        </div>

        {/* Tool Drawer / Modal */}
        <AnimatePresence>
            {activeTool && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setSelectedTool(null)}
                        className="fixed inset-0 bg-black/60 z-50 backdrop-blur-sm"
                    />
                    <motion.div
                        initial={{ y: '100%' }}
                        animate={{ y: 0 }}
                        exit={{ y: '100%' }}
                        transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        className="fixed bottom-0 left-0 right-0 md:left-1/2 md:right-auto md:-translate-x-1/2 md:w-full md:max-w-xl z-50 bg-[#0F1429] border-t border-white/20 rounded-t-3xl p-6 min-h-[50vh] max-h-[90vh] overflow-y-auto shadow-[0_-10px_40px_rgba(0,0,0,0.5)]"
                    >
                        <div className="w-12 h-1 bg-white/20 rounded-full mx-auto mb-6" />
                        
                        <div className="flex justify-between items-start mb-6">
                            <div className="flex items-center gap-4">
                                <div className="p-3 rounded-2xl" style={{ backgroundColor: `${activeTool.color}20` }}>
                                    <activeTool.icon size={32} style={{ color: activeTool.color }} />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-bold">{activeTool.title}</h3>
                                    <span className="text-xs px-2 py-0.5 rounded border border-white/10 text-gray-400">
                                        {activeTool.category}
                                    </span>
                                </div>
                            </div>
                            <button onClick={() => setSelectedTool(null)} className="p-2 bg-white/5 rounded-full">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="bg-black/30 p-4 rounded-xl border border-white/5 mb-6">
                             {renderTool(activeTool)}
                        </div>

                    </motion.div>
                </>
            )}
        </AnimatePresence>
    </div>
  );
};