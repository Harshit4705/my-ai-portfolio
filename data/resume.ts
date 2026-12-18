/**
 * Everything the site says about you lives in /content as plain JSON, edited
 * through the /admin page (Decap CMS). This file only gives that content types
 * and a few derived values, so components never hard-code a company or city.
 */
import profile from '@/content/profile.json';
import experienceFile from '@/content/experience.json';
import projectsFile from '@/content/projects.json';
import skillsFile from '@/content/skills.json';
import recognitionFile from '@/content/recognition.json';

export type Experience = {
    role: string;
    company: string;
    start: string;
    end: string;
    location: string;
    summary: string;
    points: string[];
    stack: string[];
};

export type Project = {
    title: string;
    blurb: string;
    points: string[];
    tech: string[];
    /** set for work done at a job: grouped under "At <company>" */
    company?: string;
    /** shown in the row; work projects without a date show their company instead */
    date?: string;
    /** public code or demo; internal client work has none */
    link?: string;
    linkLabel?: string;
    image?: string;
};

export type Stat = { value: number; suffix: string; label: string; decimals?: number };

/** Decap writes empty optional fields as "" (or leaves them out); treat both as missing. */
const clean = <T extends object>(o: T): T =>
    Object.fromEntries(Object.entries(o).filter(([, v]) => v !== '' && v !== null && v !== undefined)) as T;

const p = profile as typeof profile & { company?: string; city?: string };

export const resumeData = {
    ...p,
    /** current employer; leave empty in /admin when between jobs */
    company: (p.company ?? '').trim(),
    city: (p.city ?? '').trim(),
    /** "AI Engineer at Mastek", or just "AI Engineer" with no current company */
    role: p.company?.trim() ? `${p.title} at ${p.company.trim()}` : p.title,
    stats: (p.stats as Stat[]).map(clean),
    experience: (experienceFile.items as Experience[]).map(clean),
    projects: (projectsFile.items as Project[]).map(clean),
    skills: skillsFile.groups as { group: string; items: string[] }[],
    education: recognitionFile.education as { school: string; degree: string; date: string; score: string }[],
    achievements: recognitionFile.achievements as { title: string; org: string; date: string }[],
};
