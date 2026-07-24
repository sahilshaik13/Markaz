import React, { createContext, useContext, useState, useMemo, useCallback, useEffect } from "react";
import { translations } from "@/lib/translations";
import { formatMessage, pickLocalized } from "@/lib/i18n";
import { studentApi } from "@/lib/studentApi";
import { STUDENT_SESSION_EXPIRED, clearStudentSessionStorage } from "@/lib/session";

const AppContext = createContext(null);

const DEFAULT_AVATAR =
  "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=400&h=400&fit=crop&crop=faces";

const emptyUser = {
  isAuthed: false,
  name: "",
  email: "",
  gender: "male",
  is_convert: false,
  language: "en",
  onboarding_complete: false,
  avatar: DEFAULT_AVATAR,
};

function profileToUser(profile, extras = {}) {
  if (!profile) return { ...emptyUser, ...extras };
  const name = profile.display_name || profile.email?.split("@")[0] || "";
  return {
    ...emptyUser,
    isAuthed: true,
    id: profile.id,
    name,
    email: profile.email || "",
    gender: profile.gender || "male",
    is_convert: !!profile.is_convert,
    language: profile.language || "en",
    onboarding_complete: !!profile.onboarding_complete,
    avatar: profile.avatar || DEFAULT_AVATAR,
    ...extras,
  };
}

export function AppProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem("mas_lang") || "en");
  const [token, setToken] = useState(() => localStorage.getItem("mas_student_token"));
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("mas_student_user");
    if (!raw) return emptyUser;
    try {
      const parsed = JSON.parse(raw);
      return { ...emptyUser, ...parsed, avatar: parsed.avatar || DEFAULT_AVATAR };
    } catch {
      return emptyUser;
    }
  });
  const [enrolledCommunities, setEnrolledCommunities] = useState(() => {
    try {
      const raw = localStorage.getItem("mas_student_enrolled");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("mas_lang", lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  useEffect(() => {
    if (token) localStorage.setItem("mas_student_token", token);
    else localStorage.removeItem("mas_student_token");
  }, [token]);

  useEffect(() => {
    if (user?.isAuthed) localStorage.setItem("mas_student_user", JSON.stringify(user));
    else localStorage.removeItem("mas_student_user");
  }, [user]);

  useEffect(() => {
    localStorage.setItem("mas_student_enrolled", JSON.stringify(enrolledCommunities || []));
  }, [enrolledCommunities]);

  const applyMemberships = useCallback((memberships) => {
    const joined = (memberships || [])
      .filter((m) => m.status === "joined")
      .map((m) => m.community_id || m.communities?.id)
      .filter(Boolean);
    setEnrolledCommunities(joined);
    return joined;
  }, []);

  const refreshMemberships = useCallback(async () => {
    if (!localStorage.getItem("mas_student_token")) return [];
    const data = await studentApi.me();
    setUser(profileToUser(data.profile));
    return applyMemberships(data.memberships);
  }, [applyMemberships]);

  useEffect(() => {
    if (!token) return;
    studentApi
      .me()
      .then((data) => {
        setUser(profileToUser(data.profile));
        applyMemberships(data.memberships);
      })
      .catch(() => {
        // 401 clears storage via session emitter; sync React state.
        // Keep the session on transient network errors.
        if (!localStorage.getItem("mas_student_token")) {
          setToken(null);
          setUser(emptyUser);
          setEnrolledCommunities([]);
        }
      });
  }, [token, applyMemberships]);

  const toggleLang = useCallback(() => {
    setLang((prev) => (prev === "en" ? "ar" : "en"));
  }, []);

  const t = useCallback(
    (key, vars) => {
      const dict = translations[lang] || translations.en;
      const template = dict[key] ?? translations.en[key] ?? key;
      return vars ? formatMessage(template, vars) : template;
    },
    [lang]
  );

  const l = useCallback((item, field) => pickLocalized(item, field, lang), [lang]);

  const login = useCallback(async (email, password) => {
    const data = await studentApi.demoLogin(email, password);
    setToken(data.token);
    const next = profileToUser(data.profile);
    setUser(next);
    const joined = applyMemberships(data.memberships);
    return { ...data, user: next, joinedCommunityIds: joined };
  }, [applyMemberships]);

  const logout = useCallback(() => {
    clearStudentSessionStorage();
    setToken(null);
    setUser(emptyUser);
    setEnrolledCommunities([]);
  }, []);

  useEffect(() => {
    const onExpired = () => logout();
    window.addEventListener(STUDENT_SESSION_EXPIRED, onExpired);
    return () => window.removeEventListener(STUDENT_SESSION_EXPIRED, onExpired);
  }, [logout]);

  const saveProfile = useCallback(async (patch) => {
    const data = await studentApi.patchMe(patch);
    setUser(profileToUser(data.profile, { isAuthed: true }));
    return data.profile;
  }, []);

  const value = useMemo(
    () => ({
      lang,
      isRTL: lang === "ar",
      setLang,
      toggleLang,
      t,
      l,
      user,
      setUser,
      token,
      login,
      logout,
      saveProfile,
      enrolledCommunities,
      setEnrolledCommunities,
      refreshMemberships,
    }),
    [
      lang,
      t,
      l,
      user,
      token,
      login,
      logout,
      saveProfile,
      toggleLang,
      enrolledCommunities,
      refreshMemberships,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
