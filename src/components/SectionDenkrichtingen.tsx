import React, { useEffect, useState } from 'react';
import { Building2, Layers, Trees, Maximize2, X, CheckCircle2 } from 'lucide-react';
import { store } from '../services/store';
import { submitNetlifyForm } from '../services/netlifyForms';

interface Denkrichting {
  id: string;
  letter: string;
  title: string;
  subtitle: string;
  description: string;
  characteristics: string[];
  spatialFocus: string;
  landscapeRatio: string;
  icon: React.ElementType;
  accentBg: string;
  imageUrl: string;
  imageAlt: string;
}

const DENKRICHTINGEN: Denkrichting[] = [
  {
    id: 'optie-1',
    letter: '1',
    title: 'VERBOUW & TRANSFORMATIE',
    subtitle: 'Behoud constructie (1964) met open plint en ca. 10–12 appartementen',
    description:
      'Hergebruik en grondige verduurzaming van het bestaande pand aan De Rede 76–78 binnen het vigerende omgevingsplan (wonen op 1e en 2e verdieping, tot 10 m hoog). De gesloten begane grond wordt geopend tot een transparante, levendige plint.',
    characteristics: [
      'Behoud en verduurzaming van het bestaande casco (bouwjaar 1964, aardgasvrij)',
      'Circa 10–12 compacte appartementen op 1e en 2e verdieping (starters & ouderen)',
      'Open, publieksgerichte plint (ca. 300 m², ≥ 60% glas) voor diensten, winkel of horeca',
      'Sluit nauw aan op het vigerende Centrumplan Dronten (korte doorlooptijd)',
    ],
    spatialFocus: 'Hergebruik pand 1964 · 10–12 woningen · Open plint',
    landscapeRatio: 'Binnen bestaand volume',
    icon: Building2,
    accentBg: 'from-[#2D4533] to-[#1C2C20]',
    imageUrl: '/assets/de-rede/bestaand-pand.jpg',
    imageAlt: 'Bestaande bebouwing De Rede 76-78 uit 1964 in Stadscentrum Suydersee Dronten',
  },
  {
    id: 'optie-2',
    letter: '2',
    title: 'NIEUWBOUW / OPTOPPING (4 LAGEN)',
    subtitle: '12–20 gevarieerde woningen, groen dakterras & 300–400 m² publieke plint',
    description:
      'Een eigentijdse, duurzame entree van circa 4 lagen (begane grond + 3 woonlagen tot max. 15 m), met terugliggende bovenste laag voor bezonning en privacy van belendingen. Meer ruimte voor een gevarieerd betaalbaar en middensegment woonprogramma (30-30-40).',
    characteristics: [
      '12–20 appartementen (ca. 49–90 m² gbo): starters, doorstromers & nultredenwoningen',
      'Balkon of loggia per woning én een collectief, groen dakterras met lift en eigen entree',
      '300–400 m² actieve plint (vrije hoogte ≥ 3,5 m) met luifel/overstek aan De Rede',
      'Terugliggende bovenlaag (setback), PV op dak, warmtepomp en inpandig fietsparkeren',
    ],
    spatialFocus: '4 lagen (setback) · 12–20 woningen · Groen dakterras',
    landscapeRatio: 'Kwaliteitsslag & variatie',
    icon: Layers,
    accentBg: 'from-[#3A3832] to-[#24221E]',
    imageUrl: '/assets/de-rede/entree-render.jpg',
    imageAlt: 'Sfeerimpressie De Entree — De Rede 76-78 Dronten met open transparante plint en 4 bouwlagen',
  },
  {
    id: 'optie-3',
    letter: '3',
    title: 'INTEGRALE GEBIEDSAANPAK DE ENTREE',
    subtitle: 'Samenhang De Rede 76–78, directe omgeving & Steenbergenplein',
    description:
      'Een bredere gebiedsaanpak op basis van een ruimtelijk raamwerk waarin De Rede 76–78, aangrenzende panden en het parkeerterrein Steenbergenplein (65 pp) in samenhang worden vergroend en versterkt — inclusief ruimte voor een hotel- of short-stay-functie.',
    characteristics: [
      'Combineert De Entree met vergroening, bomen en verblijfskwaliteit richting Meerpaalplein',
      'Slim dubbelgebruik van parkeerterrein Steenbergenplein (gem. 45 van 65 plekken bezet)',
      'Ruimte voor een hotel-/stay-lobby en bijzondere woonvormen (wens gemeente Dronten)',
      'Flexibel ruimtelijk raamwerk en spelregelkaart voor samenhang met aangrenzende eigenaren',
    ],
    spatialFocus: 'Raamwerk De Rede · Vergroening · Parkeren & Hotel/Stay',
    landscapeRatio: 'Integraal & toekomstgericht',
    icon: Trees,
    accentBg: 'from-[#3D2D38] to-[#251B22]',
    imageUrl: '/assets/de-rede/inspiratie-groen.jpg',
    imageAlt: 'Inspiratiebeeld vergroening, bomen, klimaatadaptatie en levendige verblijfsstraat in het centrum',
  },
];

