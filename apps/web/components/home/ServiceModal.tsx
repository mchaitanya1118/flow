'use client';

import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { EnquiryForm } from './EnquiryForm';
import { LeadDialog } from './LeadDialog';

export interface ServiceInfo {
  id: string;
  label: string;
  icon: LucideIcon;
  title: string;
  intro: string;
  points: string[];
  cta: string;
  options?: { label: string; values: string[] };
}

export interface ServiceModalProps {
  service: ServiceInfo;
  city: string;
  onClose: () => void;
  /** Optional extra action, e.g. jump to the on-page valuation tool. */
  action?: { label: string; onClick: () => void };
}

export function ServiceModal({ service, city, onClose, action }: ServiceModalProps) {
  return (
    <LeadDialog
      titleId="service-title"
      testId="service-modal"
      icon={service.icon}
      eyebrow={`Services · ${city}`}
      title={service.title}
      intro={service.intro}
      points={service.points}
      formTitle="Get a free call back"
      formSubtitle="Share a few details and an expert will reach out."
      onClose={onClose}
    >
      <EnquiryForm
        key={service.id}
        source={`SERVICE_${service.id.toUpperCase()}`}
        message={`${service.label} enquiry (${city}).`}
        submitLabel={service.cta}
        options={service.options}
        onDone={onClose}
      />
      {action && (
        <button type="button" onClick={action.onClick} className="mt-4 w-full text-center text-sm font-semibold text-brand hover:underline">
          {action.label} →
        </button>
      )}
    </LeadDialog>
  );
}
