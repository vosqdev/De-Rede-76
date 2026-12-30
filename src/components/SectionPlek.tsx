import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Map as MapIcon,
  Satellite,
  Eye,
  EyeOff,
  ZoomIn,
  ZoomOut,
  Compass,
  MapPin,
  Download,
  CheckCircle2,
  Edit3,
  Check,
  RotateCcw,
  Undo2,
  X,
  Plus,
  Store,
  Home,
  Trees,
  ArrowRight,
  Building2,
} from 'lucide-react';
import { store, calculatePolygonAreaHa, DEFAULT_PLANGEBIED_COORDS } from '../services/store';

type BaseMapType = 'osm' | 'satellite';

interface SectionPlekProps {
  onOpenInitiatiefnemer?: () => void;
}

export const SectionPlek: React.FC<SectionPlekProps> = ({ onOpenInitiatiefnemer }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const osmTileLayerRef = useRef<L.TileLayer | null>(null);
  const satTileLayerRef = useRef<L.TileLayer | null>(null);
  const plangebiedGroupRef = useRef<L.LayerGroup | null>(null);
  const plangebiedPolygonRef = useRef<L.Polygon | null>(null);
  const vertexMarkersGroupRef = useRef<L.LayerGroup | null>(null);

  const [baseMap, setBaseMap] = useState<BaseMapType>('osm');
  const [showPlangebied, setShowPlangebied] = useState<boolean>(true);
  const [isSystemAdmin, setIsSystemAdmin] = useState<boolean>(store.isSystemAdmin());
  const [downloadSuccess, setDownloadSuccess] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSavingPlangebied, setIsSavingPlangebied] = useState<boolean>(false);

  // Plangebied Coordinates & Drawing state
  const [savedCoords, setSavedCoords] = useState<[number, number][]>(store.getPlangebiedCoords());
  const [isDrawingMode, setIsDrawingMode] = useState<boolean>(false);
  const [activeCoords, setActiveCoords] = useState<[number, number][]>(store.getPlangebiedCoords());
  const [vertexSyncVersion, setVertexSyncVersion] = useState<number>(0);

  // Ref to access current drawing mode and activeCoords in Leaflet event listeners
  const isDrawingModeRef = useRef<boolean>(isDrawingMode);
  isDrawingModeRef.current = isDrawingMode;
  const activeCoordsRef = useRef<[number, number][]>(activeCoords);

  useEffect(() => {
    const unsub = store.subscribe(() => {
      setIsSystemAdmin(store.isSystemAdmin());
      const newSaved = store.getPlangebiedCoords();
      setSavedCoords(newSaved);
      if (!isDrawingModeRef.current) {
        setActiveCoords(newSaved);
        activeCoordsRef.current = newSaved;
      }
    });
    return () => unsub();
  }, []);

  const handleDownloadPlangebied = () => {
    const data = store.exportPlangebiedGeoJSON();
    store.downloadBlob(
      data,
      `plangebied_de_rede_76_78_dronten_${new Date().toISOString().slice(0, 10)}.geojson`,
      'application/geo+json;charset=utf-8;'
    );
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  // Exact kadastraal middelpunt De Rede 76-78 (Sectie A, percelen 3204 & 5693), tegenover De Meerpaal
  const centerLat = 52.52315;
  const centerLng = 5.71952;

  // Real-time calculated area in hectares
  const displayedCoords = isDrawingMode ? activeCoords : savedCoords;
  const currentAreaHa = calculatePolygonAreaHa(displayedCoords);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [centerLat, centerLng],
      zoom: 17,
      scrollWheelZoom: false,
      zoomControl: false,
    });
    mapInstanceRef.current = map;

    // 1. OpenStreetMap Tile Layer
    const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
      maxZoom: 19,
    });
    osmTileLayerRef.current = osmLayer;

    // 2. Satellite Tile Layer (Esri World Imagery)
    const satLayer = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics',
        maxZoom: 19,
      }
    );
    satTileLayerRef.current = satLayer;

    // Start with OSM
    osmLayer.addTo(map);

    // 3. Plangebied LayerGroup & Polygon
    const lgProject = L.layerGroup().addTo(map);
    plangebiedGroupRef.current = lgProject;

    const initialCoords = store.getPlangebiedCoords();
    const projectPolygon = L.polygon(initialCoords, {
      color: '#2D5A3D',
      weight: 3,
      dashArray: '6, 6',
      fillColor: '#3D5A45',
      fillOpacity: 0.25,
    });
    projectPolygon.addTo(lgProject);
    plangebiedPolygonRef.current = projectPolygon;

    // 4. LayerGroup for Vertex Markers during drawing/editing
    const vertexGroup = L.layerGroup().addTo(map);
    vertexMarkersGroupRef.current = vertexGroup;

    // Map click handler to add points when in drawing mode (polygon clicks bubble to map automatically)
    const handleMapClick = (e: L.LeafletMouseEvent) => {
      if (!isDrawingModeRef.current) return;
      const newPt: [number, number] = [
        Number(e.latlng.lat.toFixed(5)),
        Number(e.latlng.lng.toFixed(5)),
      ];
      setActiveCoords((prev) => {
        const next = [...prev, newPt];
        activeCoordsRef.current = next;
        return next;
      });
    };

    map.on('click', handleMapClick);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update polygon coordinates whenever displayedCoords changes
  useEffect(() => {
    if (plangebiedPolygonRef.current) {
      plangebiedPolygonRef.current.setLatLngs(displayedCoords);

      // In normal mode, bind rich popup with calculated hectares
      if (!isDrawingMode) {
        plangebiedPolygonRef.current.bindPopup(`
          <div style="font-family: inherit; padding: 4px;">
            <div style="display: inline-block; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: #2D5A3D; margin-bottom: 2px;">
              De Entree · Stadscentrum Suydersee
            </div>
            <h4 style="font-weight: 700; color: #1A1D1A; font-size: 14px; margin: 0 0 4px 0;">
              De Rede 76–78, Dronten (Sectie A, 3204 &amp; 5693)
            </h4>
            <p style="font-size: 12px; color: #4A4F49; line-height: 1.4; margin: 0 0 6px 0;">
              Perceeloppervlakte: <strong>ca. 1.171 m²</strong> (${currentAreaHa} ha).
              Herontwikkeling van kantoorpand (1964) naar 10–20 woningen boven een open, publieksgerichte plint (300–400 m²), tegenover De Meerpaal.
            </p>
            <div style="font-size: 11px; color: #736B63;">
              Status: Principeverzoek intaketafel (juni 2026) &amp; open participatie
            </div>
          </div>
        `);
      } else {
        plangebiedPolygonRef.current.unbindPopup();
      }
    }
  }, [displayedCoords, isDrawingMode, currentAreaHa]);

  // Handle vertex markers rendering when in drawing mode
  useEffect(() => {
    const vg = vertexMarkersGroupRef.current;
    if (!vg) return;

    vg.clearLayers();

    if (!isDrawingMode) return;

    activeCoords.forEach((coord, idx) => {
      const customIcon = L.divIcon({
        className: 'custom-vertex-marker',
        html: `
          <div style="
            width: 26px;
            height: 26px;
            background-color: #FBF9F5;
            color: #1A1D1A;
            border: 2.5px solid #2D5A3D;
            border-radius: 50%;
            font-size: 11px;
            font-weight: 800;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 3px 8px rgba(0,0,0,0.5);
            cursor: grab;
            user-select: none;
          ">
            ${idx + 1}
          </div>
        `,
        iconSize: [26, 26],
        iconAnchor: [13, 13],
      });

      const marker = L.marker(coord, {
        draggable: true,
        icon: customIcon,
        zIndexOffset: 1000,
      });

      // Draggable marker logic with live area & ref updates
      marker.on('drag', (e: L.LeafletEvent) => {
        const ll = (e.target as L.Marker).getLatLng();
        const updated = [...activeCoordsRef.current];
        updated[idx] = [Number(ll.lat.toFixed(5)), Number(ll.lng.toFixed(5))];
        activeCoordsRef.current = updated;
        if (plangebiedPolygonRef.current) {
          plangebiedPolygonRef.current.setLatLngs(updated);
        }
      });

      marker.on('dragend', (e: L.LeafletEvent) => {
        const ll = (e.target as L.Marker).getLatLng();
        setActiveCoords((prev) => {
          const next = [...prev];
          next[idx] = [Number(ll.lat.toFixed(5)), Number(ll.lng.toFixed(5))];
          activeCoordsRef.current = next;
          return next;
        });
      });

      vg.addLayer(marker);
    });
  }, [isDrawingMode, activeCoords.length, vertexSyncVersion]);

  // Handle basemap switching
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (baseMap === 'osm') {
      if (satTileLayerRef.current && map.hasLayer(satTileLayerRef.current)) {
        map.removeLayer(satTileLayerRef.current);
      }
      if (osmTileLayerRef.current && !map.hasLayer(osmTileLayerRef.current)) {
        osmTileLayerRef.current.addTo(map);
      }
      if (plangebiedPolygonRef.current) {
        plangebiedPolygonRef.current.setStyle({
          color: '#2D5A3D',
          weight: 3,
          dashArray: '6, 6',
          fillColor: '#3D5A45',
          fillOpacity: 0.28,
        });
      }
    } else {
      if (osmTileLayerRef.current && map.hasLayer(osmTileLayerRef.current)) {
        map.removeLayer(osmTileLayerRef.current);
      }
      if (satTileLayerRef.current && !map.hasLayer(satTileLayerRef.current)) {
        satTileLayerRef.current.addTo(map);
      }
      if (plangebiedPolygonRef.current) {
        plangebiedPolygonRef.current.setStyle({
          color: '#4ADE80',
          weight: 3.5,
          dashArray: '6, 6',
          fillColor: '#22C55E',
          fillOpacity: 0.32,
        });
      }
    }
  }, [baseMap]);

  // Handle Plangebied visibility toggle
  useEffect(() => {
    const map = mapInstanceRef.current;
    const lg = plangebiedGroupRef.current;
    if (!map || !lg) return;

    if (showPlangebied || isDrawingMode) {
      if (!map.hasLayer(lg)) {
        map.addLayer(lg);
      }
    } else {
      if (map.hasLayer(lg)) {
        map.removeLayer(lg);
      }
    }
  }, [showPlangebied, isDrawingMode]);

  const handleZoom = (delta: number) => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setZoom(mapInstanceRef.current.getZoom() + delta);
    }
  };

  const handleCenterPlangebied = () => {
    if (mapInstanceRef.current && plangebiedPolygonRef.current) {
      mapInstanceRef.current.fitBounds(plangebiedPolygonRef.current.getBounds(), {
        padding: [70, 70],
        maxZoom: 18,
      });
    } else if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([centerLat, centerLng], 17);
    }
  };

  // Drawing Actions for System Admin
  const handleStartDrawing = () => {
    const current = store.getPlangebiedCoords();
    setSaveError(null);
    setActiveCoords(current);
    activeCoordsRef.current = current;
    setVertexSyncVersion((v) => v + 1);
    setIsDrawingMode(true);
    setShowPlangebied(true);
  };

  const handleSaveDrawing = async () => {
    const coordsToSave = activeCoordsRef.current;
    if (coordsToSave.length < 3 || isSavingPlangebied) return;
    setIsSavingPlangebied(true);
    setSaveError(null);

    const result = await store.setPlangebiedCoords(coordsToSave);
    setIsSavingPlangebied(false);

    if (result.ok) {
      setSavedCoords(coordsToSave);
      setActiveCoords(coordsToSave);
      setIsDrawingMode(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } else {
      setSaveError(result.error || 'Opslaan van het plangebied in Firebase is mislukt.');
      setTimeout(() => setSaveError(null), 6000);
    }
  };

  const handleCancelDrawing = () => {
    setSaveError(null);
    setActiveCoords(savedCoords);
    activeCoordsRef.current = savedCoords;
    setIsDrawingMode(false);
  };

  const handleResetDefault = () => {
    const defaults = DEFAULT_PLANGEBIED_COORDS.map(([lat, lng]) => [lat, lng] as [number, number]);
    setActiveCoords(defaults);
    activeCoordsRef.current = defaults;
    setVertexSyncVersion((v) => v + 1);
  };

  const handleUndoLastPoint = () => {
    if (activeCoordsRef.current.length > 3) {
      setActiveCoords((prev) => {
        const next = prev.slice(0, -1);
        activeCoordsRef.current = next;
        return next;
      });
    }
  };

  return (
    <section id="de-plek" className="relative py-20 md:py-28 bg-[#F5F2EA] border-b border-[#DDD7C8]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Redactionele opening — uitnodigend, ruim en architectonisch */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start mb-12 md:mb-14">
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-5">
                <span className="h-[1.5px] w-7 bg-[#B86B14]" aria-hidden="true" />
                <span className="text-[11px] sm:text-xs uppercase tracking-[0.2em] font-heading font-extrabold text-[#7A5328]">
                  01 · Doel &amp; locatie De Rede 76–78
                </span>
              </div>

              <h2
                className="font-heading font-extrabold tracking-[-0.03em] text-[#1E2B22] leading-[1.06] text-balance"
                style={{ fontSize: 'clamp(2rem, 3.4vw, 2.85rem)' }}
              >
                Een nieuwe entree
                <br />
                <span className="text-[#2D4A37]">voor De Rede.</span>
              </h2>

              <p className="mt-5 text-[15px] text-[#4E5A51] font-body leading-relaxed max-w-md">
                Midden in Stadscentrum Suydersee, tegenover De Meerpaal en naast het Steenbergenplein, krijgt een verouderd kantoorpand uit 1964 een toekomstbestendige invulling — binnen bestaand stedelijk gebied, zonder beslag op nieuwe grond.
              </p>
            </div>

            {/* Architectonische kernfeiten */}
            <div className="mt-8 pt-6 border-t border-[#DDD7C8] grid grid-cols-2 gap-6">
              <div>
                <div className="text-[10px] uppercase tracking-[0.16em] font-heading font-bold text-[#7A5328] mb-1">
                  Locatie &amp; perceel
                </div>
                <div className="font-heading font-black text-lg sm:text-xl text-[#1E2B22] tracking-[-0.02em]">
                  De Rede 76–78
                </div>
                <div className="text-xs text-[#6B675E] mt-1 font-body">
                  8251 EX Dronten · ca. 1.171 m² (Sectie A, 3204 &amp; 5693)
                </div>
              </div>
              <div className="pl-5 border-l border-[#DDD7C8] flex flex-col justify-center">
                <div className="text-[10px] uppercase tracking-[0.16em] font-heading font-bold text-[#7A5328] mb-2">
                  Initiatiefnemer
                </div>
                <button
                  type="button"
                  onClick={() => onOpenInitiatiefnemer && onOpenInitiatiefnemer()}
                  id="plek-initiatiefnemer-btn"
                  className="group inline-flex items-center justify-between gap-2.5 w-full px-3.5 py-2.5 rounded-[4px] bg-[#1E2B22] hover:bg-[#B86B14] text-white text-xs font-heading font-bold transition-colors duration-200 cursor-pointer shadow-xs focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#B86B14] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F2EA]"
                >
                  <span className="inline-flex items-center gap-2 truncate">
                    <Building2 className="w-3.5 h-3.5 text-[#D8A866] group-hover:text-white transition-colors shrink-0" />
                    <span className="whitespace-nowrap">Circul8 Development</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#D8A866] group-hover:text-white transition-transform duration-200 group-hover:translate-x-0.5 shrink-0" />
                </button>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <a
                href="#denkrichtingen"
                className="group inline-flex items-center gap-2 text-xs sm:text-sm font-heading font-extrabold text-[#1E2B22] hover:text-[#B86B14] transition-colors"
              >
                <span>Ontdek de drie ontwikkelopties</span>
                <ArrowRight className="w-4 h-4 text-[#B86B14] transition-transform duration-200 group-hover:translate-x-1" />
              </a>
            </div>
          </div>

          {/* Premium redactioneel verhaalkader met 3 pijlers + directe PDF inzage */}
          <div className="lg:col-span-7">
            <div className="rounded-[8px] bg-[#FFFFFF] border border-[#DDD7C8] overflow-hidden shadow-[0_20px_50px_-30px_rgba(30,43,34,0.22)]">
              {/* Diepgroene signatuurbalk */}
              <div className="bg-[#1E2B22] px-6 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] uppercase tracking-[0.2em] font-heading font-extrabold text-[#D8A866]">
                  Waarom deze plek?
                </span>
                <span className="text-xs font-body text-[#E6EFE8]/85">
                  De Entree · Stadscentrum Suydersee
                </span>
              </div>

              <div className="p-6 sm:p-8 space-y-5">
                <p className="text-[15px] sm:text-[17px] text-[#1E2B22] font-body font-medium leading-[1.65]">
                  Het huidige kantoorpand uit 1964 (Notariskantoor Flevium) heeft een gesloten, <strong className="font-bold text-[#1E2B22]">‘koude’ plint</strong>. Met <strong className="font-bold text-[#1E2B22]">De Entree</strong> verkennen we een duurzame mixed-use herontwikkeling die De Rede verbindt met het kloppend hart van Dronten.
                </p>

                <p className="text-sm text-[#4E5A51] font-body leading-relaxed">
                  Het principeverzoek (juni 2026) wordt volgens het gemeentelijke <strong className="text-[#1E2B22]">“mits ja, maar”-principe</strong> besproken aan de intaketafel. Het programma is nog indicatief (10–20 woningen, ca. 1.200–1.500 m² bvo wonen en ca. 300–400 m² publieke plint) en wordt pas in het schetsontwerp uitgewerkt — precies daarom telt jouw inbreng nu mee.
                </p>

                {/* Drie kernpijlers */}
                <div className="pt-5 border-t border-[#EAE5D9] grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div className="space-y-2">
                    <div className="w-9 h-9 rounded-[6px] bg-[#F5F2EA] border border-[#E5DFD0] text-[#7A5328] flex items-center justify-center">
                      <Home className="w-4 h-4" />
                    </div>
                    <h3 className="text-xs font-heading font-extrabold uppercase tracking-[0.08em] text-[#1E2B22]">
                      10–20 Woningen
                    </h3>
                    <p className="text-xs text-[#59645C] font-body leading-relaxed">
                      Betaalbaar en middensegment voor starters, jongeren, doorstromers en ouderen (met lift &amp; buitenruimte).
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="w-9 h-9 rounded-[6px] bg-[#F5F2EA] border border-[#E5DFD0] text-[#7A5328] flex items-center justify-center">
                      <Store className="w-4 h-4" />
                    </div>
                    <h3 className="text-xs font-heading font-extrabold uppercase tracking-[0.08em] text-[#1E2B22]">
                      Levendige plint
                    </h3>
                    <p className="text-xs text-[#59645C] font-body leading-relaxed">
                      300–400 m² open begane grond (≥ 60% glas) voor horeca, dienstverlening, winkel of hotel-/stay-lobby.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="w-9 h-9 rounded-[6px] bg-[#F5F2EA] border border-[#E5DFD0] text-[#7A5328] flex items-center justify-center">
                      <Trees className="w-4 h-4" />
                    </div>
                    <h3 className="text-xs font-heading font-extrabold uppercase tracking-[0.08em] text-[#1E2B22]">
                      Groen &amp; duurzaam
                    </h3>
                    <p className="text-xs text-[#59645C] font-body leading-relaxed">
                      Aardgasvrij, groen dakterras, gevel- en terreingroen en slim dubbelgebruik van het Steenbergenplein.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Map Container & Interactive Controls */}
        <div className="relative rounded-[6px] overflow-hidden border border-[#DDD7C8] shadow-xs bg-[#EFECE3]">
          {/* Map canvas */}
          <div
            ref={mapContainerRef}
            className="w-full h-[520px] md:h-[600px] z-0"
            id="interactive-leaflet-plek-map"
          />

          {/* Top Left: Basemap selector & Plangebied toggle */}
          <div className="absolute top-4 left-4 right-4 sm:right-auto z-10 flex flex-wrap gap-2.5 max-w-xl">
            {/* Kaarttype Switcher (OpenStreetMap vs Satelliet) */}
            <div className="bg-[#1E2B22]/92 backdrop-blur-md p-1 rounded-[4px] text-xs text-white shadow-lg flex items-center gap-1 border border-white/10">
              <button
                type="button"
                onClick={() => setBaseMap('osm')}
                className={`px-3 py-1.5 rounded-[3px] text-xs font-heading font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  baseMap === 'osm'
                    ? 'bg-[#B86B14] text-white shadow-xs'
                    : 'text-[#DDD7C8] hover:text-white hover:bg-white/10'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" />
                <span>Stratenkaart</span>
              </button>

              <button
                type="button"
                onClick={() => setBaseMap('satellite')}
                className={`px-3 py-1.5 rounded-[3px] text-xs font-heading font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  baseMap === 'satellite'
                    ? 'bg-[#B86B14] text-white shadow-xs'
                    : 'text-[#DDD7C8] hover:text-white hover:bg-white/10'
                }`}
              >
                <Satellite className="w-3.5 h-3.5" />
                <span>Luchtfoto</span>
              </button>
            </div>

            {/* Plangebied Weergave Toggle */}
            <div className="bg-[#1E2B22]/92 backdrop-blur-md p-1 rounded-[4px] text-xs text-white shadow-lg flex items-center border border-white/10">
              <button
                type="button"
                onClick={() => setShowPlangebied(!showPlangebied)}
                className={`px-3 py-1.5 rounded-[3px] text-xs font-heading font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  showPlangebied || isDrawingMode
                    ? 'bg-[#2C4234] text-[#E6EFE8] border border-[#476853]'
                    : 'text-[#C2BDB2] hover:text-white hover:bg-white/10 border border-transparent'
                }`}
              >
                {showPlangebied || isDrawingMode ? (
                  <>
                    <Eye className="w-3.5 h-3.5 text-[#D8A866]" />
                    <span className="w-2 h-2 rounded-full bg-[#D8A866]" />
                    <span>Gebied zichtbaar</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>Gebied verborgen</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Systeembeheerder Tekenmodus Overlay Toolbar (Top Center/Right) */}
          {isDrawingMode && (
            <div className="absolute top-16 sm:top-4 left-4 right-4 sm:left-auto sm:right-16 z-20 bg-[#1E2B22]/96 backdrop-blur-md border border-[#476853] rounded-[6px] p-3.5 text-white shadow-2xl animate-fadeIn max-w-xl">
              <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-2.5 mb-2.5">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#D8A866] animate-pulse" />
                  <span className="text-xs font-heading font-extrabold text-white uppercase tracking-wider">
                    Plangebied Intekenen &amp; Bewerken
                  </span>
                </div>

                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-[3px] bg-[#2C4234] border border-[#476853]">
                  <span className="text-[11px] text-[#E6EFE8] font-mono-subtle">
                    Berekende oppervlakte:
                  </span>
                  <span className="text-sm font-bold text-white font-mono">
                    {currentAreaHa} ha
                  </span>
                </div>
              </div>

              <p className="text-[11px] text-[#DDD7C8] leading-relaxed mb-3">
                Klik op de kaart om een hoekpunt toe te voegen. Sleep de genummerde cirkels om de grenzen nauwkeurig aan te passen.
                ({activeCoords.length} hoekpunten • circa {Math.round(currentAreaHa * 10000).toLocaleString('nl-NL')} m²)
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleUndoLastPoint}
                    disabled={activeCoords.length <= 3}
                    className="px-2.5 py-1.5 rounded-[3px] text-xs bg-[#26352B] border border-white/15 text-[#DDD7C8] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
                    title="Verwijder het laatst toegevoegde punt"
                  >
                    <Undo2 className="w-3 h-3 text-[#E11D48]" />
                    <span>Punt wissen</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleResetDefault}
                    className="px-2.5 py-1.5 rounded-[3px] text-xs bg-[#26352B] border border-white/15 text-[#DDD7C8] hover:text-white flex items-center gap-1 cursor-pointer"
                    title="Herstel naar standaard contouren"
                  >
                    <RotateCcw className="w-3 h-3 text-[#D8A866]" />
                    <span>Standaard</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCancelDrawing}
                    className="px-3 py-1.5 rounded-[3px] text-xs bg-[#26352B] text-[#DDD7C8] hover:text-white transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Annuleren</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleSaveDrawing()}
                    disabled={isSavingPlangebied}
                    className="px-3.5 py-1.5 rounded-[3px] text-xs font-heading font-bold bg-[#B86B14] hover:bg-[#9D580E] disabled:opacity-60 text-white transition-colors flex items-center gap-1.5 shadow-md cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5 text-white" />
                    <span>{isSavingPlangebied ? 'Opslaan...' : `Opslaan (${currentAreaHa} ha)`}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Success Toast */}
          {saveSuccess && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 bg-[#1E2B22] border border-[#D8A866]/50 text-[#F5F2EA] px-4 py-2 rounded-[4px] text-xs flex items-center gap-2 shadow-xl animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 text-[#D8A866]" />
              <span className="font-medium">
                Nieuwe plangebiedcontour blijvend opgeslagen in Firebase ({currentAreaHa} hectare)!
              </span>
            </div>
          )}

          {/* Error Toast */}
          {saveError && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 bg-[#3B1818] border border-[#F87171]/60 text-white px-4 py-2.5 rounded-[4px] text-xs flex items-center gap-2 shadow-xl animate-fadeIn max-w-md">
              <X className="w-4 h-4 text-[#F87171] shrink-0" />
              <span className="font-medium">{saveError}</span>
            </div>
          )}

          {/* Map Navigation Controls (Top Right) */}
          <div className="absolute top-4 right-4 z-10 flex flex-col gap-1 bg-[#1E2B22]/92 backdrop-blur-md p-1 rounded-[4px] border border-white/10 shadow-md">
            <button
              onClick={() => handleZoom(1)}
              className="p-2 text-[#DDD7C8] hover:text-white hover:bg-white/10 rounded-[3px] transition-colors cursor-pointer"
              title="Inzoomen"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleZoom(-1)}
              className="p-2 text-[#DDD7C8] hover:text-white hover:bg-white/10 rounded-[3px] transition-colors cursor-pointer"
              title="Uitzoomen"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={handleCenterPlangebied}
              className="p-2 text-[#DDD7C8] hover:text-white hover:bg-white/10 rounded-[3px] transition-colors border-t border-white/10 cursor-pointer"
              title="Centreren op Plangebied"
            >
              <Compass className="w-4 h-4" />
            </button>
          </div>

          {/* Bottom Card: Clean Plangebied Info, Calculated Hectare & Admin Controls */}
          <div className="absolute bottom-4 left-4 right-4 z-10 bg-[#FFFFFF]/96 backdrop-blur-md p-3.5 sm:p-4 rounded-[4px] border border-[#DDD7C8] text-xs text-[#1E2B22] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
            <div className="flex items-center gap-3">
              <span
                className={`w-4 h-4 rounded-[2px] border border-dashed shrink-0 ${
                  showPlangebied || isDrawingMode
                    ? 'border-[#1E2B22] bg-[#E6EFE8]'
                    : 'border-gray-400 bg-transparent opacity-40'
                }`}
              />
              <div>
                <span className="font-heading font-bold text-[#1E2B22] mr-2">Locatie De Rede 76–78:</span>
                <span className="text-[#4E5A51]">
                  Perceel van <strong className="text-[#1E2B22]">ca. 1.171 m² ({currentAreaHa} ha)</strong> in Stadscentrum Suydersee, tegenover De Meerpaal en naast het Steenbergenplein
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              {/* Systeembeheerder Tekenknop */}
              {isSystemAdmin && !isDrawingMode && (
                <button
                  type="button"
                  onClick={handleStartDrawing}
                  className="px-3 py-1.5 rounded-[3px] text-[11px] font-heading font-bold text-white bg-[#1E2B22] hover:bg-[#2C4234] transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                  title="Teken of wijzig het plangebied op de kaart en bereken direct de hectares"
                >
                  <Edit3 className="w-3 h-3 text-[#D8A866]" />
                  <span>Plangebied intekenen ({currentAreaHa} ha)</span>
                </button>
              )}

              {/* Systeembeheerder GeoJSON Download */}
              {isSystemAdmin && (
                <button
                  type="button"
                  onClick={handleDownloadPlangebied}
                  className="px-3 py-1.5 rounded-[3px] text-[11px] font-heading font-bold text-white bg-[#B86B14] hover:bg-[#9D580E] transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                  title="Download actueel Plangebied als GIS-dataset (GeoJSON)"
                >
                  {downloadSuccess ? (
                    <>
                      <CheckCircle2 className="w-3 h-3 text-white" />
                      <span>Gedownload!</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-3 h-3 text-white" />
                      <span>Download Plangebied (GeoJSON)</span>
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={handleCenterPlangebied}
                className="px-3 py-1.5 rounded-[3px] text-[11px] font-heading font-bold text-[#1E2B22] bg-[#F5F2EA] hover:bg-[#E6EFE8] border border-[#DDD7C8] transition-colors flex items-center gap-1 cursor-pointer"
              >
                <MapPin className="w-3 h-3 text-[#7A5328]" />
                <span>Terug naar het gebied</span>
              </button>
            </div>
          </div>
        </div>

        {/* Vriendelijke 3-stappen uitleg strak onder de kaart */}
        <div className="mt-10 pt-10 border-t border-[#DDD7C8]">
          <div className="mb-6">
            <span className="text-[11px] uppercase tracking-[0.18em] font-heading font-extrabold text-[#7A5328] block mb-1.5">
              Zo werkt deze website
            </span>
            <h3 className="text-xl sm:text-2xl font-heading font-black text-[#1E2B22] tracking-[-0.02em]">
              Meedoen is heel simpel — in 3 korte stappen
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
            <div className="p-5 rounded-[6px] bg-[#FFFFFF] border border-[#DDD7C8]">
              <span className="font-heading text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#7A5328] block mb-2">
                Stap 1 · Kijk rond
              </span>
              <p className="text-[#4E5A51] leading-relaxed">
                Bekijk de kadastrale locatie aan De Rede 76–78 en lees het principeverzoek en het gemeentelijke intakeformulier.
              </p>
            </div>
            <div className="p-5 rounded-[6px] bg-[#FFFFFF] border border-[#DDD7C8]">
              <span className="font-heading text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#7A5328] block mb-2">
                Stap 2 · Kies wat jij belangrijk vindt
              </span>
              <p className="text-[#4E5A51] leading-relaxed">
                Geef aan welke woningen, plintfuncties, vergroening en aandachtspunten rond parkeren en bezonning het zwaarst wegen.
              </p>
            </div>
            <div className="p-5 rounded-[6px] bg-[#FFFFFF] border border-[#DDD7C8]">
              <span className="font-heading text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#7A5328] block mb-2">
                Stap 3 · Alles wordt meegenomen
              </span>
              <p className="text-[#4E5A51] leading-relaxed">
                Alle reacties worden gebundeld voor het schetsontwerp, het overleg met de gemeente Dronten (intaketafel) en de vervolgprocedure.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

