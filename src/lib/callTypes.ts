export interface CallType {
  id: string;
  name: string;
  duration: number; // in minutes
  emails: string[];
  description: string;
  requiresOnboarding: boolean;
}

export const CALL_TYPES: CallType[] = [
  /*
  {
    id: "onboarding",
    name: "Onboarding",
    duration: 45,
    emails: ["matosoadolfo@gmail.com"],
    description: "Call de boas-vindas e orientação inicial",
    requiresOnboarding: false,
  },
  */
  {
    id: "analise-portfolio",
    name: "Análise de portfólio",
    duration: 30,
    emails: ["johnlucas.digital@gmail.com"],
    description: "Sessão de análise estratégica do seu portfólio",
    requiresOnboarding: true,
  },
  {
    id: "analise-edicao",
    name: "Análise de edição",
    duration: 30,
    emails: ["johnlucas.digital@gmail.com"],
    description: "Sessão para revisar e melhorar sua edição",
    requiresOnboarding: true,
  },
  {
    id: "organizacao-entrega",
    name: "Organização da entrega",
    duration: 30,
    emails: ["johnlucas.digital@gmail.com"],
    description: "Sessão para organizar fluxo, prazos e entregáveis",
    requiresOnboarding: true,
  },
];

export function getCallTypeById(id: string): CallType | undefined {
  return CALL_TYPES.find((ct) => ct.id === id);
}

export function getAvailableCallTypes(onboardingDone: boolean): CallType[] {
  void onboardingDone;
  // Onboarding temporariamente desativado. Mantemos a lógica anterior comentada
  // para reativar depois sem precisar recriar a regra.
  /*
  if (!onboardingDone) {
    return CALL_TYPES.filter((ct) => ct.id === "onboarding");
  }
  // If onboarding is done, show all call types EXCEPT onboarding
  return CALL_TYPES.filter((ct) => ct.id !== "onboarding");
  */
  return CALL_TYPES;
}
