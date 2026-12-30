import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface FAQItem {
  q: string;
  a: string;
}

const FAQ_LIST: FAQItem[] = [
  {
    q: 'Wat zijn de plannen voor De Rede 76–78 (“De Entree”)?',
    a: 'Circul8 Development BV verkent de herontwikkeling van het verouderde kantoorpand uit 1964 (huidig notariskantoor Flevium) aan De Rede 76–78 in Stadscentrum Suydersee. Het voorstel is een gemengd (“mixed-use”) gebouw met indicatief 10 tot 20 woningen op de verdiepingen en een open, publieksgerichte plint van circa 300–400 m² op de begane grond.',
  },
  {
    q: 'Voor wie worden de nieuwe woningen gebouwd?',
    a: 'Het woonprogramma (ca. 1.200–1.500 m² bvo, woninggroottes ca. 49–90 m² gbo) richt zich op het betaalbare en middensegment (richting 30-30-40). Er is aandacht voor compacte appartementen voor starters en jongeren én levensloopbestendige nultredenwoningen met lift voor ouderen die naar het centrum willen doorstromen. Voor het betaalbare en sociale segment wordt samenwerking met corporatie OFW en/of een belegger verkend.',
  },
  {
    q: 'Wat komt er in de begane grond (de plint)?',
    a: 'De gesloten, “koude” kantoorgevel maakt plaats voor een open, transparante plint (minimaal 60% glas en ≥ 3,5 m vrije hoogte) met entrees aan De Rede. Denk aan kleinschalige horeca met terras, commerciële dienstverlening, detailhandel, leisure of een lobby voor een hotel-/short-stayfunctie — een functie waar de gemeente Dronten nadrukkelijk behoefte aan heeft.',
  },
  {
    q: 'Hoe zit het met bouwhoogte, privacy en bezonning voor omwonenden?',
    a: 'Het vigerende omgevingsplan (Centrumplan Dronten) staat 10 m hoogte toe met vrijstelling tot 15 m (zone-2 deel max. 7 m) en wonen op de 1e en 2e verdieping. Het concept verkent circa 4 bouwlagen (begane grond + 3 woonlagen) waarbij de bovenste laag terugliggend (setback) wordt ontworpen om lichtinval, bezonning en privacy van aangrenzende appartementen boven Scapino en de omgeving te borgen. Een officieel bezonningsonderzoek maakt deel uit van de vervolgfase (2026–2027).',
  },
  {
    q: 'Is er voldoende parkeergelegenheid in de omgeving?',
    a: 'Direct naast de locatie ligt het gemeentelijke parkeerterrein Steenbergenplein met 65 parkeerplaatsen; uit observaties blijkt dat hier in een werkweek gemiddeld 45 plekken bezet zijn. Het voorstel houdt logistiek en fietsparkeren inpandig of uit het zicht, benut de restcapaciteit en koppelt parkeren aan een toekomstgericht EV- en deelmobiliteitsconcept. Een formeel parkeeronderzoek wordt in 2026–2027 uitgevoerd.',
  },
  {
    q: 'Wat betekent het “mits ja, maar”-principe en wat gebeurt er met mijn inbreng?',
    a: 'Omdat de gemeente nog werkt aan de definitieve toekomstvisie voor het centrumgebied, is het principeverzoek in juni 2026 op verzoek van de gemeente ingediend volgens het “mits ja, maar”-principe. Er ligt nog geen definitief ontwerp of besluit vast: alle stemmen, voorkeuren en kaartideeën worden gebundeld in een openbaar participatieverslag en meegenomen richting het schetsontwerp, de intaketafel en de verdere gemeentelijke besluitvorming.',
  },
];

export const SectionFAQ: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  return (
    <section id="faq" className="py-20 md:py-28 bg-[#F5F2EA] border-b border-[#DDD7C8]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-10">
          <span className="text-[11px] sm:text-xs uppercase tracking-[0.18em] font-heading font-extrabold text-[#7A5328] block mb-4">
            08 · Veelgestelde vragen
          </span>
          <h2
            className="font-heading font-extrabold tracking-[-0.025em] text-[#1E2B22] leading-[1.1]"
            style={{ fontSize: 'clamp(1.7rem, 3vw, 2.45rem)' }}
          >
            Eerlijke antwoorden op je vragen.
          </h2>
          <p className="text-sm sm:text-base text-[#4E5A51] font-body mt-4 leading-relaxed">
            Heb je twijfels of wil je gewoon weten hoe het werkt? Hieronder geven we kort en helder antwoord.
          </p>
        </div>

        <div className="max-w-4xl space-y-3">
          {FAQ_LIST.map((item, index) => {
            const isOpen = openFaq === index;

            return (
              <div
                key={index}
                className={`border rounded-[6px] bg-[#FFFFFF] overflow-hidden transition-all ${
                  isOpen ? 'border-[#7A5328]/70 shadow-xs' : 'border-[#DDD7C8]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(index)}
                  className="w-full px-6 py-4 sm:py-5 text-left flex items-center justify-between gap-4 font-heading font-extrabold text-[#1E2B22] text-base hover:text-[#B86B14] transition-colors cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 transition-transform duration-300 text-[#6B675E] ${
                      isOpen ? 'rotate-180 text-[#B86B14]' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-6 pb-6 text-sm text-[#4E5A51] font-body leading-relaxed border-t border-[#DDD7C8]/70 pt-4">
                    <p>{item.a}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
