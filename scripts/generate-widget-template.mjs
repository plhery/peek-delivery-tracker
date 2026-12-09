// The Windows widget's Adaptive Card template, public/widgets/parcels.json, which the Widgets Board draws with the data
// src/lib/widgetBoardSnapshot.ts words (src/lib/widgetBoard.ts has its shape). Run: npm run widget-template
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const templatePath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'widgets', 'parcels.json');

const execute = (verb) => ({ type: 'Action.Execute', verb });
// Expressions, each written out whole as `${...}`.
const bound = (expression) => `\${${expression}}`;
const bySize = (field) => `if($host.widgetSize == 'small', small${field}, if($host.widgetSize == 'large', large${field}, medium${field}))`;
// The board says its theme; where it doesn't, the theme of the app's page.
const themed = (picture) => bound(`if($host.hostTheme == 'dark' || ($host.hostTheme != 'light' && $root.theme == 'dark'), ${picture}.dark, ${picture}.light)`);
// A surface: the carrier's colour in the board's theme, else the one its background shows through.
const surface = (field) => `if($host.hostTheme == 'dark', ${field('dark')}, if($host.hostTheme == 'light', ${field('light')}, ${field('any')}))`;
const surfaced = (picture) => bound(surface((theme) => `${picture}.${theme}`));
const status = (extra = {}) => ({ type: 'TextBlock', text: '${status}', size: 'Small', color: '${tone}', isSubtle: "${tone == 'Default'}", maxLines: 1, spacing: 'None', ...extra });
const ai = { type: 'TextBlock', $when: "${ai != ''}", text: '${ai}', size: 'Small', isSubtle: true, maxLines: 1, spacing: 'None' };
// The carrier's mark and the day across the top.
const topRow = {
  type: 'ColumnSet', spacing: 'None',
  columns: [
    { type: 'Column', width: 'auto', verticalContentAlignment: 'Center', items: [{ type: 'Image', url: themed('mark'), height: '14px', altText: '' }] },
    {
      type: 'Column', width: 'stretch', spacing: 'Small', verticalContentAlignment: 'Center',
      items: [{ type: 'TextBlock', $when: "${day != ''}", text: '${day}', size: 'Small', isSubtle: true, horizontalAlignment: 'Right', maxLines: 1 }],
    },
  ],
};
const name = { type: 'TextBlock', text: '${name}', weight: 'Bolder', maxLines: 1, spacing: 'None' };
const inset = { type: 'Column', $when: '${inset}', width: '10px', spacing: 'None', items: [] };
// A card or a pass: the top row, then the words at the foot of the space under it, beside a card's Pip.
const tile = {
  type: 'Container', $data: '${tiles}', spacing: '${spacing}', minHeight: '${height}', verticalContentAlignment: 'Center',
  backgroundImage: { url: surfaced('surface'), fillMode: 'Cover' },
  selectAction: execute('${verb}'),
  items: [{
    type: 'ColumnSet', spacing: 'None',
    columns: [
      inset,
      {
        type: 'Column', width: 'stretch', spacing: 'None', verticalContentAlignment: 'Top',
        items: [
          topRow,
          {
            type: 'ColumnSet', spacing: 'None', minHeight: '${foot}',
            columns: [
              { type: 'Column', $when: '${!wide}', width: 'stretch', verticalContentAlignment: 'Bottom', items: [name, status(), ai] },
              { type: 'Column', $when: '${wide}', width: 'stretch', verticalContentAlignment: 'Bottom', items: [name] },
              { type: 'Column', $when: '${wide}', width: 'auto', spacing: 'Small', verticalContentAlignment: 'Bottom', items: [{ ...status(), horizontalAlignment: 'Right' }] },
              {
                type: 'Column', $when: '${pip != null}', width: 'auto', spacing: 'Small', verticalContentAlignment: 'Bottom',
                items: [{ type: 'Image', url: themed('pip'), width: '${pip.width}', height: '${pip.height}', altText: '' }],
              },
            ],
          },
        ],
      },
      inset,
    ],
  }],
};
const BOX = { small: '82px', medium: '240px', large: '398px' };
const boxHeight = `\${if($host.widgetSize == 'small', '${BOX.small}', if($host.widgetSize == 'large', '${BOX.large}', '${BOX.medium}'))}`;
// A row's truck, and the room it takes before the names, which the line for the others lines up with.
const truckRoom = "${if(compact, '24px', '28px')}";
export const template = {
  type: 'AdaptiveCard',
  $schema: 'http://adaptivecards.io/schemas/adaptive-card.json',
  version: '1.5',
  backgroundImage: { url: bound(surface((theme) => bySize(`.background.${theme}`))), fillMode: 'Cover' },
  selectAction: execute('open'),
  body: [{
    type: 'Container', $data: bound(bySize('')),
    items: [
      // Nothing on the way: what the app's list says then, and a tap adds a parcel.
      {
        type: 'Container', $when: "${design == 'empty'}", selectAction: execute('add'), minHeight: boxHeight, verticalContentAlignment: 'Center',
        items: [
          { type: 'Image', $when: '${pip != null}', url: themed('pip'), width: '62px', height: '64px', altText: '' },
          { type: 'TextBlock', $when: "${title != ''}", text: '${title}', weight: 'Bolder', wrap: true, maxLines: 2 },
          { type: 'TextBlock', text: '${description}', size: 'Small', isSubtle: true, wrap: true, maxLines: 3, spacing: 'None' },
        ],
      },
      // One parcel fills a medium or large widget: its mark and day, Pip, then its name large, its status and Peek AI's words.
      {
        type: 'Container', $when: "${design == 'card'}",
        items: [{
          type: 'Container', $data: '${tiles}', selectAction: execute('${verb}'),
          items: [
            topRow,
            {
              type: 'Container', minHeight: '${pip.room}', verticalContentAlignment: 'Center', spacing: 'None',
              items: [{ type: 'Image', url: themed('pip'), width: '${pip.width}', height: '${pip.height}', horizontalAlignment: 'Right', altText: '' }],
            },
            { type: 'TextBlock', text: '${name}', size: 'Large', weight: 'Bolder', maxLines: 1, spacing: 'None' },
            { ...status(), size: 'Default' },
            ai,
          ],
        }],
      },
      // Cards one above the other, or one filling a small widget.
      { type: 'Container', $when: "${design == 'cards'}", items: [tile] },
      // Passes side by side in a small widget, else one above another.
      {
        type: 'ColumnSet', $when: "${design == 'passes'}",
        columns: [{ type: 'Column', $data: '${columns}', width: 'stretch', spacing: 'Small', items: [tile] }],
      },
      // Rows under the app list's sections, down two columns in a small widget.
      {
        type: 'ColumnSet', $when: "${design == 'rows'}",
        columns: [{
          type: 'Column', $data: '${columns}', width: 'stretch', spacing: 'Small',
          items: [{
            type: 'Container', $data: '${lines}', spacing: '${spacing}', selectAction: execute('${verb}'),
            items: [
              {
                type: 'ColumnSet', $when: "${kind == 'heading'}",
                columns: [
                  { type: 'Column', width: 'auto', items: [{ type: 'TextBlock', text: '${title}', size: 'Small', weight: 'Bolder', maxLines: 1 }] },
                  { type: 'Column', width: 'auto', spacing: 'Small', items: [{ type: 'TextBlock', text: '${count}', size: 'Small', isSubtle: true }] },
                ],
              },
              {
                type: 'ColumnSet', $when: "${kind == 'row'}",
                columns: [
                  {
                    type: 'Column', width: truckRoom,
                    items: [{ type: 'Image', url: themed('truck'), altText: '', height: "${if(compact, '12px', '14px')}" }],
                  },
                  {
                    type: 'Column', width: 'stretch', spacing: 'None',
                    items: [
                      { type: 'TextBlock', text: '${name}', size: "${if(compact, 'Small', 'Default')}", weight: 'Bolder', maxLines: 1 },
                      { type: 'TextBlock', text: '${line}', size: 'Small', color: '${tone}', isSubtle: "${tone == 'Default'}", maxLines: 1, spacing: 'None' },
                    ],
                  },
                ],
              },
              {
                type: 'ColumnSet', $when: "${kind == 'more'}",
                columns: [
                  { type: 'Column', width: truckRoom, items: [] },
                  { type: 'Column', width: 'stretch', spacing: 'None', items: [{ type: 'TextBlock', text: '${text}', size: 'Small', weight: 'Bolder', isSubtle: true, maxLines: 1 }] },
                ],
              },
            ],
          }],
        }],
      },
    ],
  }],
};

/** The template as the file holds it. */
export function templateText() {
  return `${JSON.stringify(template, null, 2)}\n`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) writeFileSync(templatePath, templateText());
