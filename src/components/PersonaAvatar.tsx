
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
  
  // Custom styles for the portrait
  const containerStyle: React.CSSProperties = {
      width: '100%',
      paddingBottom: '100%', // Makes the container a square
      position: 'relative',
      borderRadius: '8px',
      overflow: 'hidden',
      border: '4px solid hsl(var(--stone-dark))',
      boxShadow: 'inset 0 0 10px hsl(var(--stone-darker)), 0 2px 5px hsl(var(--stone-darker))'
  };
  
  const imageStyle: React.CSSProperties = {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      objectFit: 'cover',
  }

  return (
     <div style={containerStyle}>
      {isLoading ? (
          <div style={imageStyle} className="flex items-center justify-center bg-stone-base">
            <Loader2 className="w-10 h-10 animate-spin text-stone-darker" />
          </div>
      ) : avatarInfo ? (
        <Image 
            src={avatarInfo.url} 
            alt={avatarInfo.alt} 
            width={200}
            height={200}
            style={imageStyle}
            priority
        />
      ) : (
         <div style={imageStyle} className="flex items-center justify-center bg-stone-base">
            <Bot className="w-10 h-10 text-stone-darker" />
          </div>
      )}
    </div>
  );
}
