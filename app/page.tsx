"use client";

import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";

type ThemeMode = "auto" | "light" | "dark";
type Language = "English" | "Español";

type Settings = {
  language: Language;
  theme: ThemeMode;
  accent: string;
  reduceMotion: boolean;
  autoPlay: boolean;
  highQuality: boolean;
};

const STORAGE_KEY = "appearance-settings";

const defaultSettings: Settings = {
  language: "English",
  theme: "light",
  accent: "#6366F1",
  reduceMotion: true,
  autoPlay: true,
  highQuality: false,
};

const accentOptions = [
  { name: "Coral", value: "#F97373" },
  { name: "Amber", value: "#F6C453" },
  { name: "Green", value: "#5CCB7D" },
  { name: "Indigo", value: "#6366F1" },
  { name: "Pink", value: "#F472B6" },
];

const i18n: Record<
  Language,
  {
    title: string;
    subtitle: string;
    languageTitle: string;
    languageSubtitle: string;
    themeTitle: string;
    themeSubtitle: string;
    accentTitle: string;
    accentSubtitle: string;
    languageOptions: Record<Language, string>;
    themeLabels: Record<ThemeMode, string>;
    toggles: {
      reduceMotion: string;
      autoPlay: string;
      highQuality: string;
    };
    actions: {
      reset: string;
      cancel: string;
      save: string;
    };
  }
> = {
  English: {
    title: "Appearance",
    subtitle: "Set or customize your preferences for the system",
    languageTitle: "Language",
    languageSubtitle: "Select the language of the platform",
    themeTitle: "Interface theme",
    themeSubtitle: "Customize your application appearance",
    accentTitle: "Accent color",
    accentSubtitle: "Pick your platform's main color",
    languageOptions: {
      English: "English",
      Español: "Spanish",
    },
    themeLabels: {
      auto: "Auto",
      light: "Light",
      dark: "Dark",
    },
    toggles: {
      reduceMotion: "Reduce motion",
      autoPlay: "Auto play",
      highQuality: "High quality photo",
    },
    actions: {
      reset: "Reset to default",
      cancel: "Cancel",
      save: "Save Preferences",
    },
  },
  Español: {
    title: "Apariencia",
    subtitle: "Configura o personaliza tus preferencias del sistema",
    languageTitle: "Idioma",
    languageSubtitle: "Selecciona el idioma de la plataforma",
    themeTitle: "Tema de la interfaz",
    themeSubtitle: "Personaliza la apariencia de tu aplicación",
    accentTitle: "Color de acento",
    accentSubtitle: "Elige el color principal de la plataforma",
    languageOptions: {
      English: "Inglés",
      Español: "Español",
    },
    themeLabels: {
      auto: "Auto",
      light: "Claro",
      dark: "Oscuro",
    },
    toggles: {
      reduceMotion: "Reducir movimiento",
      autoPlay: "Reproducción automática",
      highQuality: "Foto en alta calidad",
    },
    actions: {
      reset: "Restablecer",
      cancel: "Cancelar",
      save: "Guardar preferencias",
    },
  },
};

function getInitialSettings(): Settings {
  if (typeof window === "undefined") {
    return defaultSettings;
  }

  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    return defaultSettings;
  }

  try {
    return normalizeSettings(JSON.parse(stored));
  } catch {
    return defaultSettings;
  }
}

function normalizeSettings(raw: unknown): Settings {
  if (!raw || typeof raw !== "object") {
    return defaultSettings;
  }

  const source = raw as Partial<Settings>;
  const language: Language =
    source.language === "English" || source.language === "Español"
      ? source.language
      : defaultSettings.language;
  const theme: ThemeMode =
    source.theme === "auto" || source.theme === "light" || source.theme === "dark"
      ? source.theme
      : defaultSettings.theme;
  const accent = typeof source.accent === "string" ? source.accent : defaultSettings.accent;

  return {
    language,
    theme,
    accent,
    reduceMotion:
      typeof source.reduceMotion === "boolean"
        ? source.reduceMotion
        : defaultSettings.reduceMotion,
    autoPlay: typeof source.autoPlay === "boolean" ? source.autoPlay : defaultSettings.autoPlay,
    highQuality:
      typeof source.highQuality === "boolean"
        ? source.highQuality
        : defaultSettings.highQuality,
  };
}

function hexToRgb(hex: string) {
  const normalized = hex.replace("#", "");
  const full =
    normalized.length === 3
      ? normalized
          .split("")
          .map((ch) => ch + ch)
          .join("")
      : normalized;
  const value = Number.parseInt(full, 16);
  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  };
}

