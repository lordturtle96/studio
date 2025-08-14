
import React from 'react';
import type { PersonaId } from '@/lib/types';
import { Badge } from '@/components/ui/badge';

const personaStyles: Record<PersonaId, { name: string; className: string }> = {
    hypatia: { name: 'Hypatia', className: 'bg-accent-hypatia text-white hover:bg-accent-hypatia/90' },
    hectae: { name: 'Hectae', className: 'bg-accent-hectae text-white hover:bg-accent-hectae/90' },
    hella: { name: 'Hella', className: 'bg-accent-hella text-white hover:bg-accent-hella/90' },
};

export function PersonaBadge({ persona }: { persona: PersonaId }) {
    const { name, className } = personaStyles[persona];
    return <Badge className={`${className} border-transparent`}>{name}</Badge>;
}
