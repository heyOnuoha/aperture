export type AgentMode = "build" | "talk" | "app";

export interface IAgentRequest {
  mode: AgentMode;
  system: string;
  content: string;
}

export interface IAgentResponse {
  text: string;
}
