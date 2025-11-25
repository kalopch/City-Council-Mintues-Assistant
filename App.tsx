import React, { useState } from 'react';
import { analyzeMeetingNotes } from './services/geminiService';
import { AnalysisResult, AppState } from './types';
import { DecisionCard } from './components/DecisionCard';
import { DashboardAnalytics } from './components/DashboardAnalytics';
import { FileText, Loader2, Send, RotateCcw, Building2, Download, Printer } from 'lucide-react';

const SAMPLE_TEXT = `CITY COUNCIL REGULAR MEETING
MINUTES - FEBRUARY 14, 2024

1. Call to Order
Mayor Johnson called the meeting to order at 6:00 PM. All council members present.

2. Infrastructure - Pothole Repair Initiative
Discussion regarding the state of downtown roads. Council Member Davis moved to allocate $250,000 from the general reserve fund to an emergency pothole repair contract for the Downtown and Northside districts.
Vote: Passed 7-0.
Notes: This addresses immediate safety concerns raised by residents. Work to begin in March.

3. Zoning - "Greenview Heights" Development
Public hearing for re-zoning lot 44B from Residential Low Density to Mixed Use. Developer proposes a 4-story complex with retail on the ground floor. 
Residents from the adjacent neighborhood expressed concerns about traffic and noise.
Council Member Smith proposed a motion to deny the re-zoning application citing incompatibility with the neighborhood plan.
Vote: Passed 5-2. The re-zoning is denied.

4. Parks & Recreation - Summer Festival Fees
Motion to increase vendor fees for the annual Summer Festival by 15% to cover rising security costs.
Vote: Passed 6-1.
Notes: This will impact about 50 local small businesses and artisans who participate.

5. Policy - Noise Ordinance Amendment
Proposal to extend quiet hours on weekends from 10 PM to 11 PM to support downtown nightlife economy.
Vote: Tabled for further study. Staff directed to research impact on residential units above businesses.`;