export const SectionDenkrichtingen: React.FC = () => {
  const [activeCard, setActiveCard] = useState<number>(1);
  const [lightboxImage, setLightboxImage] = useState<{ url: string; alt: string; title: string } | null>(null);
  const [votedOption, setVotedOption] = useState<string | null>(() => {
    const existing = store.getResponses().find(
      (r) => r.type === 'variant_preference' && r.participantId === store.getParticipant().id
    );
    return existing?.selectedKeys?.[0] || null;
  });

  useEffect(() => {
    const unsub = store.subscribe(() => {
      const existing = store.getResponses().find(
        (r) => r.type === 'variant_preference' && r.participantId === store.getParticipant().id
      );
      if (existing?.selectedKeys?.[0]) {
        setVotedOption(existing.selectedKeys[0]);
      }
    });
    return () => unsub();
  }, []);

  const handleVoteOption = (e: React.MouseEvent, optionId: string) => {
    e.stopPropagation();
    if (votedOption) return;
    store.addResponse({
      participantId: store.getParticipant().id,
      type: 'variant_preference',
      selectedKeys: [optionId],
    });
    const matched = DENKRICHTINGEN.find((d) => d.id === optionId);
    void submitNetlifyForm('optie-voorkeur', {
      gekozenOptie: matched ? `Optie ${matched.letter}: ${matched.title}` : optionId,
    });
    setVotedOption(optionId);
  };

  return (
    <section id="denkrichtingen" className="py-20 md:py-28 bg-[#FFFFFF] border-b border-[#DDD7C8] overflow-hidden">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Polderzicht Editorial Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 md:mb-14">
          <span className="text-[11px] sm:text-xs uppercase tracking-[0.18em] font-heading font-extrabold text-[#7A5328] block mb-4">
            04 · Drie opties voor De Rede 76–78
          </span>
          <h2
            className="font-heading font-extrabold tracking-[-0.025em] text-[#1E2B22] leading-[1.1]"
            style={{ fontSize: 'clamp(1.75rem, 3.1vw, 2.6rem)' }}
          >
            Drie richtingen voor De Entree van De Rede.
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#4E5A51] font-body leading-relaxed">
            In het principeverzoek en het intakeformulier wordt bewust nog niet vooruitgelopen op één vast bouwplan. Samen met de gemeente en de omgeving verkennen we drie richtingen: verbouw/transformatie, gedeeltelijke sloop-nieuwbouw of optopping (4 lagen), of een integrale gebiedsaanpak rond De Entree en het Steenbergenplein.
          </p>
        </div>

        {/* 12-Column Responsive Cards Container */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-7">
          {DENKRICHTINGEN.map((richting, index) => {
            const Icon = richting.icon;
            const isSelected = activeCard === index;

            return (
              <div
                key={richting.id}
                role="button"
                tabIndex={0}
                onClick={() => setActiveCard(index)}
                onKeyDown={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    setActiveCard(index);
                  }
                }}
                className={`group cursor-pointer rounded-[6px] p-6 sm:p-7 transition-all duration-200 flex flex-col justify-between border focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#B86B14] ${
                  isSelected
                    ? 'bg-[#1E2B22] text-[#F5F2EA] border-[#1E2B22] shadow-xl'
                    : 'bg-[#F5F2EA] text-[#1E2B22] border-[#DDD7C8] hover:border-[#7A5328]/60 hover:shadow-sm'
                }`}
              >
                <div>
                  {/* Top Header */}
                  <div className={`flex items-center justify-between pb-4 mb-5 border-b ${isSelected ? 'border-white/12' : 'border-[#DDD7C8]'}`}>
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`text-[11px] font-heading px-2.5 py-1 rounded-[3px] uppercase font-extrabold tracking-[0.12em] ${
                          isSelected
                            ? 'bg-[#B86B14] text-white'
                            : 'bg-[#FFFFFF] text-[#7A5328] border border-[#DDD7C8]'
                        }`}
                      >
                        Optie {richting.letter}
                      </span>
                      <Icon className={`w-4 h-4 ${isSelected ? 'text-[#D8A866]' : 'text-[#7A5328]'}`} />
                    </div>
                  </div>

                  {/* Title & Subtitle — fixed desktop heights so all 3 cards align horizontally */}
                  <h3
                    className={`text-xl sm:text-[22px] font-heading font-black tracking-[-0.02em] leading-[1.18] mb-2.5 lg:min-h-[3.25rem] ${
                      isSelected ? 'text-white' : 'text-[#1E2B22]'
                    }`}
                  >
                    {richting.title}
                  </h3>
                  <p
                    className={`text-xs sm:text-sm font-medium mb-5 leading-snug lg:min-h-[2.6rem] ${
                      isSelected ? 'text-[#DDD7C8]' : 'text-[#4E5A51]'
                    }`}
                  >
                    {richting.subtitle}
                  </p>

                  {/* Visual Image with zoom trigger */}
                  <div
                    className={`relative h-48 rounded-[4px] mb-5 overflow-hidden border ${
                      isSelected ? 'border-white/15' : 'border-[#DDD7C8]'
                    }`}
                  >
                    <img
                      src={richting.imageUrl}
                      alt={richting.imageAlt}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLightboxImage({
                          url: richting.imageUrl,
                          alt: richting.imageAlt,
                          title: `Optie ${richting.letter}: ${richting.title}`,
                        });
                      }}
                      className="absolute top-2.5 right-2.5 z-10 p-1.5 rounded-[3px] bg-black/55 hover:bg-black/80 text-white border border-white/20 transition-colors cursor-pointer"
                      title="Bekijk afbeelding op groot formaat"
                      aria-label={`Vergroot afbeelding voor Optie ${richting.letter}`}
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </button>

                    <div className="absolute bottom-0 inset-x-0 p-3 z-10">
                      <span className="text-[11px] sm:text-xs font-heading font-bold text-white tracking-wide block drop-shadow-xs leading-snug">
                        {richting.spatialFocus}
                      </span>
                    </div>
                  </div>

                  {/* Body text — equalized length & desktop min-height so bullet headers align */}
                  <p
                    className={`text-xs sm:text-sm font-body leading-relaxed mb-6 lg:min-h-[8.25rem] ${
                      isSelected ? 'text-[#DDD7C8]' : 'text-[#4E5A51]'
                    }`}
                  >
                    {richting.description}
                  </p>

                  {/* Key Characteristics */}
                  <div className="space-y-2.5">
                    <span className={`text-[11px] uppercase tracking-[0.14em] font-heading block font-extrabold ${isSelected ? 'text-[#D8A866]' : 'text-[#7A5328]'}`}>
                      Wat betekent dit?
                    </span>
                    {richting.characteristics.map((c, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs leading-snug">
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 mt-1.5 ${isSelected ? 'bg-[#D8A866]' : 'bg-[#B86B14]'}`} />
                        <span className={isSelected ? 'text-[#F5F2EA]' : 'text-[#1E2B22]'}>{c}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Stemknop voor deze optie */}
                <div className={`mt-6 pt-4 border-t ${isSelected ? 'border-white/12' : 'border-[#DDD7C8]'}`}>
                  {votedOption === richting.id ? (
                    <div className={`w-full py-2.5 px-3 rounded-[3px] text-xs font-heading font-bold flex items-center justify-center gap-1.5 ${
                      isSelected ? 'bg-[#2D4A37] text-white' : 'bg-[#E6EFE8] text-[#1E2B22]'
                    }`}>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Jouw voorkeur is opgeslagen</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={Boolean(votedOption)}
                      onClick={(e) => handleVoteOption(e, richting.id)}
                      className={`w-full py-2.5 px-3 rounded-[3px] text-xs font-heading font-bold transition-colors ${
                        votedOption
                          ? isSelected
                            ? 'bg-white/10 text-white/40 cursor-not-allowed'
                            : 'bg-[#E5E0D4] text-[#8C877E] cursor-not-allowed'
                          : isSelected
                          ? 'bg-[#B86B14] hover:bg-[#9D580E] text-white cursor-pointer'
                          : 'bg-[#1E2B22] hover:bg-[#B86B14] text-white cursor-pointer'
                      }`}
                    >
                      {votedOption ? 'Je hebt al gestemd' : `Kies Optie ${richting.letter} als voorkeur`}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Image Lightbox Modal */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxImage(null)}
          role="dialog"
          aria-modal="true"
          aria-label={lightboxImage.title}
        >
          <div
            className="relative max-w-5xl w-full bg-[#18231B] border border-white/15 rounded-[6px] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 text-white">
              <span className="text-xs sm:text-sm font-heading font-bold tracking-wide">
                {lightboxImage.title}
              </span>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                className="p-1.5 rounded-[3px] text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Sluit vergroting"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-[#0F1611] max-h-[82vh] overflow-auto flex items-center justify-center p-2">
              <img
                src={lightboxImage.url}
                alt={lightboxImage.alt}
                className="max-w-full max-h-[78vh] object-contain rounded-[3px]"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
