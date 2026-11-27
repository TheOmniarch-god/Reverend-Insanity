'use strict';
// Executable design model ONLY. Not authentication, persistence, or a security boundary.
// All actor, role, revision and deployment inputs must eventually come from trusted server-side sources.
const crypto = require('node:crypto');
const revision = value => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value);
const text = (value, max) => typeof value === 'string' && value.trim().length > 0 && value.length <= max;
const reviewer = actor => actor && (actor.role === 'moderator' || actor.role === 'admin');
const member = actor => actor && typeof actor.id === 'string' && actor.id.length > 0 && actor.active === true;
const digest = item => crypto.createHash('sha256').update(JSON.stringify([item.pageId, item.section, item.proposal, item.source, item.baseRevision])).digest('hex');
function canView(actor, item) {
  return !!(member(actor) && item && (reviewer(actor) || actor.id === item.authorId));
}
function create(actor, input, env) {
  if (!member(actor) || !env.writesEnabled || !env.eligiblePages.has(input.pageId) || !revision(env.currentRevision) || input.baseRevision !== env.currentRevision || !text(input.section,100) || !text(input.proposal,3000) || !text(input.source,1500)) throw Error('denied');
  return {pageId:input.pageId, authorId:actor.id, section:input.section.trim(), proposal:input.proposal.trim(), source:input.source.trim(), baseRevision:input.baseRevision, status:'pending', approvedDigest:null, publishedRevision:null};
}
function revise(actor, item, input, env) {
  if (!member(actor) || !env.writesEnabled || actor.id !== item.authorId || !['pending','changes_requested'].includes(item.status) || !env.eligiblePages.has(item.pageId) || !revision(env.currentRevision) || input.baseRevision !== env.currentRevision || !text(input.section,100) || !text(input.proposal,3000) || !text(input.source,1500)) throw Error('denied');
  return {...item, section:input.section.trim(), proposal:input.proposal.trim(), source:input.source.trim(), baseRevision:input.baseRevision, status:'pending', approvedDigest:null};
}
function review(actor, item, decision, env) {
  if (!member(actor) || !reviewer(actor) || !env.writesEnabled || item.status !== 'pending' || !['approve','request_changes','decline'].includes(decision)) throw Error('denied');
  // Approval must always be based on the current source; stale proposals need revision.
  if (decision === 'approve' && (!revision(env.currentRevision) || item.baseRevision !== env.currentRevision || !env.eligiblePages.has(item.pageId))) throw Error('stale');
  return {...item, status:{approve:'approved',request_changes:'changes_requested',decline:'declined'}[decision], approvedDigest:decision === 'approve' ? digest(item) : null};
}
function publish(actor, item, deployment, env) {
  // The real implementation must verify deployed evidence outside client control, atomically.
  if (!member(actor) || actor.role !== 'publisher' || !env.writesEnabled || item.status !== 'approved' || item.approvedDigest !== digest(item) || !deployment || deployment.verified !== true || deployment.reviewedBaseRevision !== item.baseRevision || !revision(deployment.revision) || deployment.revision === item.baseRevision || deployment.includesApprovedChange !== true) throw Error('denied');
  return {...item, status:'published', publishedRevision:deployment.revision};
}
module.exports = {canView,create,revise,review,publish};
