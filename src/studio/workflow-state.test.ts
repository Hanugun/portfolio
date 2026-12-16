import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorkflowState, cropGeometry } from './workflow-state.ts';

const flows = { phone:{steps:[{id:'guide',next:'chat'},{id:'chat',next:'guide'}]},tv:{steps:[{id:'pair',next:'art'},{id:'art',next:'pair'}]} };
test('each object remembers its own captured workflow position', () => {
  const state=createWorkflowState(flows);
  assert.equal(state.select('phone','chat'),true);
  assert.equal(state.select('tv','art'),true);
  assert.deepEqual(state.current,{phone:'chat',tv:'art'});
  state.reset('phone');
  assert.deepEqual(state.current,{phone:'guide',tv:'art'});
});
test('a target from another object cannot change the current screen', () => {
  const state=createWorkflowState(flows);
  assert.equal(state.select('phone','pair'),false);
  assert.equal(state.current.phone,'guide');
});
test('broken or ambiguous source navigation is rejected rather than silently showing the wrong screen', () => {
  assert.throws(()=>createWorkflowState({a:{steps:[{id:'a',next:'missing'}]}}),/Broken workflow link/);
  assert.throws(()=>createWorkflowState({a:{steps:[{id:'same'},{id:'same'}]}}),/Invalid workflow/);
  assert.throws(()=>createWorkflowState({a:{steps:[]}}),/Invalid workflow/);
});
test('on-screen controls can return to supplied states but cannot link to missing or other-project captures', () => {
  const phone={steps:[{id:'order'},{id:'checkout'}],screenLinks:{order:[{target:'checkout'}],checkout:[{target:'order'}]}};
  const state=createWorkflowState({phone});
  for (const target of ['checkout','order']) {
    assert.equal(state.select('phone',target),true);
    assert.equal(state.current.phone,target);
  }
  assert.throws(()=>createWorkflowState({phone:{...phone,screenLinks:{checkout:[{target:'missing'}]}}}),/Broken screen link/);
  assert.throws(()=>createWorkflowState({phone:{...phone,screenLinks:{missing:[{target:'order'}]}}}),/Broken screen link/);
  assert.throws(()=>createWorkflowState({phone:{...phone,screenLinks:{checkout:[{target:'art'}]}},tv:{steps:[{id:'art'}]}}),/Broken screen link/);
});
test('detail camera preserves the exact requested original pixels', () => {
  for (const r of [[0,15,41,83],[40,16,59,53],[40,67,59,32],[33,5,67,12]] as const) {
    const g=cropGeometry(r,1600,1025);
    // A 100px-wide crop window is enough to verify both source corners.
    const windowWidth=100, windowHeight=windowWidth/g.aspect;
    const imageWidth=windowWidth*g.width/100, imageHeight=imageWidth*1025/1600;
    const originX=windowWidth*g.left/100, originY=windowHeight*g.top/100;
    assert.ok(Math.abs(originX+imageWidth*r[0]/100)<1e-8);
    assert.ok(Math.abs(originY+imageHeight*r[1]/100)<1e-8);
    assert.ok(Math.abs(originX+imageWidth*(r[0]+r[2])/100-windowWidth)<1e-8);
    assert.ok(Math.abs(originY+imageHeight*(r[1]+r[3])/100-windowHeight)<1e-8);
  }
});
test('invalid crop windows cannot create inverted, empty or out-of-source images', () => {
  for (const r of [[0,0,0,10],[0,0,10,-1],[-1,0,10,10],[95,0,10,10]] as const) assert.throws(()=>cropGeometry(r,1600,1025));
});
