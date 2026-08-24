import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ClassQuotaSwitch } from '@/components/rail/ClassQuotaSwitch';
import en from '@/i18n/en.json';
import hi from '@/i18n/hi.json';
import { freshSession } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';

describe('Feature B9 — Full Hindi Bilingual Coverage', () => {
  it('enforces exact key set equality between en.json and hi.json', () => {
    const enKeys = Object.keys(en).sort();
    const hiKeys = Object.keys(hi).sort();

    expect(enKeys).toEqual(hiKeys);
  });

  it('renders ClassQuotaSwitch in English at locale: en', () => {
    useSessionStore.setState({
      session: freshSession('happy_path_confirmed'),
      locale: 'en',
    });

    render(
      <ClassQuotaSwitch
        classes={['3A', '2A', '1A']}
        selectedClass="3A"
        onClassChange={() => {}}
        selectedQuota="GN"
        onQuotaChange={() => {}}
      />
    );

    expect(screen.getByText('Class')).toBeInTheDocument();
    expect(screen.getByText('Quota')).toBeInTheDocument();
    expect(screen.getByText('General')).toBeInTheDocument();
    expect(screen.getByText('Tatkal')).toBeInTheDocument();
  });

  it('renders ClassQuotaSwitch in Hindi at locale: hi', () => {
    useSessionStore.setState({
      session: freshSession('happy_path_confirmed'),
      locale: 'hi',
    });

    render(
      <ClassQuotaSwitch
        classes={['3A', '2A', '1A']}
        selectedClass="3A"
        onClassChange={() => {}}
        selectedQuota="GN"
        onQuotaChange={() => {}}
      />
    );

    expect(screen.getByText('क्लास')).toBeInTheDocument();
    expect(screen.getByText('कोटा')).toBeInTheDocument();
    expect(screen.getByText('सामान्य')).toBeInTheDocument();
    expect(screen.getByText('तत्काल')).toBeInTheDocument();
  });
});
