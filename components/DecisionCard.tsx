import React from 'react';
import { CouncilDecision, TimeHorizon, BudgetSeverity } from '../types';
import { Calendar, Users, DollarSign, Activity, CheckCircle, Clock } from 'lucide-react';

interface DecisionCardProps {
  decision: CouncilDecision;
}

const getSeverityColor = (severity: BudgetSeverity) => {
  switch (severity) {
    case BudgetSeverity.HIGH: return 'text-red-600 bg-red-50 border-red-100';
    case BudgetSeverity.MEDIUM: return 'text-orange-600 bg-orange-50 border-orange-100';
    case BudgetSeverity.LOW: return 'text-yellow-600 bg-yellow-50 border-yellow-100';
    default: return 'text-gray-600 bg-gray-50 border-gray-100';
  }
};

const getScoreColor = (score: number) => {
  if (score >= 80) return 'bg-red-500';
  if (score >= 50) return 'bg-orange-500';
  return 'bg-blue-500';
};

export const DecisionCard: React.FC<DecisionCardProps> = ({ decision }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-civic-200 overflow-hidden hover:shadow-md transition-shadow duration-200 print-break-inside-avoid mb-6">
      {/* Header */}
      <div className="p-5 border-b border-civic-100 flex justify-between items-start gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-civic-500 bg-civic-100 px-2 py-0.5 rounded">
              {decision.category}
            </span>
            {decision.votingOutcome && (
              <span className="text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded flex items-center gap-1">
                <CheckCircle size={10} /> {decision.votingOutcome}
              </span>
            )}
          </div>
          <h3 className="text-lg font-bold text-civic-900 leading-tight">{decision.title}</h3>
        </div>
        
        <div className="flex flex-col items-end">
           <div className="text-center">
            <span className="text-xs text-civic-400 font-medium">Importance</span>
            <div className="flex items-center gap-1">
               <span className={`text-xl font-bold ${decision.importanceScore > 75 ? 'text-civic-900' : 'text-civic-700'}`}>
                {decision.importanceScore}
              </span>
              <span className="text-xs text-civic-400">/100</span>
            </div>
           </div>
        </div>
      </div>

      {/* Body */}
      <div className="p-5 space-y-4">
        <p className="text-civic-600 text-sm leading-relaxed">
          {decision.description}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Metrics */}
          <div className="space-y-3">
            
            {/* Time Horizon */}
            <div className="flex items-center gap-3 text-sm">
              <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                <Clock size={16} />
              </div>
              <div>
                <p className="text-xs text-civic-500 font-medium">Timeline Impact</p>
                <p className="font-semibold text-civic-800">{decision.timeHorizon}</p>
              </div>
            </div>

            {/* Budget */}
            <div className="flex items-center gap-3 text-sm">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${getSeverityColor(decision.budgetSeverity)}`}>
                <DollarSign size={16} />
              </div>
              <div>
                <p className="text-xs text-civic-500 font-medium">Budget Impact ({decision.budgetSeverity})</p>
                <p className="font-semibold text-civic-800 line-clamp-1" title={decision.budgetImpactDescription}>
                  {decision.budgetImpactDescription}
                </p>
              </div>
            </div>

          </div>

          {/* Affected Parties */}
          <div className="bg-civic-50 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-2 text-civic-500">
              <Users size={14} />
              <span className="text-xs font-semibold uppercase">Impacted Stakeholders</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {decision.affectedParties.map((party, idx) => (
                <span key={idx} className="text-xs bg-white border border-civic-200 text-civic-700 px-2 py-1 rounded shadow-sm">
                  {party}
                </span>
              ))}
              {decision.affectedParties.length === 0 && (
                <span className="text-xs text-civic-400 italic">No specific groups listed</span>
              )}
            </div>
          </div>
        </div>

        {/* Visual Score Bar */}
        <div className="mt-2">
          <div className="flex justify-between text-xs text-civic-400 mb-1">
            <span>Low Impact</span>
            <span>Critical Decision</span>
          </div>
          <div className="h-2 w-full bg-civic-100 rounded-full overflow-hidden">
            <div 
              className={`h-full ${getScoreColor(decision.importanceScore)} transition-all duration-500 ease-out`} 
              style={{ width: `${decision.importanceScore}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};