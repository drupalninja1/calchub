import { sitePath } from './base.js';
import React from 'react';
import { byId } from './routes.js';
export function ToolLink({ tool, navigate, children, className }) {
  return <a className={className} href={sitePath(byId.get(tool.id).path)} onClick={event => {
    if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); navigate(tool.id); }
  }}>{children || tool.name}</a>;
}
