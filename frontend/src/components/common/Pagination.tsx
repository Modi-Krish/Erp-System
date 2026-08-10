import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PaginationInfo } from '../../types';

interface PaginationProps {
  pagination: PaginationInfo;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({ pagination, onPageChange }) => {
  const { page, limit, total, totalPages } = pagination;

  if (totalPages <= 1) return null;

  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-[#79747E]/20 bg-[#F3EDF7] text-xs text-[#49454F]">
      <div>
        Showing <span className="font-bold text-[#1C1B1F]">{start}</span> to{' '}
        <span className="font-bold text-[#1C1B1F]">{end}</span> of{' '}
        <span className="font-bold text-[#1C1B1F]">{total}</span> results
      </div>

      <div className="flex items-center space-x-2">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          className="p-2 rounded-full border border-[#79747E]/40 bg-[#FFFBFE] text-[#1C1B1F] hover:bg-[#6750A4]/10 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <span className="px-3 py-1 font-semibold text-[#1C1B1F]">
          Page {page} of {totalPages}
        </span>

        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page === totalPages}
          className="p-2 rounded-full border border-[#79747E]/40 bg-[#FFFBFE] text-[#1C1B1F] hover:bg-[#6750A4]/10 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
