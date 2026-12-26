import seedResume from "@/data/default-resume.json";
import { normalizeResume } from "@/lib/normalize";

export const DEFAULT_RESUME = normalizeResume(seedResume);
