"use client";

import { useState, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { fetchSummary, fetchCategories, uploadCSV } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  BarChart3, Tag, Zap, Calendar, Package, Bot,
  Loader2, ShieldAlert, DollarSign, TrendingUp,
  Percent, Target, Upload,
} from "lucide-react";

import { OverviewTab } from "@/components/tabs/OverviewTab";
import { CategoryTab } from "@/components/tabs/CategoryTab";
import { SimulationTab } from "@/components/tabs/SimulationTab";
import { TrendsTab } from "@/components/tabs/TrendsTab";
import { ProductsTab } from "@/components/tabs/ProductsTab";
import { AITab } from "@/components/tabs/AITab";

/* ═══════════════════════════════════════════
   KPI Card
   ═══════════════════════════════════════════ */
function KPICard({ title, value, icon, sub }: { title: string; value: string; icon: React.ReactNode; sub: string }) {
  return (
    <Card className="glass-premium glass-premium-hover border-none overflow-hidden group">
      <CardContent className="p-6">
        <div className="flex justify-between items-start">
          <div className="space-y-2">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{title}</p>
            <h3 className="text-2xl font-black text-slate-900">{value}</h3>
            <p className="text-xs text-slate-500 font-medium">{sub}</p>
          </div>
          <div className="p-3 bg-slate-100 rounded-2xl group-hover:bg-slate-200 transition-colors">
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/* ═══════════════════════════════════════════
   Main Dashboard
   ═══════════════════════════════════════════ */
export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState("overview");
  const fileRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();

  const summary = useQuery({ queryKey: ["summary"], queryFn: fetchSummary });
  const cats = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });
  const categories: string[] = cats.data || [];

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await uploadCSV(file);
      queryClient.invalidateQueries();
      alert("CSV berhasil diupload! Data diperbarui.");
    } catch {
      alert("Gagal upload CSV.");
    }
  };

  if (summary.isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] space-y-4">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}>
          <Loader2 className="w-12 h-12 text-emerald-600" />
        </motion.div>
        <p className="text-lg font-medium text-slate-400 animate-pulse">Loading Superstore Data...</p>
      </div>
    );
  }

  if (summary.isError) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] text-center px-4">
        <ShieldAlert className="w-16 h-16 text-red-400 mb-6" />
        <h2 className="text-2xl font-bold text-slate-900">Backend Offline</h2>
        <p className="text-slate-500 mt-2 max-w-md">Pastikan server FastAPI berjalan di port 8000.</p>
        <Button className="mt-6 bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => window.location.reload()}>
          Coba Lagi
        </Button>
      </div>
    );
  }

  const s = summary.data;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen p-6 md:p-8 space-y-8 bg-slate-50/50 text-slate-900">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-200">
        <div className="space-y-1">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600">Live Analytics</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight text-slate-900">Superstore Analytics</h1>
          <p className="text-slate-500 font-medium text-sm">
            Analisis diskon & profit dari <span className="text-slate-900 font-bold">{s.total_orders.toLocaleString()}</span> orders
          </p>
        </div>
        <div className="flex items-center gap-3">
          <input type="file" accept=".csv" ref={fileRef} onChange={handleUpload} className="hidden" />
          <Button variant="outline" onClick={() => fileRef.current?.click()} className="gap-2 border-slate-200 hover:bg-white">
            <Upload className="w-4 h-4" /> Upload CSV
          </Button>
          <Button onClick={() => summary.refetch()} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-sm">
            <Zap className="w-4 h-4" /> Refresh
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:gap-6 grid-cols-2 lg:grid-cols-4">
        <KPICard title="TOTAL REVENUE" value={`$${(s.total_revenue / 1000).toFixed(0)}K`} icon={<DollarSign className="w-6 h-6 text-blue-600" />} sub="Total omzet penjualan kotor" />
        <KPICard title="TOTAL PROFIT" value={`$${(s.total_profit / 1000).toFixed(0)}K`} icon={<TrendingUp className="w-6 h-6 text-emerald-500" />} sub="Keuntungan bersih setelah diskon" />
        <KPICard title="AVG DISKON" value={`${s.avg_discount.toFixed(1)}%`} icon={<Percent className="w-6 h-6 text-amber-500" />} sub="Rata-rata diskon yang diberikan" />
        <KPICard title="MARGIN" value={`${s.overall_margin.toFixed(1)}%`} icon={<Target className="w-6 h-6 text-purple-500" />} sub="Persentase laba dari pendapatan" />
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <div className="flex justify-center overflow-x-auto">
          <TabsList className="bg-slate-200/50 border border-slate-200 p-1 rounded-2xl h-auto backdrop-blur-xl flex-wrap">
            {[
              { value: "overview", icon: BarChart3, label: "Overview" },
              { value: "category", icon: Tag, label: "Per Kategori" },
              { value: "simulation", icon: Zap, label: "Simulasi" },
              { value: "trends", icon: Calendar, label: "Tren Waktu" },
              { value: "products", icon: Package, label: "Produk" },
              { value: "ai", icon: Bot, label: "Rekomendasi AI" },
            ].map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="rounded-xl px-4 py-2 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm gap-2 text-xs font-bold"
              >
                <tab.icon className="w-4 h-4" /> {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <TabsContent value="overview" className="focus-visible:outline-none">
          <OverviewTab summary={s} />
        </TabsContent>
        <TabsContent value="category" className="focus-visible:outline-none">
          {categories.length > 0 && <CategoryTab categories={categories} />}
        </TabsContent>
        <TabsContent value="simulation" className="focus-visible:outline-none">
          {categories.length > 0 && <SimulationTab categories={categories} />}
        </TabsContent>
        <TabsContent value="trends" className="focus-visible:outline-none">
          <TrendsTab />
        </TabsContent>
        <TabsContent value="products" className="focus-visible:outline-none">
          <ProductsTab categories={categories} />
        </TabsContent>
        <TabsContent value="ai" className="focus-visible:outline-none">
          <AITab />
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}
