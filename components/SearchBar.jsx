import React from 'react';
import { SearchIcon } from './icons/SearchIcon.jsx';
import { motion, AnimatePresence } from 'motion/react';

const SearchBar = ({ 
  isMobile = false,
  searchQuery,
  onSearchChange,
  onSearchFocus,
  onSearchSubmit,
  isFocused,
  searchResults,
  onItemClick
}) => {
  
  const handleSubmit = (e) => {
    e.preventDefault();
    onSearchSubmit();
  }

  return (
    <div className="relative w-full">
      <form onSubmit={handleSubmit} className="relative flex items-center w-full">
        <span className={`absolute inset-y-0 left-0 flex items-center ${isMobile ? 'pl-5' : 'pl-3'}`}>
          <SearchIcon className="h-5 w-5 text-slate-400" />
        </span>
        <input
          type="search"
          name="search"
          placeholder="Search products..."
          value={searchQuery}
          onChange={onSearchChange}
          onFocus={onSearchFocus}
          autoComplete="off"
          className="w-full py-2.5 pl-10 pr-20 text-sm bg-white dark:bg-[#0d0c0b] text-slate-900 dark:text-slate-100 focus:outline-none rounded-l-full [&::-webkit-search-cancel-button]:hidden"
        />
        <button
          type="submit"
          className="bg-black dark:bg-[#1c1b1a] dark:border dark:border-neutral-700 text-white px-5 py-2.5 text-sm font-medium rounded-r-full hover:bg-neutral-800 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap"
        >
          Search
        </button>
      </form>
      <AnimatePresence>
        {isFocused && searchQuery.trim() !== '' && (
          <motion.div 
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 right-0 mt-2 w-full bg-white dark:bg-[#141414] border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-2xl z-[999] max-h-[420px] overflow-y-auto backdrop-blur-md"
          >
            <ul className="p-2 divide-y divide-neutral-100 dark:divide-neutral-800/60">
              {searchResults.length > 0 ? (
                <>
                  {searchResults.map(product => (
                    <li key={product.id} className="first:pt-0 last:pb-0">
                      <button 
                        type="button"
                        onClick={() => onItemClick(`/products/${product.slug}`)} 
                        className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800/80 transition-all w-full text-left group"
                      >
                        <div className="w-12 h-12 rounded-lg bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 overflow-hidden flex-shrink-0">
                          <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-xs sm:text-sm text-neutral-900 dark:text-neutral-100 truncate group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">{product.name}</p>
                          <p className="text-xs font-bold text-neutral-700 dark:text-neutral-300 mt-0.5">৳{Number(product.price || 0).toLocaleString()}</p>
                        </div>
                      </button>
                    </li>
                  ))}
                  <li className="pt-2 pb-1">
                    <button 
                      type="button"
                      onClick={handleSubmit} 
                      className="text-center text-xs sm:text-sm font-semibold text-neutral-900 dark:text-white bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors w-full py-2.5 rounded-xl"
                    >
                      View all results for &quot;{searchQuery}&quot;
                    </button>
                  </li>
                </>
              ) : (
                <li className="p-6 text-center text-sm text-neutral-500 dark:text-neutral-400">
                  No products found matching &quot;{searchQuery}&quot;.
                </li>
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SearchBar;
