import { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { tr } from '../../i18n/dictionary';
import { WorkspaceModal } from './WorkspaceModal';

export function DocumentPreviewModal() {
  const { currentLang, docPreview, closeDocPreview } = useApp();
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (docPreview) setActiveIdx(docPreview.activeIdx);
  }, [docPreview]);

  const currentFile = docPreview
    ? docPreview.files[activeIdx] || docPreview.files[0]
    : '';

  const isRealAsset =
    currentFile.startsWith('/uploads/') ||
    currentFile.startsWith('http://') ||
    currentFile.startsWith('https://');
  const isPdf = currentFile.toLowerCase().endsWith('.pdf');
  const displayName = currentFile.split('/').pop() || currentFile;

  return (
    <WorkspaceModal
      isOpen={Boolean(docPreview)}
      title={tr(currentLang, 'previewDocTitle')}
      onClose={closeDocPreview}
      maxWidthClass={isRealAsset ? 'max-w-3xl' : 'max-w-xl'}
    >
      {docPreview && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-[#0B253A] truncate">
              {docPreview.title}
            </p>
            {isRealAsset && (
              <a
                href={currentFile}
                target="_blank"
                rel="noopener noreferrer"
                className="button-glass-tactile text-xs h-8 px-3 shrink-0"
              >
                ↗ {currentLang === 'id' ? 'Buka Tab Baru' : 'Open in New Tab'}
              </a>
            )}
          </div>

          {docPreview.files.length > 1 && (
            <div className="flex flex-wrap gap-1.5">
              {docPreview.files.map((f, idx) => (
                <button
                  key={`${f}-${idx}`}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={
                    idx === activeIdx
                      ? 'nav-workspace-pill nav-workspace-pill-active text-xs h-8'
                      : 'button-glass-tactile text-xs h-8 px-3'
                  }
                >
                  📎 {f.split('/').pop()}
                </button>
              ))}
            </div>
          )}

          {isRealAsset ? (
            <div className="rounded-2xl overflow-hidden border-2 border-[#96D4F2] bg-white">
              {isPdf ? (
                <iframe
                  src={currentFile}
                  title={displayName}
                  className="w-full h-[65vh]"
                />
              ) : (
                <img
                  src={currentFile}
                  alt={displayName}
                  className="max-h-[65vh] w-auto mx-auto object-contain"
                />
              )}
            </div>
          ) : (
            <div className="p-6 rounded-2xl bg-gradient-to-b from-white to-[#E6F4FA] border-2 border-[#96D4F2] text-center space-y-3">
              <div className="aero-orb-icon w-16 h-16 mx-auto bg-gradient-to-b from-[#38BDF8] to-[#005EA8] text-white text-2xl">
                {isPdf ? '📜' : '🖼️'}
              </div>
              <p className="text-sm font-bold text-[#005EA8]">{displayName}</p>
              <p className="text-xs text-[#3E5C76]">
                {tr(currentLang, 'previewDocNote')}
              </p>
            </div>
          )}
        </div>
      )}
    </WorkspaceModal>
  );
}