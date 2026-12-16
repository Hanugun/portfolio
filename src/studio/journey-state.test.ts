import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createJourneyState } from './journey-state.ts';

const tasks = {
  shop: [{id:'sale', stages:[{screen:'empty'},{screen:'paid'}]}, {id:'stock', stages:[{screen:'cargo'},{screen:'receipt'}]}],
  reflection: [{id:'review', stages:[{screen:'mood'},{screen:'saved'}]}],
};
const captures = {shop:{steps:['empty','paid','cargo','receipt'].map(id=>({id}))},reflection:{steps:['mood','saved'].map(id=>({id}))}};

test('finishing a sale does not jump to an unrelated stock task',()=>{
  const state=createJourneyState(tasks,captures);
  assert.equal(state.select('shop','paid'),true);
  assert.equal(state.view('shop').next,undefined);
  assert.equal(state.view('shop').journey.id,'sale');
});
test('the explicit completion action opens the next task at its beginning and wraps',()=>{
  const state=createJourneyState(tasks,captures);
  state.select('shop','receipt');state.choose('shop','sale');state.select('shop','paid');
  assert.equal(state.view('shop').following?.id,'stock');
  assert.equal(state.advanceTask('shop'),true);
  assert.equal(state.view('shop').journey.id,'stock');
  assert.equal(state.view('shop').stage.screen,'cargo');
  assert.equal(state.advanceTask('shop'),true);
  assert.equal(state.view('shop').journey.id,'sale');
  assert.equal(state.view('shop').stage.screen,'empty');
  assert.equal(state.view('reflection').following,undefined);
  assert.equal(state.advanceTask('reflection'),false);
  assert.equal(state.view('reflection').stage.screen,'mood');
});
test('tasks and projects retain independent progress and restart only the chosen task',()=>{
  const state=createJourneyState(tasks,captures);
  state.select('shop','paid');state.choose('shop','stock');state.select('shop','receipt');state.select('reflection','saved');
  state.choose('shop','sale');assert.equal(state.view('shop').stage.screen,'paid');state.reset('shop');
  assert.equal(state.view('shop').stage.screen,'empty');state.choose('shop','stock');
  assert.equal(state.view('shop').stage.screen,'receipt');assert.equal(state.view('reflection').stage.screen,'saved');
});
test('native navigation can explicitly enter another task, but not a different project or missing screen',()=>{
  const state=createJourneyState(tasks,captures);
  assert.equal(state.select('shop','receipt'),true);assert.equal(state.view('shop').journey.id,'stock');
  assert.equal(state.select('shop','saved'),false);assert.equal(state.choose('shop','missing'),false);
  assert.equal(state.view('shop').stage.screen,'receipt');
});
test('a task cannot publish a missing, empty or repeated capture sequence',()=>{
  for(const stages of [[],[{screen:'missing'}],[{screen:'empty'},{screen:'empty'}]]){
    assert.throws(()=>createJourneyState({shop:[{id:'bad',stages}]},{shop:captures.shop}));
  }
  assert.throws(()=>createJourneyState({shop:[tasks.shop[0],tasks.shop[0]]},{shop:captures.shop}));
});
