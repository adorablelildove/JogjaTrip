import React from 'react';
import { Download } from 'lucide-react';
import { SheetTabId } from '../types/trip';

interface TopBarProps {
  activeTab: SheetTabId;
  onSelectTab: (tab: SheetTabId) => void;
  onExportXlsx: () => void;
  isExporting: boolean;
}

const NAV_ITEMS: { id: SheetTabId; label: string; accentClass: string }[] = [
  { id: 'ringkasan', label: 'Ringkasan', accentClass: 'text-emerald-700 border-emerald-600' },
  { id: 'cashflow', label: 'Cashflow', accentClass: 'text-teal-700 border-teal-600' },
  { id: 'itinerary', label: 'Itinerary', accentClass: 'text-amber-700 border-amber-600' },
  { id: 'booking', label: 'Booking', accentClass: 'text-blue-700 border-blue-600' },
  { id: 'checklist', label: 'Checklist', accentClass: 'text-violet-700 border-violet-600' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onSelectTab,
  onExportXlsx,
  isExporting,
}) => {
  return (
    <header className="no-print bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('ringkasan')}
          className="font-display text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded"
        >
          JogjaTrip Sheet
        </button>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-6" aria-label="Sheet Navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`py-5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                  isActive
                    ? `${item.accentClass} font-semibold`
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onExportXlsx}
            disabled={isExporting}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-emerald-600"
          >
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{isExporting ? 'Menyiapkan...' : 'Export Google Sheet'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
