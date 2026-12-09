"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchCategory } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { motion } from "framer-motion";

export function CategoryTab({ categories }: { categories: string[] }) {
  const [selected, setSelected] = useState(categories[0] || "Technology");

  const { data, isLoading } = useQuery({
    queryKey: ["category", selected],
    queryFn: () => fetchCategory(selected),
    enabled: !!selected,
  });

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      {/* Category selector */}
      <div className="flex gap-3 flex-wrap">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelected(cat)}
            className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
              selected === cat
                ? "bg-emerald-600 text-white shadow-lg shadow-emerald-200"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-slate-400">Loading...</div>
      ) : data ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* KPI summary */}
          <Card className="glass-premium border-none shadow-xl">
            <CardHeader>
              <CardTitle className="text-base">{data.category} — Summary</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              {[
                { label: "Revenue", value: `$${data.total_revenue?.toLocaleString()}` },
                { label: "Profit", value: `$${data.total_profit?.toLocaleString()}` },
                { label: "Margin", value: `${data.margin}%`, color: data.margin > 0 ? "text-emerald-600" : "text-red-600" },
                { label: "Avg Diskon", value: `${data.avg_discount}%` },
              ].map((kpi) => (
                <div key={kpi.label} className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{kpi.label}</p>
                  <p className={`text-xl font-black ${kpi.color || "text-slate-900"}`}>{kpi.value}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Profit per discount bucket */}
          <Card className="glass-premium border-none shadow-xl">
            <CardHeader>
              <CardTitle className="text-base">Avg Profit per Diskon Bucket</CardTitle>
              <p className="text-xs text-slate-400">Lihat diskon mana yang menguntungkan</p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={data.discount_buckets}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="Discount_Bucket" fontSize={11} stroke="#64748b" tickLine={false} axisLine={false} />
                  <YAxis fontSize={10} stroke="#64748b" tickLine={false} axisLine={false} tickFormatter={(v) => `$${v.toFixed(0)}`} />
                  <Tooltip contentStyle={{ backgroundColor: "rgba(255,255,255,0.95)", borderRadius: "12px", border: "1px solid #e2e8f0", fontSize: "12px" }} />
                  <Bar dataKey="avg_profit" name="Avg Profit" radius={[6, 6, 0, 0]}>
                    {data.discount_buckets?.map((entry: any, i: number) => (
                      <motion.rect key={i} fill={entry.avg_profit >= 0 ? "#10b981" : "#ef4444"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Sub-category breakdown */}
          <Card className="glass-premium border-none shadow-xl lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Sub-Kategori Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-100">
                      <th className="text-left py-3 px-4">Sub-Category</th>
                      <th className="text-right py-3 px-4">Revenue</th>
                      <th className="text-right py-3 px-4">Profit</th>
                      <th className="text-right py-3 px-4">Margin</th>
                      <th className="text-right py-3 px-4">Avg Diskon</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {data.sub_categories?.map((sub: any) => (
                      <tr key={sub.Sub_Category} className="hover:bg-slate-50/50">
                        <td className="py-3 px-4 font-bold text-slate-700">{sub.Sub_Category}</td>
                        <td className="py-3 px-4 text-right">${sub.revenue.toLocaleString()}</td>
                        <td className={`py-3 px-4 text-right font-bold ${sub.profit >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                          ${sub.profit.toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <Badge className={sub.margin >= 0 ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}>
                            {sub.margin.toFixed(1)}%
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-right">{sub.avg_discount.toFixed(1)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : null}
    </motion.div>
  );
}
