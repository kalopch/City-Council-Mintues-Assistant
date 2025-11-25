import React from 'react';
import { AnalysisResult, BudgetSeverity, TimeHorizon } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, 
  PieChart, Pie, Legend, ScatterChart, Scatter, ZAxis, CartesianGrid, ReferenceLine
} from 'recharts';
import { AlertCircle, TrendingUp, DollarSign, PieChart as PieIcon, BarChart3 } from 'lucide-react';

interface Props {
  data: AnalysisResult;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
const TIME_COLORS = {
  [TimeHorizon.SHORT_TERM]: '#3b82f6', // Blue
  [TimeHorizon.LONG_TERM]: '#8b5cf6',  // Purple
  [TimeHorizon.BOTH]: '#10b981'        // Emerald
};

const budgetSeverityToNum = (s: BudgetSeverity) => {
  switch (s) {
    case BudgetSeverity.NONE: return 0;
    case BudgetSeverity.LOW: return 1;
    case BudgetSeverity.MEDIUM: return 2;
    case BudgetSeverity.HIGH: return 3;
    default: return 0;
  }
};

const budgetNumToLabel = (n: number) => {
  const map = ['None', 'Low', 'Medium', 'High'];
  return map[n] || '';
};

export const DashboardAnalytics: React.FC<Props> = ({ data }) => {
  const decisions = data.decisions;
  
  const avgScore = Math.round(decisions.reduce((acc, curr) => acc + curr.importanceScore, 0) / decisions.length) || 0;
  const highImpactCount = decisions.filter(d => d.importanceScore > 75).length;
  const budgetItems = decisions.filter(d => d.budgetSeverity !== BudgetSeverity.NONE).length;

  // 1. Category Data for Bar Chart
  const categoryData = React.useMemo(() => {
    const counts: Record<string, number> = {};
    decisions.forEach(d => {
      counts[d.category] = (counts[d.category] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [decisions]);

  // 2. Time Horizon Data for Pie Chart
  const timeData = React.useMemo(() => {
    const counts = {
      [TimeHorizon.SHORT_TERM]: 0,
      [TimeHorizon.LONG_TERM]: 0,
      [TimeHorizon.BOTH]: 0
    };
    decisions.forEach(d => {
      if (counts[d.timeHorizon] !== undefined) counts[d.timeHorizon]++;
    });
    return Object.entries(counts)
      .filter(([_, value]) => value > 0)
      .map(([name, value]) => ({ name, value }));
  }, [decisions]);

  // 3. Scatter Data for Importance vs Budget
  const scatterData = React.useMemo(() => {
    return decisions.map(d => ({
      x: d.importanceScore,
      y: budgetSeverityToNum(d.budgetSeverity),
      z: 1,
      name: d.title,
      category: d.category
    }));
  }, [decisions]);

  return (
    <div className="space-y-6 print-break-inside-avoid">
      
      {/* Executive Summary */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-civic-200">
          <h4 className="text-civic-800 font-bold mb-2 flex items-center gap-2">
            <BarChart3 size={18} /> Executive Summary
          </h4>
          <p className="text-sm text-civic-600 leading-relaxed whitespace-pre-line">
              {data.summary}
          </p>
      </div>

      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-civic-200 flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-sm text-civic-500 font-medium">Avg Importance</p>
            <p className="text-2xl font-bold text-civic-900">{avgScore}<span className="text-sm text-civic-400 font-normal">/100</span></p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-civic-200 flex items-center gap-4">
          <div className="p-3 bg-red-50 text-red-600 rounded-lg">
            <AlertCircle size={24} />
          </div>
          <div>
            <p className="text-sm text-civic-500 font-medium">Critical Decisions</p>
            <p className="text-2xl font-bold text-civic-900">{highImpactCount}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-civic-200 flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
            <DollarSign size={24} />
          </div>
          <div>
            <p className="text-sm text-civic-500 font-medium">Budgetary Actions</p>
            <p className="text-2xl font-bold text-civic-900">{budgetItems}</p>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Scatter Chart: Budget vs Importance */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-civic-200 h-80 flex flex-col">
           <div className="mb-2">
             <h4 className="text-civic-800 font-semibold">Impact Analysis Matrix</h4>
             <p className="text-xs text-civic-500">Correlation between Community Importance and Financial Impact</p>
           </div>
           <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" dataKey="x" name="Importance" unit="" domain={[0, 100]} label={{ value: 'Importance Score', position: 'bottom', offset: 0, fontSize: 12 }} tick={{fontSize: 10}} />
                <YAxis type="number" dataKey="y" name="Budget Impact" domain={[0, 3]} ticks={[0, 1, 2, 3]} tickFormatter={budgetNumToLabel} width={60} tick={{fontSize: 10}} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} content={({ payload }) => {
                   if (payload && payload.length) {
                     const data = payload[0].payload;
                     return (
                       <div className="bg-white p-2 border border-civic-200 shadow-md rounded text-xs">
                         <p className="font-bold">{data.name}</p>
                         <p>Importance: {data.x}</p>
                         <p>Budget: {budgetNumToLabel(data.y)}</p>
                       </div>
                     );
                   }
                   return null;
                }} />
                <Scatter name="Decisions" data={scatterData} fill="#8884d8">
                  {scatterData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.x > 75 ? '#ef4444' : entry.y > 1 ? '#f59e0b' : '#3b82f6'} />
                  ))}
                </Scatter>
                <ReferenceLine x={50} stroke="#cbd5e1" strokeDasharray="3 3" />
                <ReferenceLine y={1.5} stroke="#cbd5e1" strokeDasharray="3 3" />
              </ScatterChart>
           </ResponsiveContainer>
        </div>

        {/* Categories Bar Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-civic-200 h-80 flex flex-col">
           <h4 className="text-civic-800 font-semibold mb-2">Decisions by Category</h4>
           <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={100} tick={{fontSize: 11}} />
                <Tooltip cursor={{fill: '#f1f5f9'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]}>
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
           </ResponsiveContainer>
        </div>

        {/* Time Horizon Pie Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-civic-200 h-80 flex flex-col lg:col-span-2">
            <div className="mb-2">
              <h4 className="text-civic-800 font-semibold">Strategic Timeline</h4>
              <p className="text-xs text-civic-500">Balance between short-term fixes and long-term planning</p>
            </div>
            <div className="flex-1 min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={timeData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    fill="#8884d8"
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {timeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={TIME_COLORS[entry.name as TimeHorizon] || COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            </div>
        </div>

      </div>
    </div>
  );
};