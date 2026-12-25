'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const mail=fs.readFileSync('community/email-templates/recovery.html','utf8');
assert(mail.includes('omni-circular-gold.webp'));
assert(mail.includes('THE OMNIARCH')&&mail.includes('GU ZHEN REN ENCYCLOPAEDIA'));
assert.equal((mail.match(/\{\{ \.ConfirmationURL \}\}/g)||[]).length,1);
assert(mail.includes('Reset password</a>')&&mail.includes('If you didn’t request a password reset'));
assert(!mail.includes('Confirm email address</a>'));
console.log('PASS: branded password reset email retains Supabase confirmation link');
