import {test} from 'node:test';
import assert from 'node:assert/strict';
import {acceptance, appendEntry, balance, checkEdit, cutAt, newShop, reconnect, reverseEntry, roughCut, sendChat, twoSum, validPair} from './demo-models.ts';

const sale = {id:'sale-1',quantities:[8,0,0],amount:1960000,credit:true};
test('an offline sale immediately changes inventory/debt and queues one immutable entry',()=>{
  const before=newShop(), after=appendEntry(before,sale);
  assert.equal(before.entries.length,0);
  assert.deepEqual(balance(after),{stock:[16,16,8],revenue:1960000,debt:1960000,pending:1});
  assert.equal(after.online,false);
});
test('replaying a command cannot move stock or debt twice, before or after reconnect',()=>{
  const offline=appendEntry(newShop(),sale);
  assert.strictEqual(appendEntry(offline,{...sale}),offline);
  const online=reconnect(offline);
  assert.strictEqual(appendEntry(online,{...sale}),online);
  assert.equal(balance(online).pending,0);
  assert.equal(online.entries.length,1);
  assert.deepEqual(online.entries[0],sale);
});
test('a return restores inventory/debt without erasing the sale or allowing two refunds',()=>{
  const sold=appendEntry(newShop(),sale), returned=appendEntry(sold,reverseEntry(sale,'refund-1'));
  assert.deepEqual(balance(returned),{stock:[24,16,8],revenue:0,debt:0,pending:2});
  assert.deepEqual(returned.entries[0],sale);
  assert.strictEqual(appendEntry(returned,reverseEntry(sale,'refund-2')),returned);
});
test('cash sales do not invent customer debt and new online sales are acknowledged',()=>{
  const shop=appendEntry(reconnect(newShop()),{...sale,credit:false});
  assert.equal(balance(shop).debt,0);assert.equal(balance(shop).pending,0);
});
test('a flagged message never spends quota, even at the limit',()=>{
  assert.deepEqual(sendChat({used:2,limit:2},true),{used:2,limit:2,result:'moderated'});
});
test('quota exhaustion blocks generation; subscription entitlement preserves prior usage',()=>{
  const first=sendChat({used:0,limit:2},false), second=sendChat(first,false), third=sendChat(second,false);
  assert.equal(third.result,'quota');assert.equal(third.used,2);
  const plus=sendChat({...third,limit:5},false);
  assert.equal(plus.result,'sent');assert.equal(plus.used,3);
});
test('the deliberately flawed algorithm is rejected for duplicate values and no-solution input',()=>{
  assert.equal(validPair([3,3],6,twoSum([3,3],6,false)),false);
  assert.equal(validPair([1,2,5],10,twoSum([1,2,5],10,false)),false);
  assert.equal(validPair([2,7,11,15],9,twoSum([2,7,11,15],9,false)),true);
});
test('the fixed algorithm satisfies the locked cases and varied custom inputs',()=>{
  for(const {nums,target} of [...acceptance,{nums:[-4,0,6,7],target:3},{nums:[0,0],target:0},{nums:[2],target:4},{nums:[1,1,1],target:5}]) {
    assert.ok(validPair(nums,target,twoSum(nums,target,true)),`${nums} → ${target}`);
  }
});
test('the independent pair validator refuses a reused index and incorrect sum',()=>{
  assert.equal(validPair([3,3],6,[0,0]),false);
  assert.equal(validPair([3,3],6,[0,1]),true);
  assert.equal(validPair([2,7],9,null),false);
  assert.equal(validPair([2,7],8,[0,1]),false);
});
test('edit validation catches the unplanned flash and the review fix removes only that cut',()=>{
  assert.deepEqual(checkEdit(roughCut),['flash']);
  const reviewed=roughCut.filter(c=>c.planned);
  assert.deepEqual(checkEdit(reviewed),[]);
  assert.equal(roughCut.length,4);assert.equal(reviewed.length,3);
  assert.equal(cutAt(roughCut,3.05).id,'flash');
  assert.equal(cutAt(reviewed,3.05).id,'turn');
  assert.equal(cutAt(reviewed,9).id,'ending');
});
