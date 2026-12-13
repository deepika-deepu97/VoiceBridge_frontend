import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  Backpack,
  Check,
  Crown,
  Eye,
  Glasses,
  GraduationCap,
  HardHat,
  Headphones,
  Palette,
  RotateCcw,
  Save,
  Shield,
  Shirt,
  Sparkles,
  Tag,
  Watch,
  X,
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import {
  ACCESSORY_OPTIONS,
  CUSTOMIZATION_CATEGORIES,
  DEFAULT_BOT_CUSTOMIZATION,
  EYEWEAR_OPTIONS,
  HEADWEAR_OPTIONS,
  OUTFIT_OPTIONS,
  SKIN_COLOR_OPTIONS,
} from '../../data/botCustomizationOptions';
import {
  BotAccessoryId,
  BotCustomization,
  BotCustomizationCategory,
  BotEyewearId,
  BotHeadwearId,
  BotOutfitId,
} from '../../types/botCustomization';
import { MascotState } from './mascotTypes';
import { VoiceBridgeMascot } from './VoiceBridgeMascot';

const CATEGORY_ICONS: Record<BotCustomizationCategory, React.ComponentType<{ className?: string }>> = {
  skin: Palette,
  outfit: Shirt,
  eyewear: Glasses,
  headwear: Crown,
  accessories: Sparkles,
};

