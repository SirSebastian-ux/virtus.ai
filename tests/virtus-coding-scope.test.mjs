import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { getDirectCodingReply, VIRTUS_CODING_SCOPE } from '../lib/virtus-coding-scope.mjs';
test('direct coding requests are declined', () => {
  for (const input of ['Create the code.','Please write me some code','Can you write a Python script to sort a list?', 'Fix this code','Code a website','Generate an SQL query']) assert.match(getDirectCodingReply(input), /doesn’t write or fix software code/);
});
test('regular chat and non-coding use of code are not intercepted', () => {
  for (const input of ['Write a code of conduct for our office','Create a code of ethics','Fix this script for my video','Refactor our training program','Create a training outline','What is JavaScript?','Explain what this error means','Translate this into Portuguese','Help me coach a supervisor','Draft a brief for my developer','What is the dress code?']) assert.equal(getDirectCodingReply(input), null);
});
test('chat policy covers indirect requests and is wired before the model', () => {
  const route = readFileSync(new URL('../app/api/chat/route.js', import.meta.url), 'utf8');
  assert.match(VIRTUS_CODING_SCOPE, /across all plans, languages/);
  assert.match(route, /instructions: \x60\$\{VIRTUS_CODING_SCOPE\}/);
  assert.ok(route.indexOf('const codingReply = getDirectCodingReply(message)') < route.indexOf('client.responses.create(virtusRequest)'));
  assert.doesNotMatch(route, /software question, coding question|step-by-step coding plan/);
});
