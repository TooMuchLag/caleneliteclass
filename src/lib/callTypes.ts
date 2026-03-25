export interface CallType {
  id: string;
  name: string;
  duration: number; // in minutes
  emails: string[];
  description: string;
  requiresOnboarding: boolean;
}

export const CALL_TYPES: CallType[] = [
  {
    id: "onboarding",
    name: "Onboarding",
    duration: 45,
    emails: ["matosoadolfo@gmail.com", "marcos.vieiradv@gmail.com"],
    description: "Call de boas-vindas e orientação inicial",
    requiresOnboarding: false,
  },
  {
    id: "mineracao-modelagem",
    name: "Mineração / Modelagem",
    duration: 60,
    emails: ["matosoadolfo@gmail.com","marcos.vieiradv@gmail.com", "nick.ribeiro1208@gmail.com"],
    description: "Sessão focada em mineração e modelagem de dados",
    requiresOnboarding: true,
  },
  {
    id: "trafego",
    name: "Tráfego",
    duration: 60,
    emails: ["matosoadolfo@gmail.com" ],
    description: "Sessão sobre estratégias de tráfego",
    requiresOnboarding: true,
  },
  {
    id: "levantamento-caixa",
    name: "Levantamento de Caixa",
    duration: 30,
    emails: ["matosoadolfo@gmail.com", "marcos.vieiradv@gmail.com"],
    description: "Sessão para levantamento de caixa",
    requiresOnboarding: true,
  },
  {
    id: "copy",
    name: "Copy/ Criativos",
    duration: 30,
    emails: ["matosoadolfo@gmail.com", "marcos.vieiradv@gmail.com", "nick.ribeiro1208@gmail.com"],
    description: "Sessão focada em copywriting",
    requiresOnboarding: true,
  },
  {
    id: "clonagem-site-lovable-dev",
    name: "Clonagem / Site / Lovable / Dev",
    duration: 60,
    emails: ["marcos.vieiradv@gmail.com", "nick.ribeiro1208@gmail.com"],
    description: "Sessão técnica de desenvolvimento e clonagem",
    requiresOnboarding: true,
  },
];

export function getCallTypeById(id: string): CallType | undefined {
  return CALL_TYPES.find((ct) => ct.id === id);
}

export function getAvailableCallTypes(onboardingDone: boolean): CallType[] {
  if (!onboardingDone) {
    return CALL_TYPES.filter((ct) => ct.id === "onboarding");
  }
  // If onboarding is done, show all call types EXCEPT onboarding
  return CALL_TYPES.filter((ct) => ct.id !== "onboarding");
}
