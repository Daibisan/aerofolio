import { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { translations } from '../../i18n/dictionary';
import { ProdiStickyBar } from './ProdiStickyBar';
import { PortfolioCard } from './PortfolioCard';
import { PaginationBar } from './PaginationBar';

const ITEMS_PER_PAGE = 6;

export function DirectorySection() {
  const { currentLang, portfolios } = useApp();
  const t = translations[currentLang];

  const [selectedProdi, setSelectedProdi] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return portfolios.filter((s) => {
      const isVisible = s.isPublic !== false;
      const matchProdi = selectedProdi === 'all' || s.prodi === selectedProdi;
      const matchQuery =
        !q || s.name.toLowerCase().includes(q) || s.nim.includes(q);
      return isVisible && matchProdi && matchQuery;
    });
  }, [portfolios, selectedProdi, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const pageItems = filtered.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const handleSelectProdi = (prodi: string) => {
    setSelectedProdi(prodi);
    setCurrentPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  return (
    <section
      id="explore-portfolios"
      className="min-h-screen max-w-7xl mx-auto px-4 sm:px-6 pt-[96px] pb-16 flex flex-col justify-start space-y-5"
    >
      <div className="directory-hero-glass p-6 md:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#0B253A]">
              {t.exploreTitle}
            </h2>
            <p className="text-sm text-[#24435C] max-w-2xl">
              {t.exploreSubtitle}
            </p>
          </div>

          <div className="w-full lg:w-96 relative shrink-0">
            <span className="absolute left-3.5 top-2.5 text-[#24435C] pointer-events-none">
              🔍
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="input-glass pl-10"
            />
          </div>
        </div>
      </div>

      <ProdiStickyBar
        selectedProdi={selectedProdi}
        onSelectProdi={handleSelectProdi}
      />

      <div className="relative">
        <div
          className="grid-aqua-glow"
          style={{
            top: '24%',
            left: '28%',
            width: '240px',
            height: '150px',
            background:
              'radial-gradient(circle, rgba(56, 189, 248, 0.28) 0%, rgba(186, 230, 253, 0.08) 70%, transparent 100%)',
          }}
        />
        <div
          className="grid-aqua-glow"
          style={{
            top: '52%',
            right: '26%',
            width: '260px',
            height: '160px',
            background:
              'radial-gradient(circle, rgba(52, 211, 153, 0.20) 0%, rgba(125, 211, 252, 0.14) 65%, transparent 100%)',
          }}
        />
        <div
          className="grid-boundary-bubble hidden md:block"
          style={{ top: '39%', left: '31.8%', width: '52px', height: '52px' }}
        />
        <div
          className="grid-boundary-bubble hidden lg:block"
          style={{ top: '46%', left: '65.2%', width: '42px', height: '42px' }}
        />

        <div
          className={`relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 ${
            pageItems.length ? 'md:min-h-[476px]' : ''
          } content-start items-stretch`}
        >
          {pageItems.length ? (
            pageItems.map((student) => (
              <PortfolioCard key={student.nim} student={student} />
            ))
          ) : (
            <div className="col-span-full student-acrylic-card p-8 text-center text-sm text-[#23415A]">
              {t.emptyPortfolio}
            </div>
          )}
        </div>
      </div>

      {pageItems.length > 0 && (
        <PaginationBar
          currentPage={safePage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      )}
    </section>
  );
}