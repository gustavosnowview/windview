'use client';
// Makes the page language available to client components.
import { createContext, useContext, type ReactNode } from 'react';
import { getDict } from '@/lib/i18n/dict';
import type { Locale } from '@/lib/i18n/locales';

const LangContext = createContext<Locale>('en');

export function LangProvider({ lang, children }: { lang: Locale; children: ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}
export const useLang = () => useContext(LangContext);
export const useDict = () => getDict(useLang());
