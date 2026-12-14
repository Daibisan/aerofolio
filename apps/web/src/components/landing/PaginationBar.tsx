import { useApp } from '../../context/AppContext';
import { translations } from '../../i18n/dictionary';

interface PaginationBarProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function PaginationBar({
  currentPage,
  totalPages,
  onPageChange,
}: PaginationBarProps) {
  const { currentLang } = useApp();
  const t = translations[currentLang];

  const renderPageButtons = () => {
    if (totalPages < 6) {
      return Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onPageChange(p)}
          className={`page-btn ${p === currentPage ? 'page-btn-active' : ''}`}
        >
          {p}
        </button>
      ));
    }

    return (
      <>
        {[1, 2, 3].map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            className={`page-btn ${p === currentPage ? 'page-btn-active' : ''}`}
          >
            {p}
          </button>
        ))}
        <span className="px-1.5 text-xs font-semibold text-[#3E5C76]">...</span>
        <button
          type="button"
          onClick={() => onPageChange(totalPages)}
          className={`page-btn ${totalPages === currentPage ? 'page-btn-active' : ''}`}
        >
          {totalPages}
        </button>
      </>
    );
  };

  return (
    <nav
      aria-label="Pagination Portofolio"
      className="flex flex-wrap items-center justify-center gap-2 pt-2"
    >
      <button
        type="button"
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        className="page-btn"
        disabled={currentPage === 1}
      >
        ‹ {t.prevLabel}
      </button>

      {renderPageButtons()}

      <button
        type="button"
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        className="page-btn"
        disabled={currentPage === totalPages}
      >
        {t.nextLabel} ›
      </button>
    </nav>
  );
}