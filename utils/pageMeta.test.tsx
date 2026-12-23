import { readFileSync } from 'node:fs';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { getPageMeta, isKnownPath, PUBLIC_PAGES, usePageMeta } from './pageMeta';

const Page = ({ path }: { path: string }) => { usePageMeta(path); return null; };

describe('page titles and addresses', () => {
  it('gives every public page its own title, description and address', () => {
    const metas = Object.keys(PUBLIC_PAGES).map(getPageMeta);
    expect(new Set(metas.map((meta) => meta.title)).size).toBe(metas.length);
    expect(new Set(metas.map((meta) => meta.description)).size).toBe(metas.length);
    expect(getPageMeta('/help/').canonical).toBe('https://demiwuraks2.co.uk/help');
  });

  it('knows every route in the app, and no others', () => {
    const app = readFileSync('App.tsx', 'utf8');
    const routes = [...app.matchAll(/<Route path="(\/[^"]*)"/g)].map((match) => match[1]);
    expect(routes.length).toBeGreaterThan(30);
    expect(routes.filter((route) => !isKnownPath(route))).toEqual([]);
    expect(isKnownPath('/nothing-here')).toBe(false);
  });

  it('lists every public page in the sitemap, and nothing private', () => {
    const sitemap = readFileSync('public/sitemap.xml', 'utf8');
    const listed = [...sitemap.matchAll(/<loc>https:\/\/demiwuraks2\.co\.uk([^<]*)<\/loc>/g)].map((match) => match[1]);
    expect(listed.sort()).toEqual(['/', '/login', ...Object.keys(PUBLIC_PAGES)].sort());
  });

  it('updates the page and keeps missing pages out of search results', () => {
    document.head.innerHTML = '<meta name="description" content=""><meta name="robots" content=""><link rel="canonical" href="https://demiwuraks2.co.uk/">';
    const view = render(<Page path="/nothing-here" />);
    expect(document.title).toBe('Page not found | DemiWura');
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex');
    expect(document.querySelector('link[rel="canonical"]')).toBeNull();
    view.rerender(<Page path="/contact" />);
    expect(document.title).toBe('Contact us | DemiWura');
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://demiwuraks2.co.uk/contact');
  });
});
