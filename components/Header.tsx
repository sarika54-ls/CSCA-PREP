
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-[#0f172a] text-white py-8 mb-12 no-print border-b-4 border-slate-700">
      <div className="max-w-4xl mx-auto px-6 flex items-center justify-between">
        <div className="flex items-center gap-5">
          <div className="w-14 h-14 bg-white rounded-sm flex items-center justify-center text-[#0f172a] font-black text-2xl shadow-sm">
            CP
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight uppercase leading-none mb-1">
              CSCA <span className="text-slate-400 font-light">Prep Platform</span>
            </h1>
            <p className="text-[10px] text-slate-400 font-bold tracking-[0.3em] uppercase">
              China Scholastic Competency Assessment
            </p>
          </div>
        </div>
        <div className="hidden md:block text-right border-l border-slate-700 pl-6">
          <p className="text-sm font-bold text-slate-200 uppercase tracking-widest">Preparatory Access</p>
        </div>
      </div>
    </header>
  );
};

export default Header;
