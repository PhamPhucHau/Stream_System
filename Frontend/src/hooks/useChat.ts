// useChat Hook - Quản lý chat messages
import { useEffect, useState, useRef } from 'react';
import { chatService } from '@/modules/chat';
import type { ChatMessage } from '@/types';

export const useChat = (roomId: string) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!roomId) return;

    chatService.initialize(roomId);

    const unsubscribe = chatService.onMessage((message) => {
      setMessages((prev) => [...prev, message]);
    });

    return () => {
      unsubscribe();
      chatService.cleanup();
    };
  }, [roomId]);

  useEffect(() => {
    // Auto scroll to bottom when new message arrives
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (content: string) => {
    if (!content.trim()) return;
    chatService.sendMessage(roomId, content);
  };

  const sendImage = (imageUrl: string) => {
    chatService.sendImage(roomId, imageUrl);
  };

  return {
    messages,
    sendMessage,
    sendImage,
    messagesEndRef,
  };
};

