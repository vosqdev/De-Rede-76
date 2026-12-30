import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MessageSquare,
  Users,
  FileText,
  Landmark,
  ArrowRight,
  Bell,
} from 'lucide-react';
import { store } from '../services/store';
import { ProjectSettings } from '../types';

interface SectionTijdlijnProps {
  onOpenKaart?: () => void;
  onOpenNewsletter?: () => void;
}

interface TimelineStep {
  step: number;
  timing: string;
  title: string;
  shortStatus: string;
  whatHappens: string;
  yourRole: string;
  icon: React.ComponentType<{ className?: string }>;
}

const TIMELINE_STEPS: TimelineStep[] = [
  {
    step: 1,
    timing: 'Juni – Q3 2026',
    title: 'Principeverzoek & Intaketafel',
    shortStatus: 'Nu open',
    whatHappens:
      'Het principeverzoek (V3) en het intakeformulier voor De Rede 76–78 zijn ingediend volgens het “mits ja, maar”-principe. Na behandeling op de intaketafel en vooroverleg met de gemeente Dronten volgen de ruimtelijke kaders.',
    yourRole:
      'Geef nu al jouw mening over de drie opties, prioriteiten en doelgroepen of zet een idee op de kaart. Gratis, anoniem en direct zichtbaar.',
    icon: MessageSquare,
  },
  {
    step: 2,
    timing: '2026 – 2027',
    title: 'Participatie, Schetsontwerp & Onderzoeken',
    shortStatus: 'Volgende stap',
    whatHappens:
      'Samen met omwonenden, belendingen, ondernemers en partners (waaronder verkenning met corporatie OFW) werken we het schetsontwerp uit en voeren we onderzoeken uit naar parkeren, bezonning, geluid/milieu, bodem, stikstof en water.',
    yourRole:
      'Kom langs bij het omgevingsgesprek (o.a. in De Meerpaal) en denk mee over gevelbeeld, bouwhoogte, plint, groen en parkeren.',
    icon: Users,
  },
  {
    step: 3,
    timing: '2027 – 2028',
    title: 'Planologische Procedure & Vergunning',
    shortStatus: 'In voorbereiding',
    whatHappens:
      'Op basis van het uitgewerkte ontwerp en participatieverslag doorlopen we de procedure onder de Omgevingswet (wijziging omgevingsplan / buitenplanse omgevingsplanactiviteit BOPA) en de aanvraag voor de omgevingsvergunning bouwen.',
    yourRole:
      'Bekijk het openbare participatieverslag en blijf op de hoogte van de formele inzage- en besluitmomenten bij de gemeente Dronten.',
    icon: FileText,
  },
  {
    step: 4,
    timing: '2028 – 2029',
    title: 'Start Realisatie & Oplevering',
    shortStatus: 'Vervolg',
    whatHappens:
      'Na vergunningverlening start in 2028 de realisatie van De Entree aan De Rede 76–78. De indicatieve oplevering van de 10–20 woningen en de levendige publieke plint staat gepland in 2028–2029.',
    yourRole:
      'Ontvang automatisch updates over de voortgang, planning en oplevering via de nieuwsbrief.',
    icon: Landmark,
  },
];

