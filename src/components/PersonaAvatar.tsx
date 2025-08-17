
"use client";

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Bot, Loader2 } from 'lucide-react';
import type { Persona as PersonaId } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

type AvatarInfo = {
  url: string;
  alt: string;
};

const avatarCache = new Map<PersonaId, AvatarInfo>();

export function PersonaAvatar({ persona, isSmall = false }: { persona: PersonaId, isSmall?: boolean }) {
  const [avatarInfo, setAvatarInfo] = useState<AvatarInfo | null>(avatarCache.get(persona) || null);
  const [isLoading, setIsLoading] = useState(!avatarInfo);

  useEffect(() => {
    // A null persona can be passed when the UI is initializing, handle gracefully.
    if (!persona) {
        setIsLoading(true);
        return;
    }
      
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
        setAvatarInfo(null);
      } finally {
        setIsLoading(false);
      }
    }

    fetchAvatar();
  }, [persona]);
  

  const sizeClass = isSmall ? 'h-8 w-8' : 'h-12 w-12';
  const iconSizeClass = isSmall ? 'h-4 w-4' : 'h-6 w-6';

  return (
     <Avatar className={cn("border-2 border-white/50 shadow-md", sizeClass)}>
      {isLoading ? (
          <div className="flex h-full w-full items-center justify-center bg-secondary">
            <Loader2 className={cn("animate-spin text-muted-foreground", iconSizeClass)} />
          </div>
      ) : avatarInfo ? (
        <>
            <AvatarImage src={avatarInfo.url} alt={avatarInfo.alt} />
            <AvatarFallback className="bg-secondary">
                <Bot className={cn("text-muted-foreground", iconSizeClass)} />
            </AvatarFallback>
        </>
      ) : (
         <div className="flex h-full w-full items-center justify-center bg-secondary">
            <Bot className={cn("text-muted-foreground", iconSizeClass)} />
          </div>
      )}
    </Avatar>
  );
}
