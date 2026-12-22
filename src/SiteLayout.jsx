import { sitePath } from './base.js';
import React, { useState } from 'react';
import './site-layout.css';
import { pages } from './site-pages.js';

const categoryLinks = [['All', 'All calculators'], ['Finance', 'Financial'], ['Health', 'Health'], ['Math', 'Math'], ['Everyday', 'Everyday']];
import { categoryUrl } from './routes.js';
function localClick(event, action) {
  if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); action(); }
}
function Brand({ onHome }) {
  return <a href={sitePath('/')} className="site-brand" aria-label="CalcHub home" onClick={event => localClick(event, onHome)}>
    <span className="brand-icon" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none"><rect x="5" y="2" width="14" height="20" rx="3" stroke="currentColor" strokeWidth="1.7" /><path d="M8 6h8M8 11h2m4 0h2M8 15h2m4 0h2M8 19h2m4 0h2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg></span>
    <span>Calc<span className="brand-accent">Hub</span></span>
  </a>;
}
function ThemeToggle() {
  function toggleTheme() {
    const root = document.documentElement;
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('calchub.theme', next); } catch { /* Session only */ }
  }
  return <button className="theme-toggle" type="button" onClick={toggleTheme}>
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path className="show-moon" d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>
      <g className="show-sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></g>
    </svg>
    <span className="show-moon">Switch to dark mode</span>
    <span className="show-sun">Switch to light mode</span>
  </button>;
}

export function SiteHeader({ category, onCategory, onHome, query, onSearch }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return <header className="site-header">
    <a className="skip-link" href="#main-content" onClick={event => { event.preventDefault(); document.getElementById('main-content')?.focus(); }}>Skip to content</a>
    <div className="site-header-inner">
      <Brand onHome={() => { setMenuOpen(false); onHome(); }} />
      <button className="mobile-menu-toggle" type="button" aria-controls="primary-navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(value => !value)}>{menuOpen ? 'Close' : 'Menu'}<span aria-hidden="true">{menuOpen ? '×' : '☰'}</span></button>
      <nav id="primary-navigation" className={`primary-navigation${menuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
        {categoryLinks.filter(([key]) => key !== 'All').map(([key, label]) => <a href={sitePath(categoryUrl(key))} key={key} aria-current={category === key ? 'page' : undefined} onClick={event => localClick(event, () => { setMenuOpen(false); onCategory(key); })}>{label}</a>)}
      </nav>
      <div className="header-search" role="search"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="1.8" /><path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg><input id="q" type="search" aria-label="Search calculators" placeholder="Find a calculator…" value={query} onChange={event => { setMenuOpen(false); onSearch(event.target.value); }} /></div>
      <ThemeToggle />
    </div>
    <div className="header-subline"><div><span>Small calculations. <strong>Clearer decisions.</strong></span><span className="header-note"><i aria-hidden="true" /> Free to use · No sign-up</span></div></div>
  </header>;
}
export function SiteFooter({ onCategory, onHome, navigate }) {
  const popular = [['mortgage-calculator', 'Mortgage calculator'], ['auto-loan-calculator', 'Auto loan calculator'], ['compound-interest-calculator', 'Compound interest'], ['retirement-calculator', 'Retirement calculator']];
  return <footer className="site-footer">
    <div className="site-footer-inner">
      <div className="footer-top">
        <div className="footer-brand"><Brand onHome={onHome} /><p>A little clarity for everyday numbers.<br />Free calculators for your money, health, learning, and life.</p><span className="footer-tag">Simple inputs. Useful answers.</span></div>
        <nav className="footer-links" aria-label="Browse categories"><h2>Explore</h2>{categoryLinks.map(([key, label]) => <a key={key} href={sitePath(categoryUrl(key))} onClick={event => localClick(event, () => onCategory(key))}>{label}</a>)}</nav>
        <nav className="footer-links" aria-label="Popular calculators"><h2>Popular calculators</h2>{popular.map(([id, label]) => <a key={id} href={sitePath(`/${id}.html`)} onClick={event => localClick(event, () => navigate(id))}>{label}</a>)}</nav>
        <div className="footer-about"><h2>Made for everyday use</h2><p>Explore the formulas, compare scenarios, and see how your numbers add up.</p><p className="footer-assumptions">Results depend on the inputs and assumptions shown in each calculator.</p></div>
      </div>
      <nav className="footer-policy-links" aria-label="Policies and contact">{Object.entries(pages).map(([id, page]) => <a key={id} href={sitePath(`/${id}.html`)}>{page.title}</a>)}<a href={sitePath('/sitemap.html')}>Sitemap</a></nav>
      <div className="footer-bottom"><p>© <span suppressHydrationWarning>{new Date().getFullYear()}</span> CalcHub. All rights reserved.</p><button type="button" onClick={() => { window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); document.querySelector('.site-header .site-brand')?.focus({ preventScroll: true }); }}>Back to top <span aria-hidden="true">↑</span></button></div>
    </div>
  </footer>;
}
