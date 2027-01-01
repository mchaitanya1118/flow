'use client';

import React, { useEffect } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { EnquiryForm } from './EnquiryForm';

export interface ServiceInfo {
  id: string;
  label: string;
  icon: LucideIcon;
  title: string;
  intro: string;
  points: string[];
  cta: string;
}

export interface ServiceModalProps {
  service: ServiceInfo;
  city: string;
  onClose: () => void;
  /** Optional extra action, e.g. jump to the on-page valuation tool. */
  action?: { label: string; onClick: () => void };
}

export function ServiceModal({ service, city, onClose, action }: ServiceModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const Icon = service.icon;
  return (
    <div
      className="fixed inset-0 z-[120] flex items-end justify-center bg-ink/70 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-title"
      onClick={onClose}
    >
      <div
        data-testid="service-modal"
        className="max-h-[92vh] w-full max-w-md space-y-5 overflow-auto rounded-t-card bg-white p-6 shadow-lift sm:rounded-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gold-tint">
              <Icon className="h-5 w-5 text-ink" />
            </span>
            <div>
              <h3 id="service-title" className="text-lg font-bold leading-tight text-ink">
                {service.title}
              </h3>
              <p className="text-xs text-muted">{city}</p>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close" className="rounded-full p-1.5 text-muted hover:bg-canvas hover:text-ink">
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="text-sm leading-relaxed text-ink/75">{service.intro}</p>
        <ul className="space-y-2">
          {service.points.map((pt) => (
            <li key={pt} className="flex gap-2 text-sm text-ink">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-deep" />
              {pt}
            </li>
          ))}
        </ul>
        {action && (
          <button type="button" onClick={action.onClick} className="btn-secondary w-full">
            {action.label}
          </button>
        )}
        <EnquiryForm
          key={service.id}
          source={`SERVICE_${service.id.toUpperCase()}`}
          message={`${service.label} enquiry (${city}).`}
          submitLabel={service.cta}
        />
      </div>
    </div>
  );
}
