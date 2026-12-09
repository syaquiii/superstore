"use client";
import { useState, useCallback } from "react";
import { fetchSimulation, fetchProducts, fetchProductSimulation } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Zap, TrendingUp, TrendingDown, AlertTriangle, CheckCircle, Search, Loader2, RotateCcw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function SimulationTab({ categories }: { categories: string[] }) {
  const [sliders, setSliders] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    categories.forEach((c) => (init[c] = 10));
    return init;
  });
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Product Simulation State
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [prodDiscount, setProdDiscount] = useState(0);
  const [prodResult, setProdResult] = useState<any>(null);
  const [isSimulatingProd, setIsSimulatingProd] = useState(false);

  const runSimulation = useCallback(async () => {
    setLoading(true);
    try {
      const adjustments: Record<string, number> = {};
      Object.entries(sliders).forEach(([k, v]) => {
        adjustments[k] = v / 100;
      });
      const data = await fetchSimulation(adjustments);
      setResult(data);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }, [sliders]);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    try {
      const data = await fetchProducts({ sort_by: "revenue", limit: 10 });
      // Filter manually for demo purposes or use a proper search API if it existed
      // For now, let's just use the top products as results
      setSearchResults(data.filter((p: any) => p.Product_Name.toLowerCase().includes(searchQuery.toLowerCase())));
    } catch (e) {
      console.error(e);
    }
    setIsSearching(false);
  };

  const selectProduct = (p: any) => {
    setSelectedProduct(p);
    setProdDiscount(p.avg_discount);
    setProdResult(null);
    setSearchResults([]);
    setSearchQuery("");
  };

  const runProdSimulation = async () => {
    if (!selectedProduct) return;
    setIsSimulatingProd(true);
    try {
      const data = await fetchProductSimulation(selectedProduct.Product_Name, prodDiscount);
      setProdResult(data);
    } catch (e) {
      console.error(e);
    }
    setIsSimulatingProd(false);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      {/* Glossary Guide */}
      <Card className="border-none bg-blue-50/50 border-l-4 border-l-blue-500">
        <CardContent className="p-4 flex gap-4 items-start">
          <div className="p-2 bg-blue-500 rounded-lg text-white shrink-0">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-black text-blue-900">Panduan Simulasi</h4>
            <div className="grid md:grid-cols-2 gap-4 text-xs text-blue-800/80 leading-relaxed">
              <p>
                <strong className="text-blue-900">Baseline:</strong> Kondisi riil saat ini berdasarkan data historis. Menunjukkan profit yang sudah didapatkan.
              </p>
              <p>
                <strong className="text-blue-900">Projected (Proyeksi):</strong> Perkiraan hasil di masa depan jika Anda mengubah diskon, dihitung menggunakan model elastisitas harga.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sliders */}
      <Card className="glass-premium border-none shadow-xl">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Zap className="w-5 h-5 text-yellow-500" /> Atur Diskon per Kategori
          </CardTitle>
          <p className="text-xs text-slate-400">Geser slider untuk melihat proyeksi dampak diskon terhadap revenue & profit</p>
        </CardHeader>
        <CardContent className="space-y-6">
          {categories.map((cat) => (
            <div key={cat} className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-slate-700">{cat}</span>
                <span className="text-sm font-black text-emerald-600 bg-emerald-50 px-3 py-1 rounded-lg">
                  {sliders[cat]}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={50}
                step={1}
                value={sliders[cat]}
                onChange={(e) => setSliders((prev) => ({ ...prev, [cat]: Number(e.target.value) }))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>0%</span><span>25%</span><span>50%</span>
              </div>
            </div>
          ))}
          <Button onClick={runSimulation} disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-12 text-base">
            {loading ? "Menghitung..." : "🚀 Jalankan Simulasi"}
          </Button>
        </CardContent>
      </Card>

      {/* Results */}
      {result && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {/* Total summary */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card className={`border-none shadow-xl ${result.net_profit_change >= 0 ? "bg-emerald-50 border-emerald-200" : "bg-red-50 border-red-200"}`}>
              <CardContent className="p-6 flex items-center gap-4">
                {result.net_profit_change >= 0 ? (
                  <CheckCircle className="w-10 h-10 text-emerald-500" />
                ) : (
                  <AlertTriangle className="w-10 h-10 text-red-500" />
                )}
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Net Profit Change</p>
                  <p className={`text-2xl font-black ${result.net_profit_change >= 0 ? "text-emerald-700" : "text-red-700"}`}>
                    {result.net_profit_change >= 0 ? "+" : ""}${result.net_profit_change.toLocaleString()}
                  </p>
                </div>
              </CardContent>
            </Card>
            <Card className="glass-premium border-none shadow-xl">
              <CardContent className="p-6 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Projected Revenue</p>
                  <p className="text-lg font-black text-slate-900">${result.total_projected_revenue.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Projected Profit</p>
                  <p className="text-lg font-black text-slate-900">${result.total_projected_profit.toLocaleString()}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Per category results */}
          <div className="grid gap-4 md:grid-cols-3">
            {result.projections?.map((p: any) => (
              <Card key={p.category} className={`border-none shadow-lg ${p.warning ? "border-l-4 border-l-red-500" : "border-l-4 border-l-emerald-500"}`}>
                <CardContent className="p-5 space-y-3">
                  <div className="flex justify-between items-center">
                    <h3 className="font-bold text-slate-800">{p.category}</h3>
                    <Badge className={p.warning ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"}>
                      {p.new_discount}% diskon
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <p className="text-slate-400">Baseline Profit</p>
                      <p className="font-bold">${p.baseline_profit.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Projected Profit</p>
                      <p className={`font-bold ${p.delta_profit >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                        ${p.projected_profit.toLocaleString()}
                      </p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-slate-400">Delta Profit</p>
                      <p className={`font-bold text-lg ${p.delta_profit >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                        {p.delta_profit >= 0 ? <TrendingUp className="inline w-4 h-4 mr-1" /> : <TrendingDown className="inline w-4 h-4 mr-1" />}
                        {p.delta_profit >= 0 ? "+" : ""}${p.delta_profit.toLocaleString()}
                      </p>
                    </div>
                  </div>
                  {p.warning && (
                    <p className="text-[10px] text-red-600 font-bold bg-red-50 p-2 rounded-lg">
                      ⚠️ Diskon ini menekan profit!
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </motion.div>
      )}

      {/* Product Simulation Section */}
      <Card className="glass-premium border-none shadow-xl">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Search className="w-5 h-5 text-blue-600" /> Cari & Simulasi Produk Spesifik
          </CardTitle>
          <p className="text-xs text-slate-400">Pilih produk tertentu untuk melihat dampak perubahan diskon secara granular</p>
        </CardHeader>
        <CardContent className="space-y-6">
          {!selectedProduct ? (
            <div className="space-y-4">
              <div className="flex gap-2">
                <Input 
                  placeholder="Ketik nama produk (contoh: Canon, Cisco, Office...)" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  className="rounded-xl border-slate-200"
                />
                <Button onClick={handleSearch} disabled={isSearching} className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl">
                  {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                </Button>
              </div>
              
              <AnimatePresence>
                {searchResults.length > 0 && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="border border-slate-100 rounded-xl overflow-hidden bg-slate-50/50">
                    {searchResults.map((p) => (
                      <div 
                        key={p.Product_Name} 
                        onClick={() => selectProduct(p)}
                        className="p-3 border-b border-slate-100 last:border-none hover:bg-white cursor-pointer flex justify-between items-center transition-colors"
                      >
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-slate-700 truncate max-w-[300px]">{p.Product_Name}</span>
                          <span className="text-[10px] text-slate-400 uppercase font-black">{p.Sub_Category}</span>
                        </div>
                        <Badge variant="outline" className="text-[10px]">${p.revenue.toLocaleString()}</Badge>
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-slate-800">{selectedProduct.Product_Name}</h3>
                  <Badge variant="outline" className="mt-1 text-[10px]">{selectedProduct.Sub_Category}</Badge>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setSelectedProduct(null)} className="text-slate-400 hover:text-slate-600">
                  <RotateCcw className="w-4 h-4 mr-2" /> Ganti Produk
                </Button>
              </div>

              <div className="space-y-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-slate-600">Simulasi Diskon Baru:</span>
                  <span className="text-sm font-black text-blue-600 bg-blue-50 px-3 py-1 rounded-lg">{prodDiscount}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={50}
                  step={1}
                  value={prodDiscount}
                  onChange={(e) => setProdDiscount(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <Button 
                  onClick={runProdSimulation} 
                  disabled={isSimulatingProd} 
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-10 text-sm"
                >
                  {isSimulatingProd ? "Menghitung..." : "⚡ Cek Dampak Produk"}
                </Button>
              </div>

              <AnimatePresence>
                {prodResult && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 gap-4">
                    <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                      <p className="text-[10px] font-black text-slate-400 uppercase">Projected Profit</p>
                      <p className={`text-lg font-black ${prodResult.projected_profit >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                        ${prodResult.projected_profit.toLocaleString()}
                      </p>
                    </div>
                    <div className={`p-4 rounded-xl border shadow-sm ${prodResult.delta_profit >= 0 ? "bg-emerald-50 border-emerald-100" : "bg-red-50 border-red-100"}`}>
                      <p className="text-[10px] font-black text-slate-400 uppercase">Delta Profit</p>
                      <p className={`text-lg font-black flex items-center gap-2 ${prodResult.delta_profit >= 0 ? "text-emerald-700" : "text-red-700"}`}>
                        {prodResult.delta_profit >= 0 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                        {prodResult.delta_profit >= 0 ? "+" : ""}${prodResult.delta_profit.toLocaleString()}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
