import { useEffect, useState } from "react";
import { ResumeStore } from "@/stores/resume-store";

export function useResumeDoc() {
  const [store] = useState(() => new ResumeStore());
  useEffect(() => store.connect(), [store]);
  return store;
}
