import type { Spec } from './types.ts';

export const table: Spec = {
  name: 'Table', status: 'built',
  purpose: 'Rows and columns that people compare, sort, choose from and edit.',
  useWhen: ['People compare the same few facts across many things.', 'They need to sort, or do one thing to several rows at once.', 'With onEdit, many small corrections in one place, such as prices or stock.'],
  avoidWhen: [
    { when: 'Each row is one thing to open, with up to four facts.', use: 'ListRow' },
    { when: 'It is the details of one thing.', use: 'DetailsList' },
    { when: 'The rows are stages that things move through.', use: 'Board' },
    { when: 'There is nothing in it yet.', use: 'EmptyState' },
  ],
  variants: [
    { name: 'plain', use: 'The default. Any column can be sorted.' },
    { name: 'choosing', use: 'With onSelect. A tick on each row, and a bar with what can be done to the ones chosen.' },
    { name: 'editing', use: 'With onEdit. Press a cell to change it, and move between cells with the arrow keys.' },
    { name: 'rows inside rows', use: 'With rows on a row. It opens to show its parts, such as an account and its transactions.' },
  ],
  states: [
    { name: 'default', behaviour: 'Muted column names, hairlines between rows, no lines between columns. Words start on the left and figures end on the right.' },
    { name: 'hover', behaviour: 'One soft grey tile follows the pointer down the rows that can be opened or chosen.' },
    { name: 'sorted', behaviour: 'The column name is in the ink colour with an arrow. Press again to turn it round.' },
    { name: 'some chosen', behaviour: 'Chosen rows stay grey. A bar rises at the bottom of the table: 3 chosen, then up to three actions.' },
    { name: 'editing a cell', behaviour: 'The cell becomes a field in the same place and size. Enter saves and moves down, Tab moves across, Escape puts it back.' },
    { name: 'saving a cell', behaviour: 'The new value shows at once. If it is refused, the old value comes back and the reason is under it.' },
    { name: 'scrolled', behaviour: 'The column names stay at the top. When it is wider than its place, the first column stays and the rest slide under it.' },
    { name: 'loading', behaviour: 'The column names, and grey lines where the rows will be. When sorting on a server, the old rows stay, muted.' },
    { name: 'empty', behaviour: 'The column names go, and empty is shown.' },
  ],
  required: {
    loading: { state: 'loading' },
    empty: { state: 'empty' },
    error: { page: 'Put an Alert with Try again in its place, or use DataTable. If a sort on a server fails, say so above it.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves through the column names, the squares and the rows that open. With onEdit the cells are one stop.' }, { keys: ['Space'], does: 'Chooses a row.' }, { keys: ['↑', '↓', '←', '→'], does: 'With onEdit, moves between cells.' }, { keys: ['Enter'], does: 'Starts a change, or saves it and moves down. So does typing.' }, { keys: ['Esc'], does: 'Puts the old value back.' }],
  props: [
    { name: 'label', type: 'string', required: true, note: 'Names the table for screen readers: Invoices.' },
    { name: 'columns', type: "{ id: string; label: string; kind?: 'text' | 'number' | 'date'; width?: 'narrow' | 'wide'; edit?: boolean; phone?: 'title' | 'detail' | 'value' | 'valueDetail' | 'inside'; sort?: false }[]", required: true, note: 'The first one names the row. kind sets the side and how it sorts. phone says where it goes in a ListRow.' },
    { name: 'rows', type: '{ id: string; cells: Record<string, string | number | null | { show: ReactNode; sort: string | number }>; href?: string; onPress?: () => void; rows?: Row[] }[]', required: true, note: 'cells by column id. Give show for a Badge or an Avatar, with what to sort it by.' },
    { name: 'format', type: 'Record<string, (value: string | number) => string>', note: 'By column id. How a figure is written: £1,150.00.' },
    { name: 'sort', type: '{ by: string; down: boolean }', note: 'The order to start with, or the order now if onSort is given.' },
    { name: 'onSort', type: '(sort: { by: string; down: boolean }) => void | Promise<void>', note: 'Only when a server sorts. Without it the table sorts its own rows.' },
    { name: 'selected', type: 'string[]', note: 'The ids that are chosen.' },
    { name: 'onSelect', type: '(ids: string[]) => void', note: 'Adds the ticks.' },
    { name: 'actions', type: "{ label: string; icon?: IconName; tone?: 'negative'; onPress: (ids: string[]) => void | Promise<boolean | void> }[]", note: 'For the rows that are chosen. Three at most.' },
    { name: 'onEdit', type: '(id: string, column: string, value: string) => Promise<true | string>', note: 'Return true, or the reason it was refused. Only columns with edit.' },
    { name: 'totals', type: 'Record<string, string>', note: 'A last line, by column id. It stays in view.' },
    { name: 'size', type: "'sm' | 'md'", default: "'md'", note: 'Rows 48 high, or 36 for people who work in it all day.' },
    { name: 'loading', type: 'boolean', default: 'false', note: 'Before the first rows arrive.' },
    { name: 'empty', type: 'ReactNode', note: 'An EmptyState.' },
  ],
  tokens: ['border.control', 'border.divider', 'border.focus', 'color.controlLine', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.negative', 'color.sunken', 'color.surface', 'radius.tag', 'shadow.overlay', 'size.controlMd', 'size.iconLg', 'size.iconSm', 'size.row', 'space.block', 'space.group', 'space.inset', 'space.pair', 'space.related', 'space.tight', 'text.caption', 'text.small', 'text.strong', 'motion.effect', 'motion.effectFast', 'motion.moveFast'],
  usage: `<Card inset="none">
  <Table
    label="Invoices"
    sort={{ by: 'due', down: false }}
    columns={[
      { id: 'customer', label: 'Customer' },
      { id: 'due', label: 'Due', kind: 'date' },
      { id: 'total', label: 'Total', kind: 'number' },
    ]}
    format={{ due: shortDate, total: pounds }}
    rows={invoices.map((x) => ({
      id: x.id,
      href: \`/invoices/\${x.id}\`,
      cells: { customer: x.customer, due: x.due, total: x.total },
    }))}
  />
</Card>`,
  examples: [
    { title: 'Choosing several', code: `<Table
  label="Orders"
  columns={columns}
  rows={rows}
  format={format}
  selected={chosen}
  onSelect={setChosen}
  actions={[
    { label: 'Mark as sent', onPress: markSent },
    { label: 'Print labels', onPress: printLabels },
  ]}
/>` },
    { title: 'Correcting prices', code: `<Table
  label="Prices"
  size="sm"
  columns={[
    { id: 'item', label: 'Item' },
    { id: 'price', label: 'Price', kind: 'number', edit: true },
  ]}
  rows={items}
  format={{ price: pounds }}
  onEdit={savePrice}
/>` },
    { title: 'Accounts with what is in them', code: `<Table
  label="Accounts"
  columns={[
    { id: 'name', label: 'Account' },
    { id: 'balance', label: 'Balance', kind: 'number' },
  ]}
  rows={[
    { id: 'house', cells: { name: 'House', balance: 4210 }, rows: houseRows },
    { id: 'travel', cells: { name: 'Travel', balance: 860 } },
  ]}
  format={{ balance: pounds }}
  totals={{ balance: '£5,070.00' }}
/>` },
  ],
  wrong: { code: `<Table label="Settings" columns={[{ id: 'name', label: 'Setting' }, { id: 'value', label: 'Value' }]} rows={settings} />`, why: 'Two columns that nobody compares or sorts. It is a list that lost its shape on a phone.', instead: `<Card inset="none">
  <List label="Settings">
    <ListRow title="Currency" value="Pounds" href="/currency" />
    <ListRow title="Language" value="English" href="/language" />
  </List>
</Card>` },
  accessibility: ['A real table: column names are headers, and the first cell names its row.', 'The sorted column says so, and the new order is announced.', 'With onEdit it is a grid: one Tab stop, and arrow keys between cells. Enter or typing starts a change.', 'Each tick is named after its row. The one at the top chooses all, and says when only some are.', 'A row inside a row says its level, and if it is open.'],
  motion: ['When it is sorted, each row glides to its new place and the arrow turns over.', 'The action bar rises as the first row is chosen, and its number rolls.', 'Rows inside a row open with their height, and the chevron turns.', 'A saved cell settles with a brief grey tile. A refused one shakes once.'],
  responsive: ['On a phone each row becomes a ListRow: title, detail, value and value detail. The rest are inside, a press away, or under the title when the row is a link.', 'On a phone, sorting and choosing move into a line above the list, and a cell that can be changed is inside its row.', 'In an app the column names scroll away with the page, and a tablet shows the table.', 'On a wide screen it takes the width it is given and scrolls sideways inside it. The page never does.'],
  performance: ['Over 100 rows, it draws only the ones in view.', 'Over about 1,000 rows, sort and filter on the server with onSort, and add Pagination.'],
  notesForAI: ['Two to seven columns. Leave out any that is the same on every row.', 'Put the unit or the currency in the figures, not in a column of its own.', 'Never set a column to centred. Words go left and figures go right.', 'A FilterToolbar goes above it and Pagination below. It draws neither.', 'Pass figures as numbers and dates as 2027-03-04, with format, or they sort as words.', 'A row opens with href, or its cells are edited. Not both.'],
};
