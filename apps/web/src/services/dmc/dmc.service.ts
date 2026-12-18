import { api } from "@/services/api/client";

export type DmcConversation = {
  id: string;
  agent_user_id: string;
  user_id: string;
  user_name: string | null;
  company_id: string;
  company_name: string | null;
  last_message_at: string | null;
  last_author_role: "dmc_agent" | "user" | null;
  last_message_preview: string | null;
};

export type DmcMessage = {
  id: string;
  author_role: "dmc_agent" | "user";
  author_name: string | null;
  body: string;
  created_at: string;
};

export const dmcPortalService = {
  requestContact(message: string) {
    return api.post<{ id: string }>("/my/dmc/contact", { message }, { auth: true });
  },
  conversations() {
    return api.get<{ items: DmcConversation[]; total: number }>("/my/dmc/conversations", {
      auth: true,
    });
  },
  messages(conversationId: string) {
    return api.get<{ items: DmcMessage[]; total: number }>(
      `/my/dmc/conversations/${conversationId}/messages`,
      { auth: true },
    );
  },
  reply(conversationId: string, body: string) {
    return api.post<DmcMessage>(
      `/my/dmc/conversations/${conversationId}/messages`,
      { body },
      { auth: true },
    );
  },
};
