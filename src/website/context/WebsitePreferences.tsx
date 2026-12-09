import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"

export type WebsiteTheme = "light" | "dark"
export type WebsiteLanguage = "en" | "sw"

type WebsitePreferences = {
  theme: WebsiteTheme
  language: WebsiteLanguage
  toggleTheme: () => void
  setLanguage: (language: WebsiteLanguage) => void
  t: (text: string) => string
}

const THEME_KEY = "summit-lab-theme"
const LANGUAGE_KEY = "summit-lab-language"

const translations: Record<string, string> = {
  "Home": "Nyumbani",
  "Trainings": "Mafunzo",
  "Training": "Mafunzo",
  "Consultancy": "Ushauri",
  "Blog": "Makala",
  "Gallery": "Matunzio",
  "Contact Us": "Wasiliana Nasi",
  "About Us": "Kuhusu Sisi",
  "Services": "Huduma",
  "Partners": "Washirika",
  "Our Services": "Huduma Zetu",
  "Explore": "Gundua",
  "Contact Information": "Taarifa za Mawasiliano",
  "Participate in a Survey": "Shiriki katika Utafiti",
  "Privacy Policy": "Sera ya Faragha",
  "Terms & Conditions": "Masharti na Vigezo",
  "Professional Training": "Mafunzo ya Kitaaluma",
  "Consultancy Services": "Huduma za Ushauri",
  "Download Brochure": "Pakua Brosha",
  "Building capable people and resilient organisations through practical training, consultancy and professional support.":
    "Kujenga watu wenye uwezo na mashirika imara kupitia mafunzo ya vitendo, ushauri na msaada wa kitaalamu.",
  "Visit our contact page": "Tembelea ukurasa wetu wa mawasiliano",
  "English": "Kiingereza",
  "Kiswahili": "Kiswahili",
  "Language": "Lugha",
  "Dark": "Giza",
  "Light": "Mwanga",
  "Good Morning": "Habari za Asubuhi",
  "Good Afternoon": "Habari za Mchana",
  "Good Evening": "Habari za Jioni",
  "Explore our services": "Gundua huduma zetu",
  "At Summit Lab we build skills, strengthen organisations and":
    "Summit Lab tunajenga ujuzi na kuimarisha mashirika",
  "inspire excellence.": "kuhamasisha ubora.",
  "At Summit Lab we build skills, strengthen organisations and inspire excellence.":
    "Summit Lab tunajenga ujuzi, tunaimarisha mashirika na kuhamasisha ubora.",
  "We help organisations develop the people, capabilities and systems they need to perform better and achieve lasting results.":
    "Tunasaidia mashirika kuendeleza watu, uwezo na mifumo wanayohitaji kufanya vizuri na kupata matokeo ya kudumu.",
  "Back to Trainings": "Rudi kwenye Mafunzo",
  "Back to Consultancy": "Rudi kwenye Ushauri",
  "Back to Blog": "Rudi kwenye Makala",
  "Back to Surveys": "Rudi kwenye Tafiti",
  "Back to Gallery": "Rudi kwenye Matunzio",
  "Our address": "Anuani yetu",
  "Telephone": "Simu",
  "Email": "Barua pepe",
  "All rights reserved": "Haki zote zilihifadhi",
}

const WebsitePreferencesContext = createContext<WebsitePreferences | null>(null)

function getInitialTheme(): WebsiteTheme {
  if (typeof window === "undefined") return "light"
  const saved = window.localStorage.getItem(THEME_KEY)
  if (saved === "light" || saved === "dark") return saved
  return "light"
}

function getInitialLanguage(): WebsiteLanguage {
  if (typeof window === "undefined") return "en"
  return window.localStorage.getItem(LANGUAGE_KEY) === "sw" ? "sw" : "en"
}

export function WebsitePreferencesProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<WebsiteTheme>(getInitialTheme)
  const [language, setLanguageState] = useState<WebsiteLanguage>(getInitialLanguage)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.classList.toggle("dark", theme === "dark")
    document.documentElement.style.colorScheme = theme
    window.localStorage.setItem(THEME_KEY, theme)
  }, [theme])

  useEffect(() => {
    document.documentElement.lang = language === "sw" ? "sw" : "en"
    window.localStorage.setItem(LANGUAGE_KEY, language)
  }, [language])

  const value = useMemo<WebsitePreferences>(
    () => ({
      theme,
      language,
      toggleTheme: () => setTheme((current) => (current === "dark" ? "light" : "dark")),
      setLanguage: setLanguageState,
      t: (text) => (language === "sw" ? translations[text] ?? text : text),
    }),
    [language, theme],
  )

  return <WebsitePreferencesContext.Provider value={value}>{children}</WebsitePreferencesContext.Provider>
}

export function useWebsitePreferences() {
  const context = useContext(WebsitePreferencesContext)
  return context ?? {
    theme: "light" as const,
    language: "en" as const,
    toggleTheme: () => undefined,
    setLanguage: () => undefined,
    t: (text: string) => text,
  }
}
