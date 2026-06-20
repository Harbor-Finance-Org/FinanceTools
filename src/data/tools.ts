export type ToolStatus = "available" | "coming-soon";

export type ToolDefinition = {
  id: string;
  name: string;
  description: string;
  status: ToolStatus;
  path?: string;
};

export const tools: ToolDefinition[] = [
  {
    id: "compound-interest",
    name: "Compound Interest Calculator",
    description:
      "Project balance growth with recurring contributions, compounding, and monthly overrides.",
    status: "available",
    path: "/tools/compound-interest",
  },
  {
    id: "loan-calculator",
    name: "Loan Calculator",
    description:
      "Compare fixed-rate loans with extra principal payments, interest saved, and payoff timing.",
    status: "available",
    path: "/tools/loan-calculator",
  },
  {
    id: "savings-goal",
    name: "Savings Goal Calculator",
    description:
      "Find the recurring savings amount needed to reach a target by a date.",
    status: "coming-soon",
  },
  {
    id: "retirement-projection",
    name: "Retirement Projection",
    description:
      "Model long-term contributions, growth assumptions, and withdrawal phases.",
    status: "coming-soon",
  },
  {
    id: "inflation-calculator",
    name: "Inflation Calculator",
    description:
      "Compare today’s purchasing power against past or future price levels.",
    status: "coming-soon",
  },
];
