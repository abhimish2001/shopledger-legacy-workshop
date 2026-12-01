var assert = require('node:assert/strict');
var test = require('node:test');

var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function orderWith(items, coupon) {
  return {
    items: items,
    coupon: coupon || ''
  };
}

test('invoice total and GST match the billed pricing for an HSN-taxed item', function () {
  var items = [{ id: 1, name: 'Rice', hsn: '1006', price: 100, qty: 1 }];

  var billed = pricing.computeTotals(items, '');
  var printed = invoice.computeInvoiceFigures(orderWith(items));

  assert.equal(printed.subtotal, billed.subtotal);
  assert.equal(printed.tax, billed.tax);
  assert.equal(printed.total, billed.total);
  assert.equal(printed.rows[0].gstPercent, billed.lines[0].gstPercent);
});

test('invoice coupon discount and total match the billed pricing', function () {
  var items = [{ id: 1, name: 'Rice', hsn: '1006', price: 1000, qty: 1 }];

  var billed = pricing.computeTotals(items, 'SAVE10');
  var printed = invoice.computeInvoiceFigures(orderWith(items, 'SAVE10'));

  assert.equal(printed.discount, billed.discount);
  assert.equal(printed.tax, billed.tax);
  assert.equal(printed.total, billed.total);
});

test('invoice splits the billed GST into equal CGST and SGST', function () {
  var printed = invoice.computeInvoiceFigures(orderWith([
    { id: 1, name: 'Rice', hsn: '1006', price: 100, qty: 1 }
  ]));

  var billed = pricing.computeTotals([
    { id: 1, name: 'Rice', hsn: '1006', price: 100, qty: 1 }
  ], '');

  assert.equal(printed.cgst, billed.cgst);
  assert.equal(printed.sgst, billed.sgst);
  assert.equal(printed.cgst + printed.sgst, billed.tax);
});
