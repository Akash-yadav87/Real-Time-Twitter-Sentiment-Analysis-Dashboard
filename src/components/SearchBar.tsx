import React, { useState } from "react";
import { Search } from "lucide-react";

interface SearchBarProps {
  currentKeyword: string;
  onSearch: (keyword: string) => void;
}

const suggestions = [
  "AI", "MachineLearning", "DataScience", "ChatGPT", "Python",
  "React", "OpenAI", "Blockchain", "Climate", "Innovation",
];

const SearchBar: React.FC<SearchBarProps> = ({ currentKeyword, onSearch }) => {
  const [value, setValue] = useState(currentKeyword);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim()) onSearch(value.trim().replace(/^#/, ""));
  };

  return (
    <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-5">
      <div className="mb-3">
        <h2 className="text-white font-semibold text-sm">Keyword / Hashtag Search</h2>
        <p className="text-slate-400 text-xs mt-0.5">
          Enter a keyword or hashtag to start real-time analysis
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="e.g. AI, MachineLearning, ChatGPT..."
            className="w-full bg-slate-900 border border-slate-600 rounded-lg pl-9 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/40 transition"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2.5 bg-sky-500 hover:bg-sky-400 text-white text-sm font-semibold rounded-lg transition-colors duration-150"
        >
          Analyze
        </button>
      </form>

      {/* Quick suggestions */}
      <div className="flex flex-wrap gap-1.5 mt-3">
        {suggestions.map((s) => (
          <button
            key={s}
            onClick={() => {
              setValue(s);
              onSearch(s);
            }}
            className="text-xs px-2.5 py-1 rounded-full bg-slate-700 text-slate-300 hover:bg-slate-600 hover:text-white transition-colors"
          >
            #{s}
          </button>
        ))}
      </div>
    </div>
  );
};

export default SearchBar;