const renderEyewearPreview = (id: BotEyewearId, frameColor: string, lensColor: string) => {
  if (id === 'none') {
    return (
      <div className="w-11 h-8 rounded-lg border border-dashed border-slate-600 flex items-center justify-center text-slate-400">
        <X className="w-4 h-4" />
      </div>
    );
  }
  if (id === 'futuristic-goggles' || id === 'cyber-visor') {
    return (
      <svg viewBox="0 0 48 28" className="w-12 h-8" aria-hidden="true">
        <rect
          x="4"
          y="7"
          width="40"
          height="14"
          rx="6"
          fill={lensColor}
          fillOpacity="0.65"
          stroke={frameColor}
          strokeWidth="2.5"
        />
        <line
          x1="10"
          y1="12"
          x2="22"
          y2="12"
          stroke="#ffffff"
          strokeOpacity="0.65"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 28" className="w-12 h-8" aria-hidden="true">
      <circle
        cx="14"
        cy="14"
        r="8"
        fill={lensColor}
        fillOpacity="0.6"
        stroke={frameColor}
        strokeWidth="2.4"
      />
      <circle
        cx="34"
        cy="14"
        r="8"
        fill={lensColor}
        fillOpacity="0.6"
        stroke={frameColor}
        strokeWidth="2.4"
      />
      <path
        d="M22 13 C23.5 10.5, 24.5 10.5, 26 13"
        stroke={frameColor}
        strokeWidth="2.2"
        fill="none"
      />
    </svg>
  );
};

const renderHeadwearIcon = (id: BotHeadwearId) => {
  switch (id) {
    case 'none':
      return X;
    case 'graduation-cap':
      return GraduationCap;
    case 'space-helmet':
      return HardHat;
    case 'party-hat':
      return Sparkles;
    default:
      return Crown;
  }
};

const renderAccessoryIcon = (id: BotAccessoryId) => {
  switch (id) {
    case 'headphones':
      return Headphones;
    case 'backpack':
      return Backpack;
    case 'chest-badge':
      return Award;
    case 'wrist-accessories':
      return Watch;
    case 'bow-tie':
      return Tag;
    case 'neck-scarf':
      return Shield;
  }
};

export const BotCustomizationStudio: React.FC = () => {
  const {
    isBotStudioOpen,
    botCustomization,
    closeBotStudio,
    applyBotCustomization,
    saveBotCustomization,
    resetBotCustomization,
  } = useAppState();

  const [draft, setDraft] = useState<BotCustomization>(botCustomization);
  const [activeCategory, setActiveCategory] = useState<BotCustomizationCategory>('skin');
  const [previewState, setPreviewState] = useState<MascotState>('idle');
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const wasOpenRef = useRef(false);
  const optionsPanelRef = useRef<HTMLDivElement | null>(null);
  const statusTimerRef = useRef<number | null>(null);

  // Initialize draft ONLY when studio opens (never clobber user edits on Apply)
  useEffect(() => {
    if (isBotStudioOpen && !wasOpenRef.current) {
      setDraft(botCustomization);
      setStatusNote(null);
      setPreviewState('success');
      const timer = window.setTimeout(() => setPreviewState('idle'), 1300);
      wasOpenRef.current = true;
      return () => window.clearTimeout(timer);
    }
    if (!isBotStudioOpen) {
      wasOpenRef.current = false;
    }
  }, [isBotStudioOpen, botCustomization]);

  // Reset options scroll position when switching categories
  useEffect(() => {
    if (optionsPanelRef.current) {
      optionsPanelRef.current.scrollTop = 0;
    }
  }, [activeCategory]);

  // Escape key closes studio cleanly
  useEffect(() => {
    if (!isBotStudioOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeBotStudio();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isBotStudioOpen, closeBotStudio]);

  useEffect(() => {
    return () => {
      if (statusTimerRef.current) window.clearTimeout(statusTimerRef.current);
    };
  }, []);

  if (!isBotStudioOpen) return null;

  const flashStatus = (msg: string) => {
    setStatusNote(msg);
    if (statusTimerRef.current) window.clearTimeout(statusTimerRef.current);
    statusTimerRef.current = window.setTimeout(() => setStatusNote(null), 2600);
  };

  const toggleAccessory = (id: BotAccessoryId) => {
    setDraft((prev) => {
      const exists = prev.accessories.includes(id);
      return {
        ...prev,
        accessories: exists
          ? prev.accessories.filter((item) => item !== id)
          : [...prev.accessories, id],
      };
    });
  };

  const handleReset = () => {
    const restored = resetBotCustomization();
    setDraft({ ...DEFAULT_BOT_CUSTOMIZATION, ...restored });
    setPreviewState('idle');
    flashStatus('Restored original VoiceBridge robot');
  };

  const handleApply = () => {
    applyBotCustomization(draft);
    setPreviewState('success');
    flashStatus('Applied live to your VoiceBridge companion');
  };

  const handleSave = () => {
    saveBotCustomization(draft);
  };

  const activeOutfitObj = OUTFIT_OPTIONS.find((o) => o.id === draft.outfit) ?? OUTFIT_OPTIONS[0];
  const activeSkinObj =
    SKIN_COLOR_OPTIONS.find((s) => s.id === draft.skinColor) ?? SKIN_COLOR_OPTIONS[0];
  const activeEyewearObj =
    EYEWEAR_OPTIONS.find((e) => e.id === draft.eyewear) ?? EYEWEAR_OPTIONS[0];
  const activeHeadwearObj =
    HEADWEAR_OPTIONS.find((h) => h.id === draft.headwear) ?? HEADWEAR_OPTIONS[0];

  const equippedCount =
    (draft.outfit !== 'none' ? 1 : 0) +
    (draft.eyewear !== 'none' ? 1 : 0) +
    (draft.headwear !== 'none' ? 1 : 0) +
    draft.accessories.length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="bot-studio-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-5 bg-[#040712]/90"
    >
      <div className="relative w-full max-w-6xl h-[94vh] md:h-[90vh] md:max-h-[760px] flex flex-col rounded-3xl border border-violet-500/35 bg-[#080C18] text-slate-100 shadow-2xl overflow-hidden">
        {/* Top Header + Category Navigation */}
        <header className="px-4 sm:px-6 pt-3.5 pb-3 border-b border-slate-800/90 bg-[#0B1022] space-y-2.5 shrink-0">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-5 h-5 text-cyan-400 shrink-0" aria-hidden="true" />
                <h2
                  id="bot-studio-title"
                  className="font-display text-base sm:text-xl font-bold text-white truncate"
                >
                  VoiceBridge Bot Studio
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5 truncate">
                Personalize skin, goggles, clothes, caps, and accessories in real time
              </p>
            </div>

            <button
              type="button"
              onClick={closeBotStudio}
              aria-label="Close customization studio"
              className="p-2 rounded-xl border border-slate-700/80 bg-[#11172E] hover:bg-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Top Category Navigation */}
          <nav
            aria-label="Customization Categories"
            className="flex items-center gap-1.5 overflow-x-auto pb-0.5"
          >
            {CUSTOMIZATION_CATEGORIES.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.id];
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={isActive}
                  data-category-tab={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    isActive
                      ? 'bg-violet-600/30 border-cyan-400/70 text-white shadow-sm'
                      : 'bg-[#10172C] border-slate-800 text-slate-300 hover:text-white hover:border-slate-700'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`}
                    aria-hidden="true"
                  />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </nav>
        </header>

        {/* Main Studio Body: Side-by-side at md+ (768px+), stacked compact on mobile */}
        <div className="flex-1 min-h-0 flex flex-col md:grid md:grid-cols-12 md:grid-rows-[minmax(0,1fr)] overflow-hidden">
          {/* Left: Live Interactive 3D Robot Preview */}
          <div className="md:col-span-5 shrink-0 md:h-full relative flex flex-col items-center justify-between px-3 py-2.5 sm:px-4 sm:py-4 bg-[radial-gradient(circle_at_center,rgba(124,58,237,0.16),rgba(34,211,238,0.08)_44%,transparent_72%)] border-b md:border-b-0 md:border-r border-slate-800/80">
            <div className="w-full flex items-center justify-between gap-2 text-[11px] sm:text-xs text-slate-400 px-1">
              <span className="truncate font-medium text-slate-300">
                {activeSkinObj.label} · {activeOutfitObj.label}
              </span>
              <span className="hidden sm:inline shrink-0">Drag to spin 360°</span>
            </div>

            <div className="flex-1 min-h-0 w-full flex items-center justify-center">
              <VoiceBridgeMascot
                size="studio"
                state={previewState}
                customization={draft}
                waveOnMount={true}
                allowDragRotate={true}
                className="mx-auto"
              />
            </div>

            {/* Live Animation Tester Strip */}
            <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-1.5 pt-1">
              {(
                [
                  { id: 'idle', label: 'Idle' },
                  { id: 'success', label: 'Wave' },
                  { id: 'listening', label: 'Listen' },
                  { id: 'thinking', label: 'Think' },
                  { id: 'speaking', label: 'Speak' },
                ] as { id: MascotState; label: string }[]
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setPreviewState(mode.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    previewState === mode.id
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40'
                      : 'bg-[#11172E] text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right: Customization Options Panel (Scrollable, Immediately Visible) */}
          <div
            ref={optionsPanelRef}
            className="flex-1 min-h-0 md:col-span-7 md:h-full p-4 sm:p-5 overflow-y-auto space-y-5 bg-[#0A0F1F]"
          >
            {/* A. Skin / Body Color */}
            {activeCategory === 'skin' && (
              <section aria-label="Skin Color Options" className="space-y-3.5">
                <div>
                  <h3 className="font-display text-base font-bold text-white">
                    Skin &amp; Body Finish
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                    Select a glossy finish for your companion&apos;s head, body, arms, and feet.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {SKIN_COLOR_OPTIONS.map((skin) => {
                    const selected = draft.skinColor === skin.id;
                    return (
                      <button
                        key={skin.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setDraft((prev) => ({ ...prev, skinColor: skin.id }))}
                        className={`flex items-center gap-3 p-2.5 sm:p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                          selected
                            ? 'bg-violet-600/25 border-cyan-400/80 shadow-md ring-1 ring-cyan-400/40'
                            : 'bg-[#10172B] border-slate-800 hover:border-slate-700 hover:bg-[#141D36]'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="w-9 h-9 rounded-full shrink-0 border border-white/25 shadow-inner flex items-center justify-center"
                          style={{ background: skin.swatchGradient }}
                        >
                          {selected && (
                            <Check
                              className={`w-4 h-4 ${
                                skin.id === 'midnight-black' ? 'text-cyan-300' : 'text-slate-900'
                              }`}
                            />
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-white truncate">{skin.label}</p>
                          <p className="text-[11px] text-slate-400 truncate">{skin.subtitle}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* B. Goggles and Glasses */}
            {activeCategory === 'eyewear' && (
              <section aria-label="Goggles and Glasses Options" className="space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-bold text-white">
                      Goggles &amp; Glasses
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                      Attach custom 3D eyewear directly onto the robot&apos;s face visor.
                    </p>
                  </div>
                  {draft.eyewear !== 'none' && (
                    <button
                      type="button"
                      onClick={() => setDraft((prev) => ({ ...prev, eyewear: 'none' }))}
                      className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-medium text-slate-300 hover:text-white hover:border-slate-600 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Remove Goggles
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {EYEWEAR_OPTIONS.map((item) => {
                    const selected = draft.eyewear === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            eyewear:
                              prev.eyewear === item.id && item.id !== 'none' ? 'none' : item.id,
                          }))
                        }
                        className={`flex items-center gap-3 p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                          selected
                            ? 'bg-violet-600/25 border-cyan-400/80 shadow-md ring-1 ring-cyan-400/40'
                            : 'bg-[#10172B] border-slate-800 hover:border-slate-700 hover:bg-[#141D36]'
                        }`}
                      >
                        <div className="w-12 h-10 rounded-xl bg-[#0B1122] border border-slate-700/70 flex items-center justify-center shrink-0">
                          {renderEyewearPreview(item.id, item.frameColor, item.lensColor)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-white truncate">
                              {item.label}
                            </p>
                            {selected && <Check className="w-4 h-4 text-cyan-400 shrink-0" />}
                          </div>
                          <p className="text-xs text-slate-400 truncate">{item.description}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* C. Clothes / Outfits */}
            {activeCategory === 'outfit' && (
              <section aria-label="Outfit Options" className="space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-bold text-white">
                      Clothes &amp; Outfits
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                      Fitted 3D outfits tailor directly onto the robot&apos;s body and arms.
                    </p>
                  </div>
                  {draft.outfit !== 'none' && (
                    <button
                      type="button"
                      onClick={() => setDraft((prev) => ({ ...prev, outfit: 'none' }))}
                      className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-medium text-slate-300 hover:text-white hover:border-slate-600 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Remove Outfit
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {OUTFIT_OPTIONS.map((outfit) => {
                    const selected = draft.outfit === outfit.id;
                    return (
                      <button
                        key={outfit.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            outfit:
                              prev.outfit === outfit.id && outfit.id !== 'none'
                                ? 'none'
                                : (outfit.id as BotOutfitId),
                          }))
                        }
                        className={`flex items-center gap-3 p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                          selected
                            ? 'bg-violet-600/25 border-cyan-400/80 shadow-md ring-1 ring-cyan-400/40'
                            : 'bg-[#10172B] border-slate-800 hover:border-slate-700 hover:bg-[#141D36]'
                        }`}
                      >
                        <div
                          aria-hidden="true"
                          className="w-10 h-10 rounded-xl shrink-0 border border-white/15 flex items-center justify-center"
                          style={{
                            background: `linear-gradient(145deg, ${outfit.primaryColor}, ${outfit.accentColor})`,
                          }}
                        >
                          <Shirt
                            className={`w-5 h-5 ${
                              outfit.id === 'none' || outfit.id === 'space-suit'
                                ? 'text-slate-900'
                                : 'text-white'
                            }`}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-white truncate">
                              {outfit.label}
                            </p>
                            {selected && <Check className="w-4 h-4 text-cyan-400 shrink-0" />}
                          </div>
                          <p className="text-xs text-slate-400 truncate">{outfit.description}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* D. Caps and Headwear */}
            {activeCategory === 'headwear' && (
              <section aria-label="Caps and Headwear Options" className="space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-bold text-white">
                      Caps &amp; Headwear
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                      Place a cap, hat, or clear orbital helmet cleanly on top of the head.
                    </p>
                  </div>
                  {draft.headwear !== 'none' && (
                    <button
                      type="button"
                      onClick={() => setDraft((prev) => ({ ...prev, headwear: 'none' }))}
                      className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-medium text-slate-300 hover:text-white hover:border-slate-600 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Remove Cap
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {HEADWEAR_OPTIONS.map((item) => {
                    const selected = draft.headwear === item.id;
                    const Icon = renderHeadwearIcon(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            headwear:
                              prev.headwear === item.id && item.id !== 'none' ? 'none' : item.id,
                          }))
                        }
                        className={`flex items-center gap-3 p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                          selected
                            ? 'bg-violet-600/25 border-cyan-400/80 shadow-md ring-1 ring-cyan-400/40'
                            : 'bg-[#10172B] border-slate-800 hover:border-slate-700 hover:bg-[#141D36]'
                        }`}
                      >
                        <div
                          aria-hidden="true"
                          className="w-10 h-10 rounded-xl shrink-0 border border-white/15 flex items-center justify-center"
                          style={{
                            background: `linear-gradient(145deg, ${item.primaryColor}, ${item.accentColor})`,
                          }}
                        >
                          <Icon
                            className={`w-5 h-5 ${
                              item.id === 'space-helmet' ? 'text-slate-900' : 'text-white'
                            }`}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-white truncate">
                              {item.label}
                            </p>
                            {selected && <Check className="w-4 h-4 text-cyan-400 shrink-0" />}
                          </div>
                          <p className="text-xs text-slate-400 truncate">{item.description}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* E. Additional Accessories (Multi-Select) */}
            {activeCategory === 'accessories' && (
              <section aria-label="Additional Accessories" className="space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-bold text-white">
                      Additional Accessories
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                      Mix and match multiple 3D accessories—tap again anytime to remove.
                    </p>
                  </div>
                  {draft.accessories.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setDraft((prev) => ({ ...prev, accessories: [] }))}
                      className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-medium text-slate-300 hover:text-white hover:border-slate-600 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Clear All ({draft.accessories.length})
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {ACCESSORY_OPTIONS.map((item) => {
                    const selected = draft.accessories.includes(item.id);
                    const Icon = renderAccessoryIcon(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleAccessory(item.id)}
                        className={`flex items-center gap-3 p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                          selected
                            ? 'bg-violet-600/25 border-cyan-400/80 shadow-md ring-1 ring-cyan-400/40'
                            : 'bg-[#10172B] border-slate-800 hover:border-slate-700 hover:bg-[#141D36]'
                        }`}
                      >
                        <div
                          aria-hidden="true"
                          className="w-10 h-10 rounded-xl shrink-0 border border-white/15 flex items-center justify-center"
                          style={{
                            background: `linear-gradient(145deg, ${item.primaryColor}, ${item.accentColor})`,
                          }}
                        >
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-white truncate">
                              {item.label}
                            </p>
                            <span
                              className={`text-xs font-semibold shrink-0 ${
                                selected ? 'text-cyan-300' : 'text-slate-500'
                              }`}
                            >
                              {selected ? 'Equipped' : 'Add'}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 truncate">{item.description}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Current Loadout Overview (Shows All Active Choices & Lets Users Remove Any Directly) */}
            <section
              aria-label="Current Companion Loadout"
              className="rounded-2xl border border-slate-800/90 bg-[#0E1428] p-3.5 space-y-2.5"
            >
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold text-slate-300">Current Look Summary</span>
                <span>
                  {equippedCount} item{equippedCount === 1 ? '' : 's'} equipped
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setActiveCategory('skin')}
                  className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#121A33] hover:bg-[#172141] text-slate-300 cursor-pointer"
                >
                  <span className="text-slate-400">Skin:</span>
                  <span className="font-medium text-white truncate">{activeSkinObj.label}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCategory('eyewear')}
                  className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#121A33] hover:bg-[#172141] text-slate-300 cursor-pointer"
                >
                  <span className="text-slate-400">Goggles:</span>
                  <span className="font-medium text-white truncate">{activeEyewearObj.label}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCategory('outfit')}
                  className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#121A33] hover:bg-[#172141] text-slate-300 cursor-pointer"
                >
                  <span className="text-slate-400">Clothes:</span>
                  <span className="font-medium text-white truncate">{activeOutfitObj.label}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCategory('headwear')}
                  className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#121A33] hover:bg-[#172141] text-slate-300 cursor-pointer"
                >
                  <span className="text-slate-400">Cap:</span>
                  <span className="font-medium text-white truncate">{activeHeadwearObj.label}</span>
                </button>
              </div>

              {draft.accessories.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-800/70">
                  <span className="text-[11px] text-slate-400 mr-1">Accessories:</span>
                  {draft.accessories.map((accId) => {
                    const opt = ACCESSORY_OPTIONS.find((a) => a.id === accId);
                    if (!opt) return null;
                    return (
                      <button
                        key={accId}
                        type="button"
                        onClick={() => toggleAccessory(accId)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#141D36] border border-cyan-500/35 text-[11px] text-cyan-200 hover:bg-rose-500/20 hover:border-rose-400/50 hover:text-rose-200 transition-colors cursor-pointer"
                      >
                        <span>{opt.label}</span>
                        <X className="w-3 h-3" aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </div>

        {/* Bottom Action Bar: Reset, Apply, Save My Bot */}
        <footer className="px-4 sm:px-6 py-3 border-t border-slate-800/90 bg-[#0B1022] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-700 bg-[#12182F] hover:bg-slate-800 text-xs sm:text-sm font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reset</span>
            </button>

            {statusNote && (
              <span className="hidden sm:inline text-xs font-medium text-cyan-300">
                {statusNote}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleApply}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-cyan-500/40 bg-cyan-500/15 hover:bg-cyan-500/25 text-xs sm:text-sm font-semibold text-cyan-200 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Eye className="w-4 h-4" aria-hidden="true" />
              <span>Apply</span>
            </button>

            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer shadow-md whitespace-nowrap"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>Save My Bot</span>
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};
