"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from "recharts";
import { motion } from "framer-motion";

const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6"];

export function OverviewTab({ summary }: { summary: any }) {
  if (!summary) return null;
  const { categories, discount_distribution } = summary;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="grid gap-6 lg:grid-cols-2"
    >
      {/* Revenue & Profit per Category */}
      <Card className="glass-premium border-none shadow-xl">
        <CardHeader>
          <CardTitle className="text-base">Revenue & Profit per Kategori</CardTitle>
          <p className="text-xs text-slate-400">Perbandingan pendapatan dan keuntungan</p>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={categories}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="Category" fontSize={11} stroke="#64748b" tickLine={false} axisLine={false} />
              <YAxis fontSize={10} stroke="#64748b" tickLine={false} axisLine={false} tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} />
              <Tooltip
                formatter={(v: number) => `$${v.toLocaleString()}`}
                contentStyle={{ backgroundColor: "rgba(255,255,255,0.95)", borderRadius: "12px", border: "1px solid #e2e8f0", fontSize: "12px" }}
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Bar dataKey="revenue" name="Revenue" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              <Bar dataKey="profit" name="Profit" fill="#10b981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Discount Distribution */}
      <Card className="glass-premium border-none shadow-xl">
        <CardHeader>
          <CardTitle className="text-base">Distribusi Bucket Diskon</CardTitle>
          <p className="text-xs text-slate-400">Jumlah order per rentang diskon</p>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={discount_distribution} cx="50%" cy="50%" innerRadius={75} outerRadius={115} paddingAngle={3} dataKey="count" nameKey="bucket" stroke="none">
                {discount_distribution.map((_: any, i: number) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: "rgba(255,255,255,0.95)", borderRadius: "12px", border: "1px solid #e2e8f0", fontSize: "12px" }} />
              <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: "12px" }} />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </motion.div>
  );
}
