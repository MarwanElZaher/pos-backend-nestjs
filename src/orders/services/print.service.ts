import { Printer } from '@node-escpos/core';
const USBAdapter =
  require('@node-escpos/usb-adapter').default ||
  require('@node-escpos/usb-adapter');
import { Order } from '../orders.entity';
import { Logger } from '@nestjs/common';
import { Shift } from 'src/shifts/shifts.entity';
const moment = require('moment').default || require('moment');

const padText = (
  text: string,
  length: number,
  alignment: string = 'left',
): string => {
  // Ensure the text does not exceed the maximum length
  const paddedText = text.length > length ? text.substring(0, length) : text;

  if (alignment === 'right') {
    // Pad on the left for right alignment
    return ' '.repeat(length - paddedText.length) + paddedText;
  }

  // Pad on the right for left alignment
  return paddedText + ' '.repeat(length - paddedText.length);
};

export const PrinterServcie = async (order: Order) => {
  const device = new USBAdapter(0x0483, 0x5740); // Replace with your USB Vendor ID and Product ID
  const options = { encoding: 'GB18030' }; // Default encoding or set it to what you need
  console.log('order', order);
  device.open((error) => {
    if (error) {
      return console.error('Error opening USB device:', error);
    }

    try {
      const printer = new Printer(device, options);
      if (!printer || typeof printer.text !== 'function') {
        console.error('Printer is not initialized correctly.');
        return;
      }
      printer.size(2, 2).text('DD"s Kitchen');
      printer
        .size(1, 1)
        .text(`${moment(order?.date).format('YYYY-MM-DD HH:mm:ss')}`)
        .text(`shift: ${order?.shift.username}`)
        .text(`Order #: ${order?.order_number}`)
        .text(`Payment Method: ${order?.payment_method}`)
        .text(`Customer: ${order?.customer.name}`)
        .text(`Phone: ${order?.customer?.phone_number}`)
        .text(`Address: ${order?.address?.address}`)
        .text(`Delivery Time: ${order?.delivery_time}`)
        .text(`Customer Comment: ${order?.comment}`)
        .text('---------------------------------------------')

        .text('\n'); // Adding extra line for spacing between sections

      // Print Table Header
      printer
        .size(1, 1)
        .text(
          padText('Item', 20) +
          padText('Qty', 6, 'right') +
          padText('Price', 10, 'right') +
          padText('Total', 10, 'right'),
        )
        .text('---------------------------------------------')
        .text('\n'); // Adding extra line for spacing between sections

      // Prepare and Print Each Item
      order.items.forEach((item) => {
        const itemName = padText(item.name, 20); // Fixed width for item name (left aligned)
        const itemCount = padText(item.count.toString(), 6, 'right'); // Fixed width for quantity (right aligned)
        const itemPrice = padText(` ${item.price.toFixed(2)}`, 10, 'right'); // Fixed width for price (right aligned)
        const itemTotal = padText(
          ` ${(item.count * item.price).toFixed(2)}`,
          10,
          'right',
        ); // Fixed width for total (right aligned)

        printer
          .size(1, 1)
          .text(itemName + itemCount + itemPrice + itemTotal)
          .text('\n');
      });

      // Print Total

      printer
        .size(1, 1)
        .text('=============================================')
        .text('\n')
        .text(padText('Total:', 26, 'right') + '  ' + order.total_amount.toFixed(2)) // Aligning total
        .text('\n')
        .text(padText('Discount:', 26, 'right') + '  ' + ' % ' + order.discount.toFixed(2)) // Aligning discount
        .text('\n')
        .text(padText('Total After Discount:', 26, 'right') + '  ' + order.total_amount_after_discount.toFixed(2)) // Aligning total after discount
        .text('\n')
      // Cut and close the printer
      printer.cut(true, 2).close();
    } catch (err) {
      Logger.error('Error during printing:', err);
    }
  });
};

export const PrintShiftSummary = async (data: Shift) => {
  const device = new USBAdapter(0x0483, 0x5740); // Replace with your USB Vendor ID and Product ID
  const options = { encoding: 'GB18030' }; // Default encoding or set it to what you need
  device.open((error) => {
    if (error) {
      return console.error('Error opening USB device:', error);
    }

    try {
      const printer = new Printer(device, options);
      if (!printer || typeof printer.text !== 'function') {
        console.error('Printer is not initialized correctly.');
        return;
      }
      // printer.cashdraw(2)
      // Print Title
      printer
        .text('DD"s Kitchen')
        .text(`User: ${data.username}`)
        .text(
          `Open At: ${moment(data.openDatetime).format('YYYY-MM-DD HH:mm:ss')}`,
        )
        .text(
          `Close At: ${moment(data.closeDatetime).format('YYYY-MM-DD HH:mm:ss')}`,
        )
        .text('\n');

      // Print Table Header
      printer.text('---------------------------------------------').text('\n');

      printer
        .text(`CASH: ${data.cash}`)
        .text(`VISA: ${data.visa}`)
        .text(`INSTAPAY: ${data.instapay}`)
        .text(`TOTAL PAYEMNTS: ${data.totalPayment}`)
        .text('\n');

      printer.text('---------------------------------------------').text('\n');

      printer
        .text(`OPENING AMOUNT: ${data.openingAmount}`)
        .text(`CLOSING AMOUNT: ${data.closingAmount}`)
        .text(`ESTIMATED CASH: ${data.estimatedCashInRegister}`);
      if (data.shortageAmount > 0) {
        printer
          .text(`CASH SURPLUS: ${data.shortageAmount}`)
          .text('\n');
      } else {
        printer
          .text(`CASH SHORTAGE: ${Math.abs(data.shortageAmount)}`)
          .text('\n');
      }

      // Cut and close the printer
      printer.cut(true, 2).close();
    } catch (err) {
      Logger.error('Error during printing:', err);
    }
  });
};
