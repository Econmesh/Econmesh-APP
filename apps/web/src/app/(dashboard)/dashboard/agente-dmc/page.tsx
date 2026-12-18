"use client";

import { Button } from "@econmesh-app/ui/components/button";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  dmcPortalService,
  type DmcConversation,
  type DmcMessage,
} from "@/services/dmc/dmc.service";
import { ApiError } from "@/utils/errors";

export default function AgenteDmcPage() {
  const [message, setMessage] = useState("");
  const [conversations, setConversations] = useState<DmcConversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [thread, setThread] = useState<DmcMessage[]>([]);
  const [reply, setReply] = useState("");

  async function loadConversations() {
    const data = await dmcPortalService.conversations();
    setConversations(data.items);
  }

  useEffect(() => {
    void loadConversations();
  }, []);

  useEffect(() => {
    if (!activeId) return;
    void dmcPortalService.messages(activeId).then((data) => setThread(data.items));
  }, [activeId]);

  async function requestContact() {
    try {
      await dmcPortalService.requestContact(message.trim());
      setMessage("");
      toast.success("Solicitação enviada. Um agente DMC será designado.");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Não foi possível solicitar o contato.");
    }
  }

  async function sendReply() {
    if (!activeId || !reply.trim()) return;
    try {
      await dmcPortalService.reply(activeId, reply.trim());
      setReply("");
      const data = await dmcPortalService.messages(activeId);
      setThread(data.items);
      await loadConversations();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Não foi possível responder.");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Agente DMC</h1>
        <p className="text-sm text-muted-foreground">
          Solicite um diagnóstico de maturidade circular e converse com o agente da sua empresa.
        </p>
      </div>
      <div className="space-y-3 rounded-xl border p-4">
        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Descreva o que você precisa do diagnóstico"
          className="min-h-24 w-full rounded-md border bg-background px-3 py-2 text-sm"
        />
        <Button type="button" disabled={!message.trim()} onClick={() => void requestContact()}>
          Solicitar contato DMC
        </Button>
      </div>
      <div className="grid gap-4 lg:grid-cols-[16rem_1fr]">
        <div className="space-y-2">
          {conversations.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhuma conversa com agente ainda.</p>
          ) : (
            conversations.map((conversation) => (
              <button
                key={conversation.id}
                type="button"
                onClick={() => setActiveId(conversation.id)}
                className="w-full rounded-lg border px-3 py-2 text-left text-sm hover:bg-accent"
              >
                <p className="font-medium">{conversation.company_name ?? "Atendimento"}</p>
                <p className="text-muted-foreground">{conversation.last_message_preview}</p>
              </button>
            ))
          )}
        </div>
        <div className="space-y-3">
          {thread.map((item) => (
            <div key={item.id} className="rounded-lg border px-3 py-2 text-sm">
              <p className="text-xs text-muted-foreground">
                {item.author_role === "dmc_agent" ? "Agente DMC" : "Você"}
              </p>
              <p>{item.body}</p>
            </div>
          ))}
          {activeId ? (
            <div className="flex gap-2">
              <input
                value={reply}
                onChange={(event) => setReply(event.target.value)}
                placeholder="Responder o agente"
                className="h-10 flex-1 rounded-md border bg-background px-3 text-sm"
              />
              <Button type="button" onClick={() => void sendReply()}>
                Enviar
              </Button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
