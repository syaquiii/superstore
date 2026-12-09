"use client";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { fetchProducts, fetchProductSimulation } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Package, Zap, RotateCcw, TrendingDown, TrendingUp, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const SORT_OPTIONS = [
  { value: "revenue", label: "Revenue" },
  { value: "profit", label: "Profit" },
  { value: "margin", label: "Margin" },
  { value: "avg_discount", label: "Diskon" },
];

/* ═══════════════════════════════════════════
   Product Row Component
   ═══════════════════════════════════════════ */
function ProductRow({ product, index }: { product: any; index: number }) {
  const [isEditing, setIsEditing] = useState(false);
  const [newDiscount, setNewDiscount] = useState(product.avg_discount);
  const [simulationResult, setSimulationResult] = useState<any>(null);

  const mutation = useMutation({
    mutationFn: () => fetchProductSimulation(product.Product_Name, newDiscount),
    onSuccess: (data) => setSimulationResult(data),
  });

  const handleReset = () => {
    setIsEditing(false);
    setNewDiscount(product.avg_discount);
    setSimulationResult(null);
  };

  return (
    <tr className={`hover:bg-slate-50/50 transition-colors ${simulationResult ? 'bg-emerald-50/20' : ''}`}>
      <td className="py-4 px-4 text-slate-400 font-bold">{index + 1}</td>
      <td className="py-4 px-4">
        <div className="flex flex-col">
          <span className="font-bold text-slate-700 max-w-[250px] truncate" title={product.Product_Name}>
            {product.Product_Name}
          </span>
          <span className="text-[10px] text-slate-400 uppercase font-black tracking-tight">{product.Sub_Category}</span>
        </div>
      </td>
      
      <td className="py-4 px-4 text-right tabular-nums font-medium">
        ${product.revenue.toLocaleString()}
      </td>

      <td className="py-4 px-4 text-right tabular-nums">
        <div className="flex flex-col items-end">
          <span className={`font-bold ${product.profit >= 0 ? "text-emerald-600" : "text-red-600"}`}>
            ${product.profit.toLocaleString()}
          </span>
          <AnimatePresence>
            {simulationResult && (
              <motion.span 
                initial={{ opacity: 0, x: 5 }} 
                animate={{ opacity: 1, x: 0 }} 
                className={`text-[10px] font-black flex items-center gap-1 ${simulationResult.delta_profit >= 0 ? "text-emerald-500" : "text-red-500"}`}
              >
                {simulationResult.delta_profit >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {simulationResult.delta_profit >= 0 ? '+' : ''}${simulationResult.delta_profit.toLocaleString()}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </td>

      <td className="py-4 px-4 text-right">
        <Badge variant="outline" className={`font-black text-[10px] ${product.margin >= 0 ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-red-50 text-red-700 border-red-100"}`}>
          {product.margin.toFixed(1)}%
        </Badge>
      </td>

      <td className="py-4 px-4 text-right">
        {!isEditing ? (
          <div className="flex items-center justify-end gap-2 group">
            <span className="font-bold text-slate-700">{product.avg_discount.toFixed(1)}%</span>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setIsEditing(true)}
              className="h-6 w-6 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity bg-slate-100"
            >
              <Zap className="w-3 h-3 text-emerald-600" />
            </Button>
          </div>
        ) : (
          <div className="flex items-center justify-end gap-2">
            <div className="relative">
              <Input
                type="number"
                value={newDiscount}
                onChange={(e) => setNewDiscount(Number(e.target.value))}
                className="h-8 w-16 text-right pr-5 text-xs font-bold rounded-lg border-emerald-200 focus-visible:ring-emerald-500"
                min="0"
                max="100"
              />
              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">%</span>
            </div>
            <div className="flex gap-1">
              <Button 
                size="icon" 
                className="h-8 w-8 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg"
                onClick={() => mutation.mutate()}
                disabled={mutation.isPending}
              >
                {mutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Zap className="w-3 h-3" />}
              </Button>
              <Button 
                size="icon" 
                variant="outline" 
                className="h-8 w-8 rounded-lg border-slate-200"
                onClick={handleReset}
              >
                <RotateCcw className="w-3 h-3" />
              </Button>
            </div>
          </div>
        )}
      </td>
    </tr>
  );
}

export function ProductsTab({ categories }: { categories: string[] }) {
  const [catFilter, setCatFilter] = useState<string>("");
  const [sortBy, setSortBy] = useState("revenue");

  const { data, isLoading } = useQuery({
    queryKey: ["products", catFilter, sortBy],
    queryFn: () => fetchProducts({ category: catFilter || undefined, sort_by: sortBy, limit: 25 }),
  });

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <Card className="glass-premium border-none shadow-xl overflow-hidden">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <Package className="w-5 h-5 text-blue-600" /> Top 25 Produk
              </CardTitle>
              <p className="text-xs text-slate-400">Gunakan icon <Zap className="w-3 h-3 inline text-emerald-600" /> untuk simulasi diskon per produk</p>
            </div>
            <div className="flex gap-2 flex-wrap">
              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
                className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-700 font-bold outline-none focus:ring-2 focus:ring-emerald-500/20"
              >
                <option value="">Semua Kategori</option>
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-700 font-bold outline-none focus:ring-2 focus:ring-emerald-500/20"
              >
                {SORT_OPTIONS.map((s) => <option key={s.value} value={s.value}>Sort: {s.label}</option>)}
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
              <p className="text-sm font-medium text-slate-400">Loading produk...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead className="bg-slate-50/50 border-y border-slate-100">
                  <tr className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                    <th className="text-left py-4 px-4 w-12">#</th>
                    <th className="text-left py-4 px-4 min-w-[200px]">Produk / Sub-Kategori</th>
                    <th className="text-right py-4 px-4">Revenue</th>
                    <th className="text-right py-4 px-4">Profit & Impact</th>
                    <th className="text-right py-4 px-4">Margin</th>
                    <th className="text-right py-4 px-4 w-40">Avg Diskon</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {(data || []).map((p: any, i: number) => (
                    <ProductRow key={p.Product_Name + i} product={p} index={i} />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
