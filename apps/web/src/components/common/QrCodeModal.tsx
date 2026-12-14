import { useApp } from '../../context/AppContext';
import { tr } from '../../i18n/dictionary';
import { WorkspaceModal } from './WorkspaceModal';
import { QrCodeSvg } from './QrCodeSvg';

export function QrCodeModal() {
  const { currentLang, qrModal, closeQrModal, copyPortfolioLink } = useApp();

  return (
    <WorkspaceModal
      isOpen={Boolean(qrModal)}
      title={tr(currentLang, 'qrModalTitle')}
      onClose={closeQrModal}
      maxWidthClass="max-w-md"
    >
      {qrModal && (
        <div className="flex flex-col items-center text-center space-y-4 py-2">
          <div className="p-4 rounded-2xl bg-white border-2 border-[#96D4F2] shadow-md">
            <QrCodeSvg sizeClass="w-44 h-44" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[#0B253A]">
              {qrModal.ownerName} ({qrModal.ownerNim})
            </p>
            <p className="text-xs font-mono text-[#005EA8]">{qrModal.url}</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => copyPortfolioLink(qrModal.url)}
              className="button-glass-tactile text-xs h-9 px-4"
            >
              🔗 {tr(currentLang, 'copyUrlBtn')}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="button-primary text-xs h-9 px-5"
            >
              🖨️ {tr(currentLang, 'printSaveQrBtn')}
            </button>
          </div>
        </div>
      )}
    </WorkspaceModal>
  );
}