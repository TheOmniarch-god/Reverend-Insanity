'use strict';
// Local design model only. Identity, roles, visibility and time must be trusted by a real server.
// Nothing here authenticates, persists, rate-limits, or enforces database/storage access.
const active = actor => !!(actor && typeof actor.id === 'string' && actor.id.length && actor.active === true);
const moderator = actor => active(actor) && actor.restricted === false && (actor.role === 'moderator' || actor.role === 'admin');
const id = value => typeof value === 'string' && value.length > 0 && value.length <= 100;
const reason = value => typeof value === 'string' && value.trim().length > 0 && value.length <= 1000;
const writable = env => env && env.writesEnabled === true;
function createReport(actor, content, input, env) {
  if (!canParticipate(actor, env) || !content || !id(content.id) || content.visibility !== 'visible' || !input || !reason(input.reason)) throw Error('denied');
  // IDs, status and reporter identity are assigned from trusted context, not input.
  if (!id(env.newReportId)) throw Error('denied');
  return {id:env.newReportId, contentId:content.id, reporterId:actor.id, reason:input.reason.trim(), status:'open'};
}
function canViewReport(actor, report) {
  return !!(report && active(actor) && (moderator(actor) || actor.id === report.reporterId));
}
function resolveReport(actor, report, env) {
  if (!moderator(actor) || !writable(env) || !report || report.status !== 'open') throw Error('denied');
  return {...report, status:'resolved'};
}
function setVisibility(actor, content, visibility, env) {
  if (!moderator(actor) || !writable(env) || !content || !['visible','hidden'].includes(content.visibility) || !['visible','hidden'].includes(visibility) || visibility === content.visibility) throw Error('denied');
  return {...content, visibility};
}
function canReadContent(content) {
  return !!(content && content.visibility === 'visible');
}
function setRestriction(actor, account, restricted, env) {
  // Restricting accounts is admin-only in this model; privilege assignment is not modeled.
  if (!active(actor) || actor.restricted !== false || actor.role !== 'admin' || !writable(env) || !account || !id(account.id) || account.id === actor.id || account.role !== 'member' || typeof restricted !== 'boolean' || typeof account.restricted !== 'boolean' || account.restricted === restricted) throw Error('denied');
  return {...account, restricted};
}
function canParticipate(actor, env) {
  return !!(active(actor) && actor.restricted === false && writable(env));
}
module.exports = {createReport, canViewReport, resolveReport, setVisibility, canReadContent, setRestriction, canParticipate};
