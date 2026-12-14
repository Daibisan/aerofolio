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

  return (
    <WorkspaceModal
      isOpen={Boolean(docPreview)}
      title={tr(currentLang, 'previewDocTitle')}
      onClose={closeDocPreview}
      maxWidthClass="max-w-xl"
    >
      {docPreview && (
        <div className="space-y-4">
          <p className="text-sm font-semibold text-[#0B253A]">
            {docPreview.title}
          </p>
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
                  📎 {f}
                </button>
              ))}
            </div>
          )}
          <div className="p-6 rounded-2xl bg-gradient-to-b from-white to-[#E6F4FA] border-2 border-[#96D4F2] text-center space-y-3">
            <div className="aero-orb-icon w-16 h-16 mx-auto bg-gradient-to-b from-[#38BDF8] to-[#005EA8] text-white text-2xl">
              {currentFile.toLowerCase().endsWith('.pdf') ? '📜' : '🖼️'}
            </div>
            <p className="text-sm font-bold text-[#005EA8]">{currentFile}</p>
            <p className="text-xs text-[#3E5C76]">
              {tr(currentLang, 'previewDocNote')}
            </p>
          </div>
        </div>
      )}
    </WorkspaceModal>
  );
}