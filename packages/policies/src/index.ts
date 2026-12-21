// Public entry for @feriadex/policies.

import { CLT } from "./packs/br/clt";
import { PJ } from "./packs/br/pj";
import { SERVIDOR } from "./packs/br/servidor";

export type { LaborPolicy } from "./policy";
export { CLT } from "./packs/br/clt";
export { PJ } from "./packs/br/pj";
export {
  SERVIDOR,
  SERVIDOR_DOCENTE,
  SERVIDOR_RAIOS_X,
  SERVIDOR_MG,
  MAGISTRATURA_MP,
} from "./packs/br/servidor";
export { cltStartAllowed } from "./packs/br/start-rule";
export { maxSellBackDays } from "./sellback";

/** Brazilian work regimes offered in the UI. */
export const BR_POLICIES = [PJ, CLT, SERVIDOR] as const;
