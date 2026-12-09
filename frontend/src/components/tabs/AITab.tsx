"use client";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { fetchAIInsights, fetchAIChat } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Bot, Send, Lightbulb, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function AITab() {
  const [question, setQuestion] = useState("");
  const [chatHistory, setChatHistory] = useState<{ role: string; content: string }[]>([]);

  const insights = useQuery({ queryKey: ["ai-insights"], queryFn: fetchAIInsights });

  const chatMutation = useMutation({
    mutationFn: (q: string) => fetchAIChat(q),
    onSuccess: (data) => {
      setChatHistory((prev) => [...prev, { role: "assistant", content: data.answer }]);
    },
  });

  const handleSend = () => {
    if (!question.trim()) return;
    setChatHistory((prev) => [...prev, { role: "user", content: question }]);
    chatMutation.mutate(question);
    setQuestion("");
  };

  const handleQuickQuestion = (q: string) => {
    setChatHistory((prev) => [...prev, { role: "user", content: q }]);
    chatMutation.mutate(q);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      {/* Quick Insights */}
      <div className="grid gap-4 md:grid-cols-2">
        {(insights.data || []).map((insight: any) => (
          <motion.div key={insight.id} whileHover={{ y: -2 }}>
            <Card
              className="glass-premium border-none shadow-lg cursor-pointer hover:shadow-xl transition-all group h-full"
              onClick={() => handleQuickQuestion(insight.question)}
            >
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-emerald-50 rounded-xl shrink-0">
                    <Lightbulb className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-800 mb-1">{insight.title}</h3>
                    <p className="text-xs text-slate-500">{insight.question}</p>
                    <p className="text-[10px] text-emerald-600 font-bold mt-2 group-hover:translate-x-1 transition-transform">
                      Klik untuk analisis →
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Chat Interface */}
      <Card className="glass-premium border-none shadow-xl">
        <CardHeader className="bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-t-xl">
          <CardTitle className="text-base flex items-center gap-2">
            <Bot className="w-5 h-5" /> AI Business Analyst
          </CardTitle>
          <p className="text-xs text-emerald-100">Tanyakan apapun tentang data bisnis Superstore</p>
        </CardHeader>
        <CardContent className="p-0">
          {/* Messages */}
          <div className="max-h-[400px] overflow-y-auto p-6 space-y-4">
            {chatHistory.length === 0 && (
              <div className="text-center py-8 text-slate-400">
                <Bot className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                <p className="text-sm font-medium">Belum ada percakapan</p>
                <p className="text-xs">Klik salah satu insight di atas atau ketik pertanyaan Anda</p>
              </div>
            )}
            <AnimatePresence>
              {chatHistory.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-100 text-slate-800 border border-slate-200"
                    }`}
                  >
                    <div className="markdown-container">
                      <ReactMarkdown 
                        remarkPlugins={[remarkGfm]}
                        components={{
                          h1: ({node, ...props}) => <h1 className={`text-lg font-black mt-4 mb-2 ${msg.role === 'user' ? 'text-white' : 'text-slate-900'}`} {...props} />,
                          h2: ({node, ...props}) => <h2 className={`text-md font-black mt-4 mb-2 ${msg.role === 'user' ? 'text-white' : 'text-slate-900'}`} {...props} />,
                          h3: ({node, ...props}) => <h3 className={`text-sm font-black mt-3 mb-1 ${msg.role === 'user' ? 'text-white' : 'text-slate-900'}`} {...props} />,
                          p: ({node, ...props}) => <p className="mb-2 last:mb-0" {...props} />,
                          ul: ({node, ...props}) => <ul className="list-disc pl-4 mb-2 space-y-1" {...props} />,
                          ol: ({node, ...props}) => <ol className="list-decimal pl-4 mb-2 space-y-1" {...props} />,
                          li: ({node, ...props}) => <li className="mb-1" {...props} />,
                          strong: ({node, ...props}) => <strong className={`font-black ${msg.role === 'user' ? 'text-white underline' : 'text-emerald-700'}`} {...props} />,
                          code: ({node, ...props}) => <code className={`${msg.role === 'user' ? 'bg-emerald-500' : 'bg-slate-200'} px-1 rounded text-xs font-mono`} {...props} />,
                        }}
                      >
                        {msg.content}
                      </ReactMarkdown>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {chatMutation.isPending && (
              <div className="flex justify-start">
                <div className="bg-slate-100 rounded-2xl px-4 py-3 flex items-center gap-2 text-slate-500">
                  <Loader2 className="w-4 h-4 animate-spin" /> Menganalisis data...
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="border-t border-slate-100 p-4 flex gap-3">
            <Textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Tanyakan tentang diskon, profit, kategori, region, segment..."
              className="resize-none text-sm min-h-[44px] max-h-[100px] rounded-xl border-slate-200"
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
            />
            <Button
              onClick={handleSend}
              disabled={!question.trim() || chatMutation.isPending}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 rounded-xl shrink-0"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
