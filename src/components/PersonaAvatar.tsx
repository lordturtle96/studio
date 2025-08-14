
"use client";

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Bot, Loader2 } from 'lucide-react';
import type { Persona as PersonaId } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

type AvatarInfo = {
  url: string;
  alt: string;
};

const avatarCache = new Map<PersonaId, AvatarInfo>();

export function PersonaAvatar({ persona }: { persona: PersonaId }) {
  const [avatarInfo, setAvatarInfo] = useState<AvatarInfo | null>(avatarCache.get(persona) || null);
  const [isLoading, setIsLoading] = useState(!avatarInfo);

  useEffect(() => {
    if (avatarCache.has(persona)) {
      setAvatarInfo(avatarCache.get(persona)!);
      setIsLoading(false);
      return;
    }

    async function fetchAvatar() {
      setIsLoading(true);
      try {
        const response = await fetch(`/api/avatars?persona=${persona}`);
        if (!response.ok) {
          throw new Error('Failed to fetch avatar');
        }
        const data = await response.json();
        const info = { url: data.url, alt: data.alt };
        avatarCache.set(persona, info);
        setAvatarInfo(info);
      } catch (error) {
        console.error("Error fetching avatar:", error);
        // In case of error, we can handle it gracefully, maybe show a fallback
        setAvatarInfo(null);
      } finally {
        setIsLoading(false);
      }
    }

    fetchAvatar();
  }, [persona]);

  return (
    <Avatar className="w-9 h-9 border-2 border-secondary">
      {isLoading ? (
        <AvatarFallback>
          <Loader2 className="w-5 h-5 animate-spin text-primary" />
        </AvatarFallback>
      ) : avatarInfo ? (
        <>
          <AvatarImage src={avatarInfo.url} alt={avatarInfo.alt} />
          <AvatarFallback>
            <Bot className="w-5 h-5 text-secondary-foreground" />
          </AvatarFallback>
        </>
      ) : (
        <AvatarFallback>
          <Bot className="w-5 h-5 text-secondary-foreground" />
        </AvatarFallback>
      )}
    </Avatar>
  );
}
