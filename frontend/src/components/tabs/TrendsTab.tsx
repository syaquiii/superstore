"use client";
import { useQuery } from "@tanstack/react-query";
import { fetchTrends } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Legend, LineChart, Line,
} from "recharts";
import { motion } from "framer-motion";
import { TrendingUp } from "lucide-react";

export function TrendsTab() {
  const { data, isLoading } = useQuery({ queryKey: ["trends"], queryFn: fetchTrends });

  if (isLoading) return <div className="text-center py-12 text-slate-400">Loading trends...</div>;
  if (!data) return null;

  const monthly = data.monthly || [];
  const catMonthly = data.category_monthly || [];

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      {/* Revenue & Profit trend */}
      <Card className="glass-premium border-none shadow-xl">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-600" /> Revenue & Profit Bulanan
          </CardTitle>
          <div className="text-xs text-slate-400 space-y-1">
            <p>Tren pendapatan dan keuntungan dari waktu ke waktu.</p>
            <p className="text-blue-600 font-medium italic">Tip: Jarak (gap) yang lebar antara Revenue dan Profit menandakan biaya atau diskon yang tinggi.</p>
          </div>
        </CardHeader>
        <CardContent className="h-[350px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthly}>
              <defs>
                <linearGradient id="gRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gProf" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="Year_Month" fontSize={9} stroke="#64748b" tickLine={false} axisLine={false} interval={3} />
              <YAxis fontSize={10} stroke="#64748b" tickLine={false} axisLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ backgroundColor: "rgba(255,255,255,0.95)", borderRadius: "12px", border: "1px solid #e2e8f0", fontSize: "12px" }} formatter={(v: any) => `$${Number(v).toLocaleString()}`} />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#3b82f6" fill="url(#gRev)" strokeWidth={2.5} />
              <Area type="monotone" dataKey="profit" name="Profit" stroke="#10b981" fill="url(#gProf)" strokeWidth={2.5} />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Avg Discount trend */}
        <Card className="glass-premium border-none shadow-xl">
          <CardHeader>
            <CardTitle className="text-base">Tren Avg Diskon</CardTitle>
            <div className="text-xs text-slate-400">
              <p>Rata-rata diskon bulanan.</p>
              <p className="text-amber-600 font-medium italic">Tip: Jika diskon naik tapi profit turun, strategi promo di bulan tersebut tidak efektif.</p>
            </div>
          </CardHeader>
          <CardContent className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="Year_Month" fontSize={9} stroke="#64748b" tickLine={false} axisLine={false} interval={3} />
                <YAxis fontSize={10} stroke="#64748b" tickLine={false} axisLine={false} tickFormatter={(v) => `${v.toFixed(0)}%`} />
                <Tooltip contentStyle={{ backgroundColor: "rgba(255,255,255,0.95)", borderRadius: "12px", border: "1px solid #e2e8f0", fontSize: "12px" }} formatter={(v: any) => `${Number(v).toFixed(1)}%`} />
                <Line type="monotone" dataKey="avg_discount" name="Avg Diskon" stroke="#f59e0b" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Profit per category per month */}
        <Card className="glass-premium border-none shadow-xl">
          <CardHeader>
            <CardTitle className="text-base">Profit per Kategori (Bulanan)</CardTitle>
            <div className="text-xs text-slate-400">
              <p>Kontribusi profit tiap kategori.</p>
              <p className="text-emerald-600 font-medium italic">Tip: Gunakan ini untuk melihat kategori mana yang menjadi tulang punggung bisnis Anda.</p>
            </div>
          </CardHeader>
          <CardContent className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={catMonthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="Year_Month" fontSize={9} stroke="#64748b" tickLine={false} axisLine={false} interval={3} />
                <YAxis fontSize={10} stroke="#64748b" tickLine={false} axisLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ backgroundColor: "rgba(255,255,255,0.95)", borderRadius: "12px", border: "1px solid #e2e8f0", fontSize: "12px" }} formatter={(v: any) => `$${Number(v).toLocaleString()}`} />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar dataKey="Technology" stackId="a" fill="#3b82f6" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Furniture" stackId="a" fill="#f59e0b" />
                <Bar dataKey="Office Supplies" stackId="a" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}
