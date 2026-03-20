import { create } from "zustand"

type AccessRequestStore = {
  email: string | null;
  success: boolean;
  setSuccess: (email: string) => void;
  reset: () => void
}

export const useAccessRequestStore = create<AccessRequestStore>((set) => ({
  email: null,
  success: false,

  setSuccess: (email) =>
    set({
      email,
      success: true,
    }),

  reset: () =>
    set({
      email: null,
      success: false,
    }),
}))
