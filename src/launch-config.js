const missing = value => typeof value !== 'string' || !value.trim() ||
  /[<>]|\b(?:placeholder|TBD|TODO|replace|example|demo|changeme|yourdomain|yourcompany)\b/i.test(value);
function httpsUrl(value, originOnly=false) {
  try {
    const u = new URL(value);
    return !missing(value) && u.protocol==='https:' && !u.username && !u.password && !u.hostname.endsWith(".") &&
      u.hostname.includes('.') && !/(^|\.)(?:localhost|invalid|test|example|github\.io)$|^127\./i.test(u.hostname) &&
      (!originOnly || value===u.origin || value===u.origin+'/');
  } catch { return false; }
}

export function launchErrors(c) {
  const errors=[];
  if (c.demo!==false) errors.push('Keep demo enabled until launch, then set demo to false.');
  if (c.publicDetailsConfirmed!==true) errors.push('Confirm the public operator, contact mailbox and host details.');
  if (missing(c.owner)) errors.push('Confirm the public operator name.');
  if (missing(c.email) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) errors.push('Enter a working contact email.');
  if (!httpsUrl(c.origin,true)) errors.push('Provide the final HTTPS origin without a path, query or fragment.');
  if (missing(c.hostingProvider) || !httpsUrl(c.hostingPrivacyUrl) || missing(c.logRetention) || missing(c.contactRetention))
    errors.push('Provide the actual host, HTTPS privacy URL and both retention policies.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(c.policyDate) || !Number.isFinite(Date.parse(c.policyDate)) ||
      new Date(c.policyDate).toISOString().slice(0,10)!==c.policyDate || c.policyDate>new Date().toISOString().slice(0,10)) errors.push('Enter a valid policy review date.');
  if (c.policiesReviewed!==true) errors.push('Review the actual policies before setting policiesReviewed to true.');
  return errors;
}
