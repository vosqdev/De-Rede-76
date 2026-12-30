import React, { useEffect } from 'react';
import { X, Mail, Globe, ArrowUpRight, MapPin, Compass } from 'lucide-react';

interface InitiatiefnemerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InitiatiefnemerModal: React.FC<InitiatiefnemerModalProps> = ({
  isOpen,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F1712]/75 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="initiatiefnemer-modal-title"
    >
      <div
        className="w-full max-w-2xl bg-[#F5F2EA] text-[#1E2B22] border border-[#DDD7C8] rounded-[6px] shadow-2xl overflow-hidden transition-all duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Architectural Dark Forest Header */}
        <div className="bg-[#18231B] text-[#F5F2EA] px-6 sm:px-9 pt-7 pb-7 border-b border-white/10 relative">
          <button
            type="button"
            onClick={onClose}
            aria-label="Sluit venster initiatiefnemer"
            className="absolute top-5 right-5 w-10 h-10 rounded-[3px] border border-white/15 bg-white/5 hover:bg-white/15 text-[#DDD7C8] hover:text-white flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#D8A866]"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="pr-12 space-y-3">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-body text-[#D8A866]">
              <Compass className="w-3.5 h-3.5 shrink-0" />
              <span className="font-heading font-bold tracking-wide">Initiatiefnemer</span>
              <span aria-hidden="true" className="text-white/30">·</span>
              <span className="text-[#C2BDB2]">De Rede 76–78, Dronten (De Entree)</span>
            </div>

            <h2
              id="initiatiefnemer-modal-title"
              className="text-2xl sm:text-3xl font-heading font-black tracking-[-0.025em] text-white leading-tight"
              style={{ textWrap: 'balance' }}
            >
              Circul8 Development BV
            </h2>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#C2BDB2] font-body">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#D8A866]" />
                Wisentweg 64, 8219 PL Lelystad
              </span>
              <span aria-hidden="true" className="text-white/25">·</span>
              <span>KvK 89573463</span>
            </div>
          </div>
        </div>

        {/* Main Editorial Content */}
        <div className="px-6 sm:px-9 py-7 sm:py-8 space-y-7 bg-[#FFFFFF]">
          {/* Lead Narrative */}
          <div className="space-y-3.5 max-w-prose">
            <p className="text-[15px] sm:text-base text-[#1E2B22] font-body leading-relaxed font-medium">
              Circul8 Development BV (contactpersoon P. Vos) is initiatiefnemer en beoogd ontwikkelaar voor de herontwikkeling van De Rede 76 en 78 in Stadscentrum Suydersee te Dronten.
            </p>
            <p className="text-sm sm:text-[15px] text-[#4E5A51] font-body leading-relaxed">
              In afstemming met grondeigenaar en huidige gebruiker Notariskantoor Flevium wordt gewerkt aan een toekomstbestendige transformatie naar 10 tot 20 woningen en een publieksgerichte plint. Voor het betaalbare en sociale segment wordt samenwerking met woningcorporatie OFW en/of een belegger verkend. De ontwikkeling wordt volledig privaat gefinancierd zonder gemeentelijke investeringsvraag.
            </p>
          </div>

          {/* Two-Column Milestone Track (Hairline separated, zero nested cards) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-[#E6E0D3]">
            <div className="space-y-1.5">
              <span className="text-xs font-heading font-extrabold text-[#7A5328] tracking-wide tabular-nums block">
                Sept 2024 – 2025
              </span>
              <h3 className="text-sm font-heading font-extrabold text-[#1E2B22]">
                Vooroverleg &amp; gebiedsverkenning
              </h3>
              <p className="text-xs sm:text-[13px] text-[#4E5A51] font-body leading-relaxed">
                Eerste conceptdocument en afstemming met gemeente Dronten (Ruimtelijk Beleid / Dronten 2050) in het licht van de kansenkaart voor centrumgebied Suydersee.
              </p>
            </div>

            <div className="space-y-1.5 sm:pl-6 sm:border-l sm:border-[#E6E0D3]">
              <span className="text-xs font-heading font-extrabold text-[#7A5328] tracking-wide tabular-nums block">
                Juni 2026 – 2027
              </span>
              <h3 className="text-sm font-heading font-extrabold text-[#1E2B22]">
                Principeverzoek &amp; participatie
              </h3>
              <p className="text-xs sm:text-[13px] text-[#4E5A51] font-body leading-relaxed">
                Formeel principeverzoek en intakeformulier ingediend (volgens het “mits ja, maar”-principe), gecombineerd met deze open participatie met inwoners, omwonenden en ondernemers.
              </p>
            </div>
          </div>
        </div>

        {/* Contact & Actions Footer */}
        <div className="px-6 sm:px-9 py-5 bg-[#F5F2EA] border-t border-[#DDD7C8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-sm">
            <a
              href="mailto:pvos@c8.nl"
              className="inline-flex items-center gap-2 font-heading font-bold text-[#1E2B22] hover:text-[#B86B14] transition-colors whitespace-nowrap"
            >
              <Mail className="w-4 h-4 text-[#B86B14] shrink-0" />
              <span>pvos@c8.nl</span>
            </a>

            <span aria-hidden="true" className="hidden sm:inline text-[#C9C1B0]">·</span>

            <a
              href="https://www.c8.nl"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-heading font-bold text-[#1E2B22] hover:text-[#B86B14] transition-colors whitespace-nowrap"
            >
              <Globe className="w-4 h-4 text-[#B86B14] shrink-0" />
              <span>www.c8.nl</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#7A5328] shrink-0" />
            </a>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-[3px] bg-[#1E2B22] hover:bg-[#B86B14] text-white text-xs font-heading font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            Sluiten
          </button>
        </div>
      </div>
    </div>
  );
};
