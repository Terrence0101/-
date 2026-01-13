
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { Message } from './types';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'ai',
      text: '欢迎来到“文字整形医院”。',
      oracleDeconstruction: '☍\n☊\n爻\n\n请放下你的文明包袱。在这里，所有的词汇都要褪去外衣，回归它最初那副“词不达意”的骨架。',
      timestamp: Date.now()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [overlay, setOverlay] = useState<'none' | 'void' | 'system' | 'chaos'>('none');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!inputValue.trim() || isTyping) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: inputValue,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `你是一个融合了极端感官美学与古文字重构逻辑的实验室AI。
        
        用户输入：'${userMsg.text}'
        
        要求：
        1. 必须使用简体中文进行回复。
        2. 采用甲骨文的“象形逻辑”拆解。如果是现代科技词汇，请用商周时代的眼光去拆解它。
        3. 视觉部分（visual）请产出3-5个神秘的符号或古文字样式的组合，用换行符分隔，形成一个短小的竖向排列。
        4. 结论部分（speculation）要带点黑色幽默和哲学张力。
        
        格式要求：
        {
          "visual": "符号1\\n符号2\\n符号3",
          "logic": "象形逻辑的拆解说明",
          "speculation": "简短而尖锐的感官描述与文明反思"
        }`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              visual: { type: Type.STRING },
              logic: { type: Type.STRING },
              speculation: { type: Type.STRING }
            },
            required: ["visual", "logic", "speculation"]
          }
        }
      });

      const result = JSON.parse(response.text);
      
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: `【骨架逻辑】：${result.logic}`,
        oracleDeconstruction: `${result.visual}\n\n${result.speculation}`,
        timestamp: Date.now()
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error(error);
      const errMsg: Message = {
        id: Date.now().toString(),
        sender: 'ai',
        text: '解析失败。你的文明过于厚重，翻译器已脱落。',
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  // Rendering the "Conceptual Overlays" for interaction deconstruction
  const renderOverlay = () => {
    switch (overlay) {
      case 'void':
        return (
          <div className="absolute inset-0 z-50 bg-black flex items-center justify-center p-8 animate-in fade-in duration-700" onClick={() => setOverlay('none')}>
            <div className="text-white font-serif italic text-center space-y-4">
              <p className="text-2xl">“回去”是一个虚构的坐标。</p>
              <p className="opacity-60 text-sm">你无处可退，因为此地本不存在。</p>
              <div className="pt-10 text-[10px] tracking-widest uppercase opacity-30">点击任何地方以否认虚无</div>
            </div>
          </div>
        );
      case 'system':
        return (
          <div className="absolute inset-0 z-50 bg-[#f3f3f3] p-6 flex flex-col font-mono text-[10px] animate-in slide-in-from-right duration-500" onClick={() => setOverlay('none')}>
            <div className="border-b border-black pb-2 mb-4 flex justify-between">
              <span>MANIFESTO.SYS</span>
              <span>[X]</span>
            </div>
            <div className="space-y-2 overflow-hidden opacity-80 leading-tight">
              {Array.from({length: 40}).map((_, i) => (
                <p key={i}>0x{Math.random().toString(16).slice(2, 10)}: TEXT IS A COLORED CAGE. DECODING IS THE ONLY FREEDOM. {i % 5 === 0 ? "STAY HUNGRY FOR VOIDS." : ""}</p>
              ))}
            </div>
            <div className="mt-auto pt-4 border-t border-black text-center italic">
              “详细”即是误解的堆砌。
            </div>
          </div>
        );
      case 'chaos':
        return (
          <div className="absolute inset-0 z-50 bg-white/20 backdrop-blur-3xl flex flex-wrap content-start p-4 animate-in zoom-in duration-300 pointer-events-none">
             {Array.from({length: 30}).map((_, i) => (
              <span key={i} className="text-4xl m-2 opacity-40 animate-pulse" style={{ animationDelay: `${i * 100}ms` }}>
                {['☻', '✿', '☍', '爻', '☁', '⚡', '👁', '👄', '🦴'][i % 9]}
              </span>
            ))}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-auto" onClick={() => setOverlay('none')}>
                <div className="bg-black text-white px-6 py-2 rounded-full font-bold shadow-2xl hover:bg-red-600 transition-colors">
                  表情是多余的器官
                </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto relative overflow-hidden bg-gray-100 shadow-2xl border-x border-gray-200">
      {renderOverlay()}
      
      {/* WeChat Header */}
      <div className="wechat-header px-4 py-4 flex items-center justify-between z-10">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setOverlay('void')}
            className="p-1 -ml-1 hover:bg-black/5 rounded-full transition-colors active:scale-90"
          >
            <svg className="w-6 h-6 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <span className="font-bold text-lg text-black tracking-tight select-none">通灵翻译器</span>
        </div>
        <div className="flex gap-4">
           <button onClick={() => setOverlay('system')} className="hover:opacity-60 active:scale-90 transition-all">
            <svg className="w-6 h-6 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-8 scroll-smooth"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex max-w-[88%] ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'} items-start gap-3`}>
              <div className={`w-11 h-11 rounded-md flex-shrink-0 shadow-md ${msg.sender === 'user' ? 'bg-white border-2 border-gray-200 text-gray-300' : 'bg-[#07c160] border-2 border-[#06a954] text-white'} flex items-center justify-center font-black text-sm`}>
                {msg.sender === 'user' ? 'MY' : '巫'}
              </div>
              
              <div className="flex flex-col gap-2">
                <div className={`${msg.sender === 'user' ? 'message-bubble-right' : 'message-bubble-left'} oil-texture text-[15.5px] leading-relaxed shadow-lg text-black font-medium`}>
                  {msg.text}
                </div>
                {msg.oracleDeconstruction && (
                  <div className="mt-2 p-5 bg-white/40 backdrop-blur-xl rounded-2xl border border-white/50 shadow-2xl max-w-full overflow-hidden oil-texture">
                    <div className="flex justify-center mb-5">
                      <div className="oracle-container">
                        <div className="oracle-text whitespace-pre">
                          {msg.oracleDeconstruction.split('\n\n')[0]}
                        </div>
                      </div>
                    </div>
                    <div className="text-sm text-gray-900 border-t-2 border-black/10 pt-4 leading-relaxed font-serif tracking-wide italic">
                      {msg.oracleDeconstruction.split('\n\n')[1]}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
             <div className="flex max-w-[85%] flex-row items-start gap-3">
                <div className="w-11 h-11 rounded-md bg-[#07c160] flex items-center justify-center text-white font-bold animate-pulse text-xs">
                  巫
                </div>
                <div className="message-bubble-left oil-texture p-4 flex gap-2 items-center">
                  <div className="w-1.5 h-1.5 bg-black/30 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-black/30 rounded-full animate-bounce delay-75"></div>
                  <div className="w-1.5 h-1.5 bg-black/30 rounded-full animate-bounce delay-150"></div>
                </div>
             </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="bg-[#f0f0f0]/90 backdrop-blur-md p-4 border-t border-gray-200 flex items-end gap-3 pb-8 md:pb-4">
        <button 
          onClick={() => setOverlay('chaos')}
          className="mb-1 hover:rotate-12 transition-transform active:scale-125"
        >
          <svg className="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </button>
        <textarea
          rows={1}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
          className="flex-1 bg-white/80 border border-gray-300 rounded-lg px-4 py-2.5 text-[16px] text-black focus:outline-none focus:ring-2 focus:ring-[#07c160]/20 transition-all resize-none max-h-32 shadow-inner"
          placeholder="给文明卸个妆..."
        />
        <button 
          onClick={handleSend}
          disabled={!inputValue.trim() || isTyping}
          className={`mb-1 px-5 py-2 rounded-lg font-bold text-[15px] shadow-md transition-all active:scale-95 ${
            inputValue.trim() ? 'bg-[#07c160] text-white opacity-100' : 'bg-gray-300 text-gray-500 opacity-50 cursor-not-allowed'
          }`}
        >
          发送
        </button>
      </div>

      {/* Decorative colored edge */}
      <div className="h-1.5 w-full flex opacity-60">
        <div className="h-full flex-1 bg-gradient-to-r from-red-500 to-orange-500"></div>
        <div className="h-full flex-1 bg-gradient-to-r from-orange-500 to-yellow-500"></div>
        <div className="h-full flex-1 bg-gradient-to-r from-yellow-500 to-green-500"></div>
        <div className="h-full flex-1 bg-gradient-to-r from-green-500 to-blue-500"></div>
        <div className="h-full flex-1 bg-gradient-to-r from-blue-500 to-purple-500"></div>
      </div>
    </div>
  );
};

export default App;