const App: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!inputText.trim()) return;
    
    setAppState(AppState.ANALYZING);
    setErrorMsg(null);
    
    try {
      const result = await analyzeMeetingNotes(inputText);
      setAnalysisResult(result);
      setAppState(AppState.RESULTS);
    } catch (err: any) {
      setAppState(AppState.ERROR);
      setErrorMsg(err.message || "An unexpected error occurred during analysis.");
    }
  };

  const loadSample = () => {
    setInputText(SAMPLE_TEXT);
  };

  const resetApp = () => {
    setAppState(AppState.IDLE);
    setAnalysisResult(null);
    setInputText('');
  };

  const downloadCSV = () => {
    if (!analysisResult) return;
    const headers = ['ID', 'Title', 'Category', 'Importance Score', 'Budget Severity', 'Budget Impact', 'Time Horizon', 'Voting Outcome', 'Description'];
    const rows = analysisResult.decisions.map(d => [
      d.id,
      `"${d.title.replace(/"/g, '""')}"`,
      `"${d.category}"`,
      d.importanceScore,
      d.budgetSeverity,
      `"${d.budgetImpactDescription.replace(/"/g, '""')}"`,
      d.timeHorizon,
      d.votingOutcome || '',
      `"${d.description.replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `council_report_${analysisResult.meetingDate ? analysisResult.meetingDate.replace(/\s/g, '_') : 'analysis'}_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-civic-50 text-civic-900 pb-20">
      {/* Navbar */}
      <nav className="bg-white border-b border-civic-200 sticky top-0 z-10 no-print">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-civic-900">
            <div className="w-8 h-8 bg-civic-900 text-white rounded-lg flex items-center justify-center">
              <Building2 size={20} />
            </div>
            <span className="font-bold text-xl tracking-tight">CivicPulse</span>
          </div>
          {appState === AppState.RESULTS && (
             <button 
               onClick={resetApp}
               className="text-sm font-medium text-civic-500 hover:text-civic-800 flex items-center gap-2"
             >
               <RotateCcw size={14} /> Analyze New Meeting
             </button>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        
        {/* State: IDLE / Input */}
        {appState === AppState.IDLE && (
          <div className="max-w-3xl mx-auto">
             <div className="text-center mb-10">
                <h1 className="text-4xl font-bold text-civic-900 mb-4">Standardize Decision Reporting</h1>
                <p className="text-lg text-civic-500">
                  Transform messy meeting minutes into a standardized, scored, and categorized dashboard. 
                  Identify budget impacts and stakeholders instantly.
                </p>
             </div>

             <div className="bg-white p-6 rounded-2xl shadow-sm border border-civic-200">
                <div className="flex justify-between items-center mb-4">
                  <label className="text-sm font-semibold text-civic-700">Meeting Transcript / Notes</label>
                  <button onClick={loadSample} className="text-xs text-accent-600 hover:underline font-medium">
                    Load Sample Data
                  </button>
                </div>
                <textarea
                  className="w-full h-64 p-4 rounded-xl border border-civic-200 bg-civic-50 focus:bg-white focus:ring-2 focus:ring-accent-500 focus:outline-none transition-all resize-none font-mono text-sm"
                  placeholder="Paste your meeting notes or transcript here..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                />
                
                <div className="mt-6 flex justify-end">
                  <button
                    onClick={handleAnalyze}
                    disabled={!inputText.trim()}
                    className="bg-civic-900 hover:bg-civic-800 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-colors shadow-lg shadow-civic-900/10"
                  >
                    <Send size={18} /> Analyze Decisions
                  </button>
                </div>
             </div>
          </div>
        )}

        {/* State: ANALYZING */}
        {appState === AppState.ANALYZING && (
          <div className="flex flex-col items-center justify-center h-[60vh]">
            <Loader2 className="animate-spin text-accent-600 mb-6" size={48} />
            <h2 className="text-2xl font-bold text-civic-800 mb-2">Analyzing Council Activity...</h2>
            <p className="text-civic-500">Calculating importance scores and identifying budget impacts.</p>
          </div>
        )}

        {/* State: ERROR */}
        {appState === AppState.ERROR && (
          <div className="max-w-2xl mx-auto mt-10">
            <div className="bg-red-50 border border-red-200 text-red-800 p-6 rounded-xl flex flex-col items-center text-center">
              <AlertCircle size={40} className="mb-4 text-red-500" />
              <h3 className="text-lg font-bold mb-2">Analysis Failed</h3>
              <p className="mb-6">{errorMsg}</p>
              <button 
                onClick={() => setAppState(AppState.IDLE)}
                className="bg-white border border-red-200 text-red-600 px-4 py-2 rounded-lg font-medium hover:bg-red-50"
              >
                Try Again
              </button>
            </div>
          </div>
        )}

        {/* State: RESULTS */}
        {appState === AppState.RESULTS && analysisResult && (
          <div className="animate-fade-in-up">
            <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
               <div>
                 <h2 className="text-3xl font-bold text-civic-900">Decision Dashboard</h2>
                 <p className="text-civic-500">
                   Meeting Date: <span className="font-semibold text-civic-700">{analysisResult.meetingDate || 'Unknown'}</span>
                 </p>
               </div>
               
               {/* Export Actions */}
               <div className="flex items-center gap-3 no-print">
                  <button 
                    onClick={handlePrint}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-civic-700 bg-white border border-civic-200 rounded-lg hover:bg-civic-50 transition-colors"
                  >
                    <Printer size={16} /> Print Report / Save PDF
                  </button>
                  <button 
                    onClick={downloadCSV}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-civic-900 rounded-lg hover:bg-civic-800 transition-colors shadow-sm"
                  >
                    <Download size={16} /> Export CSV
                  </button>
               </div>
            </div>

            {/* Analytics Section */}
            <section className="mb-10">
               <DashboardAnalytics data={analysisResult} />
            </section>

            {/* List Section */}
            <section>
              <h3 className="text-xl font-bold text-civic-800 mb-6 flex items-center gap-2">
                <FileText size={20} /> Detailed Decision Report
              </h3>
              <div className="grid grid-cols-1 gap-6">
                {analysisResult.decisions.map((decision) => (
                  <DecisionCard key={decision.id} decision={decision} />
                ))}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;

function AlertCircle(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" x2="12" y1="8" y2="12" />
            <line x1="12" x2="12.01" y1="16" y2="16" />
        </svg>
    )
}