export const SectionTijdlijn: React.FC<SectionTijdlijnProps> = ({
  onOpenKaart,
  onOpenNewsletter,
}) => {
  const [settings, setSettings] = useState<ProjectSettings>(store.getSettings());
  const currentStep = Math.min(Math.max(settings.currentPhase || 1, 1), 4);
  const [selectedStep, setSelectedStep] = useState<number>(currentStep);

  useEffect(() => {
    const unsub = store.subscribe(() => {
      const next = store.getSettings();
      setSettings(next);
    });
    return unsub;
  }, []);

  const activeDetail =
    TIMELINE_STEPS.find((s) => s.step === selectedStep) || TIMELINE_STEPS[0];

  return (
    <section
      id="tijdlijn"
      className="py-20 md:py-28 bg-[#FFFFFF] border-b border-[#DDD7C8]"
      aria-labelledby="tijdlijn-heading"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <span className="text-[11px] sm:text-xs uppercase tracking-[0.18em] font-heading font-extrabold text-[#7A5328] block mb-4">
              06 · Routekaart · Waar staan we nu?
            </span>
            <h2
              id="tijdlijn-heading"
              className="font-heading font-extrabold tracking-[-0.025em] text-[#1E2B22] leading-[1.1]"
              style={{ fontSize: 'clamp(1.7rem, 3vw, 2.45rem)' }}
            >
              Zo pakken we het aan,
              <br />
              stap voor stap.
            </h2>
            <p className="text-sm sm:text-base text-[#4E5A51] font-body mt-4 leading-relaxed">
              We zitten in de fase van het principeverzoek en de intaketafel voor De Rede 76–78 (juni 2026). Het ontwerp is nog niet vastgesteld — precies daarom kun je nu meedenken over programma, plint, groen en inpassing. Hieronder zie je de indicatieve planning uit het intakeformulier.
            </p>
          </div>

          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-[3px] bg-[#E6EFE8] border border-[#2D4A37]/25 text-xs font-heading font-bold text-[#1E2B22] self-start lg:self-end shrink-0">
            <span className="w-2.5 h-2.5 rounded-full bg-[#B86B14] animate-pulse shrink-0" />
            <span>
              We zitten nu in Stap {currentStep} van {TIMELINE_STEPS.length}
            </span>
          </div>
        </div>

        {/* Visual Progress Line + 4 Phase Cards */}
        <div className="relative">
          {/* Desktop horizontal connector line */}
          <div
            className="hidden lg:block absolute top-[28px] left-[40px] right-[40px] h-0.5 bg-[#DDD7C8] z-0"
            aria-hidden="true"
          >
            <div
              className="h-full bg-[#B86B14] transition-all duration-500"
              style={{
                width: `${((currentStep - 1) / (TIMELINE_STEPS.length - 1)) * 100}%`,
              }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 relative z-10">
            {TIMELINE_STEPS.map((item) => {
              const Icon = item.icon;
              const isCompleted = item.step < currentStep;
              const isCurrent = item.step === currentStep;
              const isSelected = item.step === selectedStep;

              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setSelectedStep(item.step)}
                  aria-current={isCurrent ? 'step' : undefined}
                  aria-pressed={isSelected}
                  className={`text-left rounded-[6px] p-5 sm:p-6 border transition-all flex flex-col justify-between gap-4 cursor-pointer focus:outline-hidden focus-visible:ring-2 focus-visible:ring-[#B86B14] focus-visible:ring-offset-2 ${
                    isCurrent
                      ? 'bg-[#E6EFE8] border-2 border-[#1E2B22] shadow-sm'
                      : isSelected
                      ? 'bg-[#F5F2EA] border-2 border-[#7A5328] shadow-xs'
                      : 'bg-[#F5F2EA] border-[#DDD7C8] hover:border-[#7A5328]/70'
                  }`}
                >
                  <div>
                    {/* Top row: Step circle + Status label */}
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <div
                        className={`w-9 h-9 rounded-[4px] flex items-center justify-center font-heading font-black text-sm shrink-0 border transition-colors ${
                          isCompleted
                            ? 'bg-[#2D4A37] border-[#2D4A37] text-white'
                            : isCurrent
                            ? 'bg-[#B86B14] border-[#B86B14] text-white shadow-xs'
                            : 'bg-[#FFFFFF] border-[#DDD7C8] text-[#1E2B22]'
                        }`}
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          item.step
                        )}
                      </div>

                      <span
                        className={`text-[10px] font-heading uppercase tracking-[0.12em] font-extrabold px-2.5 py-1 rounded-[3px] ${
                          isCompleted
                            ? 'bg-[#2D4A37]/15 text-[#2D4A37]'
                            : isCurrent
                            ? 'bg-[#1E2B22] text-white'
                            : 'bg-[#FFFFFF] text-[#6B675E] border border-[#DDD7C8]'
                        }`}
                      >
                        {isCompleted
                          ? 'Afgerond'
                          : isCurrent
                          ? `Nu bezig · ${item.timing}`
                          : item.timing}
                      </span>
                    </div>

                    {/* Title & Icon */}
                    <div className="flex items-start gap-2.5 mb-2">
                      <Icon
                        className={`w-4 h-4 shrink-0 mt-1 ${
                          isCurrent ? 'text-[#B86B14]' : 'text-[#7A5328]'
                        }`}
                      />
                      <h3 className="text-base font-heading font-extrabold text-[#1E2B22] leading-snug">
                        {item.title}
                      </h3>
                    </div>

                    <p className="text-xs text-[#4E5A51] font-body leading-relaxed">
                      {item.whatHappens}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#DDD7C8] text-[11px] text-[#1E2B22] font-body">
                    <span className="font-heading font-extrabold uppercase tracking-[0.1em] text-[#7A5328] block mb-1">
                      Jouw rol
                    </span>
                    <span className="text-[#4E5A51] leading-snug block">
                      {item.yourRole}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Action Strip for Selected Step */}
        <div className="mt-6 p-5 sm:p-6 rounded-[6px] bg-[#F5F2EA] border border-[#DDD7C8] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-[4px] bg-[#1E2B22] text-[#D8A866] flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-[0.14em] font-heading font-extrabold text-[#7A5328] block">
                Stap {activeDetail.step} · {activeDetail.timing} · {activeDetail.title}
              </span>
              <p className="text-xs sm:text-sm text-[#1E2B22] font-body mt-0.5 leading-relaxed">
                {activeDetail.step === 1
                  ? 'Je kunt vandaag al meedoen. Geef aan wat jij belangrijk vindt of zet een eigen idee op de kaart.'
                  : 'Wil je automatisch een berichtje krijgen zodra de volgende stap start of een bijeenkomst wordt gepland?'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {activeDetail.step === 1 ? (
              <>
                <a
                  href="#participatie"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-[3px] bg-[#B86B14] hover:bg-[#9D580E] text-white text-xs font-heading font-bold transition-colors shadow-xs"
                >
                  <span>Geef jouw mening</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
                {onOpenKaart && (
                  <button
                    type="button"
                    onClick={onOpenKaart}
                    className="inline-flex items-center gap-2 px-4 py-3 rounded-[3px] bg-[#FFFFFF] hover:bg-[#E6EFE8] text-[#1E2B22] border border-[#DDD7C8] text-xs font-heading font-bold transition-colors cursor-pointer"
                  >
                    <span>Zet idee op de kaart</span>
                  </button>
                )}
              </>
            ) : (
              onOpenNewsletter && (
                <button
                  type="button"
                  onClick={onOpenNewsletter}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-[3px] bg-[#B86B14] hover:bg-[#9D580E] text-white text-xs font-heading font-bold transition-colors shadow-xs cursor-pointer"
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span>Houd mij op de hoogte</span>
                </button>
              )
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
