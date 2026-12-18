const USER_NAME_KEY = 'raoprime_user_display_name';
export const USER_NAME_UPDATED_EVENT = 'raoprime_user_name_updated';

export const getUserDisplayName = (googleFallback?: string | null): string => {
  try {
    const custom = localStorage.getItem(USER_NAME_KEY);
    if (custom && custom.trim()) return custom.trim();
  } catch {
    // ignore storage errors
  }
  return (googleFallback || '').trim();
};

export const saveUserDisplayName = (name: string) => {
  const cleaned = name.trim().slice(0, 50);
  try {
    if (cleaned) {
      localStorage.setItem(USER_NAME_KEY, cleaned);
    } else {
      localStorage.removeItem(USER_NAME_KEY);
    }
    window.dispatchEvent(new Event(USER_NAME_UPDATED_EVENT));
  } catch {
    // ignore storage errors
  }
};
