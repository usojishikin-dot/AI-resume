
"use client";

import { useState } from "react";
import { CornerDownLeft, Loader2, User, Bot } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "./ui/card";
import { ScrollArea } from "./ui/scroll-area";
import { cn } from "@/lib/utils";

interface Message {
  role: "user" | "bot";
  content: string;
}

interface ResumeChatProps {
  onSubmit: (instruction: string) => Promise<string | null>;
}

export function ResumeChat({ onSubmit }: ResumeChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    { role: "bot", content: "I'm ready! Tell me what you'd like to change in your resume." },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    const botResponse = await onSubmit(input);

    if (botResponse) {
      const botMessage: Message = { role: "bot", content: botResponse };
      setMessages((prev) => [...prev, botMessage]);
    }
    setIsLoading(false);
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle className="font-headline text-xl">Chat with AI</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-4 overflow-hidden">
        <ScrollArea className="flex-1 pr-4">
          <AnimatePresence>
            <div className="space-y-4">
              {messages.map((message, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className={cn(
                    "flex items-start gap-3 text-sm",
                    message.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  {message.role === "bot" && (
                    <div className="p-2 rounded-full bg-primary/10 text-primary">
                      <Bot className="w-5 h-5" />
                    </div>
                  )}
                  <div
                    className={cn(
                      "rounded-lg px-3 py-2 max-w-[80%]",
                      message.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  </div>
                  {message.role === "user" && (
                    <div className="p-2 rounded-full bg-secondary">
                      <User className="w-5 h-5" />
                    </div>
                  )}
                </motion.div>
              ))}
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-start gap-3 text-sm justify-start"
                >
                  <div className="p-2 rounded-full bg-primary/10 text-primary">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div className="rounded-lg px-3 py-2 bg-muted text-muted-foreground flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin"/>
                    <span>Thinking...</span>
                  </div>
                </motion.div>
              )}
            </div>
          </AnimatePresence>
        </ScrollArea>
      </CardContent>
      <CardFooter>
        <form
          onSubmit={handleSendMessage}
          className="relative w-full"
        >
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g., 'Change my title to Senior Engineer'"
            className="pr-16 resize-none"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage(e);
              }
            }}
          />
          <Button
            type="submit"
            size="icon"
            className="absolute right-3 top-1/2 -translate-y-1/2"
            disabled={!input.trim() || isLoading}
          >
            <CornerDownLeft className="w-4 h-4" />
          </Button>
        </form>
      </CardFooter>
    </Card>
  );
}