function mixColors(hexA: string, hexB: string, weight: number) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const mix = (c1: number, c2: number) =>
    Math.round(c1 * (1 - weight) + c2 * weight);
  const r = mix(a.r, b.r);
  const g = mix(a.g, b.g);
  const bVal = mix(a.b, b.b);
  return `#${[r, g, bVal]
    .map((val) => val.toString(16).padStart(2, "0"))
    .join("")}`;
}

export default function Home() {
  const [settings, setSettings] = useState<Settings>(getInitialSettings);
  const [savedSettings, setSavedSettings] = useState<Settings>(getInitialSettings);
  const [systemTheme, setSystemTheme] = useState<"light" | "dark">("light");
  const [hydrated, setHydrated] = useState(false);
  const t = i18n[settings.language];

  useEffect(() => {
    const markHydrated = () => setHydrated(true);
    markHydrated();
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const update = () => setSystemTheme(media.matches ? "dark" : "light");
    update();
    if (media.addEventListener) {
      media.addEventListener("change", update);
    } else {
      media.addListener(update);
    }
    return () => {
      if (media.removeEventListener) {
        media.removeEventListener("change", update);
      } else {
        media.removeListener(update);
      }
    };
  }, []);

  useEffect(() => {
    const effectiveTheme = settings.theme === "auto" ? systemTheme : settings.theme;
    document.documentElement.classList.toggle("dark", effectiveTheme === "dark");
    document.documentElement.classList.toggle("reduce-motion", settings.reduceMotion);
  }, [settings.theme, settings.reduceMotion, systemTheme]);

  const accentVars = useMemo(() => {
    const accentSoft = mixColors(settings.accent, "#ffffff", 0.72);
    const accentMuted = mixColors(settings.accent, "#ffffff", 0.85);
    const accentBorder = mixColors(settings.accent, "#ffffff", 0.4);
    const rgb = hexToRgb(settings.accent);
    const accentShadow = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.35)`;
    return {
      "--accent": settings.accent,
      "--accent-soft": accentSoft,
      "--accent-muted": accentMuted,
      "--accent-border": accentBorder,
      "--accent-shadow": accentShadow,
    } as CSSProperties;
  }, [settings.accent]);

  const hasChanges =
    JSON.stringify(settings) !== JSON.stringify(savedSettings);
  const isDefault =
    JSON.stringify(settings) === JSON.stringify(defaultSettings);

  const handleSave = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    setSavedSettings(settings);
  };

  const handleCancel = () => {
    setSettings(savedSettings);
  };

  const handleReset = () => {
    setSettings(defaultSettings);
  };

  if (!hydrated) {
    return null;
  }

  return (
    <div
      style={accentVars}
      className="flex min-h-screen items-start justify-center bg-slate-100 px-3 py-4 text-slate-700 transition-colors sm:items-center sm:px-6 sm:py-10 dark:bg-slate-900 dark:text-slate-200"
    >
      <main className="motion-safe:animate-[fade-in-up_420ms_ease-out] w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_20px_50px_rgba(148,163,184,0.35)] transition-colors sm:rounded-3xl sm:p-10 dark:border-slate-800 dark:bg-slate-950">
        <div className="space-y-2">
          <h1 className="text-xl font-semibold text-slate-800 sm:text-2xl dark:text-slate-100">
            {t.title}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t.subtitle}
          </p>
        </div>

        <div className="mt-5 divide-y divide-slate-200 sm:mt-6 dark:divide-slate-800">
          <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:py-6">
            <div>
              <h2 className="text-base font-semibold text-slate-700 dark:text-slate-100">
                {t.languageTitle}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {t.languageSubtitle}
              </p>
            </div>
            <div className="relative">
              <select
                className="h-11 w-full appearance-none rounded-2xl border border-slate-200 bg-white px-4 pr-10 text-sm font-medium text-slate-600 shadow-sm transition-colors duration-200 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/45 sm:w-44 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                value={settings.language}
                onChange={(event) =>
                  setSettings((prev) => ({
                    ...prev,
                    language: event.target.value as Language,
                  }))
                }
              >
                <option value="English">{t.languageOptions.English}</option>
                <option value="Español">{t.languageOptions.Español}</option>
              </select>
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </span>
            </div>
          </div>

          <div className="py-6">
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-slate-700 dark:text-slate-100">
                {t.themeTitle}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {t.themeSubtitle}
              </p>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-5">
              {[
                { key: "auto", label: "Auto" },
                { key: "light", label: "Light" },
                { key: "dark", label: "Dark" },
              ].map((theme) => {
                const isActive = settings.theme === theme.key;
                return (
                  <button
                    key={theme.key}
                    type="button"
                    onClick={() =>
                      setSettings((prev) => ({
                        ...prev,
                        theme: theme.key as ThemeMode,
                      }))
                    }
                    className="group flex min-w-0 flex-col items-center gap-2 text-center outline-none sm:gap-3"
                  >
                    <div
                      className={
                        theme.key === "auto"
                          ? "relative h-20 w-full overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-r from-violet-200/80 via-white to-white transition-all duration-200 ease-out motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:shadow-md sm:h-24 sm:w-32 sm:rounded-2xl dark:border-slate-700"
                          : theme.key === "light"
                          ? "relative h-20 w-full overflow-hidden rounded-xl border bg-white transition-all duration-200 ease-out motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:shadow-md sm:h-24 sm:w-32 sm:rounded-2xl dark:bg-slate-900"
                          : "relative h-20 w-full overflow-hidden rounded-xl border border-transparent bg-gradient-to-r from-violet-600 to-indigo-700 transition-all duration-200 ease-out motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:shadow-md sm:h-24 sm:w-32 sm:rounded-2xl"
                      }
                      style={
                        isActive
                          ? {
                              borderColor: "var(--accent)",
                              boxShadow: "0 8px 20px var(--accent-shadow)",
                            }
                          : theme.key === "light"
                          ? { borderColor: "#e2e8f0" }
                          : undefined
                      }
                    >
                      {theme.key === "auto" && (
                        <div className="absolute inset-y-0 left-0 w-1/2 bg-violet-400/30" />
                      )}
                      <div
                        className={
                          theme.key === "dark"
                            ? "absolute left-6 top-4 h-2 w-20 rounded-full bg-white/30"
                            : "absolute left-6 top-4 h-2 w-20 rounded-full bg-slate-200"
                        }
                      />
                      <div
                        className={
                          theme.key === "dark"
                            ? "absolute left-6 top-9 h-2 w-16 rounded-full bg-white/20"
                            : "absolute left-6 top-9 h-2 w-16 rounded-full bg-slate-200"
                        }
                      />
                      <div
                        className={
                          theme.key === "dark"
                            ? "absolute left-4 top-14 h-2 w-24 rounded-full bg-white/20"
                            : "absolute left-4 top-14 h-2 w-24 rounded-full bg-slate-200"
                        }
                      />
                      {isActive && (
                        <div
                          className="absolute bottom-1.5 left-1.5 flex h-4 w-4 items-center justify-center rounded-full text-white sm:bottom-2 sm:left-2 sm:h-5 sm:w-5"
                          style={{ backgroundColor: "var(--accent)" }}
                        >
                          <svg
                            width="8"
                            height="8"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M5 12l4 4 10-10" />
                          </svg>
                        </div>
                      )}
                    </div>
                    <span
                      className={
                        isActive
                          ? "text-xs font-semibold text-[var(--accent)] transition-colors duration-200 sm:text-sm"
                          : "text-xs text-slate-500 transition-colors duration-200 group-hover:text-slate-700 sm:text-sm dark:text-slate-400 dark:group-hover:text-slate-300"
                      }
                    >
                      {t.themeLabels[theme.key as ThemeMode]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:py-6">
            <div>
              <h2 className="text-base font-semibold text-slate-700 dark:text-slate-100">
                {t.accentTitle}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {t.accentSubtitle}
              </p>
            </div>
            <div className="flex items-center gap-3 self-start sm:self-auto">
              {accentOptions.map((accent) => {
                const isActive = settings.accent === accent.value;
                return (
                  <button
                    key={accent.value}
                    type="button"
                    aria-label={accent.name}
                    onClick={() =>
                      setSettings((prev) => ({
                        ...prev,
                        accent: accent.value,
                      }))
                    }
                    className={
                      isActive
                        ? "h-6 w-6 rounded-full ring-2 ring-[var(--accent-border)] transition-all duration-200 ease-out"
                        : "h-5 w-5 rounded-full transition-transform duration-200 ease-out motion-safe:hover:scale-110"
                    }
                    style={{ backgroundColor: accent.value }}
                  />
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 py-4 sm:py-5">
            <div className="flex items-center gap-3">
              <span className="text-slate-400">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 3v2" />
                  <path d="M12 19v2" />
                  <path d="M4.22 4.22l1.42 1.42" />
                  <path d="M18.36 18.36l1.42 1.42" />
                  <path d="M1 12h2" />
                  <path d="M21 12h2" />
                  <path d="M4.22 19.78l1.42-1.42" />
                  <path d="M18.36 5.64l1.42-1.42" />
                </svg>
              </span>
              <span className="text-sm font-medium text-slate-700 dark:text-slate-100">
                {t.toggles.reduceMotion}
              </span>
            </div>
            <button
              type="button"
              aria-pressed={settings.reduceMotion}
              onClick={() =>
                setSettings((prev) => ({
                  ...prev,
                  reduceMotion: !prev.reduceMotion,
                }))
              }
              className="relative flex h-7 w-12 items-center rounded-full p-1 transition-colors duration-200 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/45"
              style={{
                backgroundColor: settings.reduceMotion
                  ? "var(--accent)"
                  : "var(--accent-muted)",
              }}
            >
              <span
                className={
                  settings.reduceMotion
                    ? "h-5 w-5 translate-x-5 rounded-full bg-white shadow transition-transform duration-200 ease-out"
                    : "h-5 w-5 translate-x-0 rounded-full bg-white shadow transition-transform duration-200 ease-out"
                }
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 py-4 sm:py-5">
            <div className="flex items-center gap-3">
              <span className="text-slate-400">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
              </span>
              <span className="text-sm font-medium text-slate-700 dark:text-slate-100">
                {t.toggles.autoPlay}
              </span>
            </div>
            <button
              type="button"
              aria-pressed={settings.autoPlay}
              onClick={() =>
                setSettings((prev) => ({
                  ...prev,
                  autoPlay: !prev.autoPlay,
                }))
              }
              className="relative flex h-7 w-12 items-center rounded-full p-1 transition-colors duration-200 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/45"
              style={{
                backgroundColor: settings.autoPlay
                  ? "var(--accent)"
                  : "var(--accent-muted)",
              }}
            >
              <span
                className={
                  settings.autoPlay
                    ? "h-5 w-5 translate-x-5 rounded-full bg-white shadow transition-transform duration-200 ease-out"
                    : "h-5 w-5 translate-x-0 rounded-full bg-white shadow transition-transform duration-200 ease-out"
                }
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 py-4 sm:py-5">
            <div className="flex items-center gap-3">
              <span className="text-slate-400">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="3" width="18" height="18" rx="4" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <path d="M21 15l-5-5L5 21" />
                </svg>
              </span>
              <span className="text-sm font-medium text-slate-700 dark:text-slate-100">
                {t.toggles.highQuality}
              </span>
            </div>
            <button
              type="button"
              aria-pressed={settings.highQuality}
              onClick={() =>
                setSettings((prev) => ({
                  ...prev,
                  highQuality: !prev.highQuality,
                }))
              }
              className="relative flex h-7 w-12 items-center rounded-full p-1 transition-colors duration-200 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/45"
              style={{
                backgroundColor: settings.highQuality
                  ? "var(--accent)"
                  : "var(--accent-muted)",
              }}
            >
              <span
                className={
                  settings.highQuality
                    ? "h-5 w-5 translate-x-5 rounded-full bg-white shadow transition-transform duration-200 ease-out"
                    : "h-5 w-5 translate-x-0 rounded-full bg-white shadow transition-transform duration-200 ease-out"
                }
              />
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:mt-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
          <button
            type="button"
            onClick={handleReset}
            disabled={isDefault}
            className="self-start text-sm font-medium text-slate-400 transition-opacity disabled:opacity-50"
          >
            {t.actions.reset}
          </button>
          <div className="flex w-full items-center gap-3 sm:w-auto sm:gap-4">
            <button
              type="button"
              onClick={handleCancel}
              disabled={!hasChanges}
              className="h-10 flex-1 rounded-full border border-slate-200 px-4 text-sm font-semibold text-slate-500 shadow-sm transition-all duration-200 ease-out hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98] disabled:opacity-50 sm:flex-none sm:px-6 dark:border-slate-700 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-slate-900"
            >
              {t.actions.cancel}
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={!hasChanges}
              className="h-10 flex-1 rounded-full px-4 text-sm font-semibold text-white shadow-[0_10px_20px_var(--accent-shadow)] transition-all duration-200 ease-out hover:brightness-110 motion-safe:hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] disabled:opacity-50 sm:flex-none sm:px-6"
              style={{ backgroundColor: "var(--accent)" }}
            >
              {t.actions.save}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
