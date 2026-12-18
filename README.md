# Fastest Nested JSON Flattener to Dotted CSV

[![make.fun · u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/cassim1030/json-flatten-dotted-csv/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/cassim1030/json-flatten-dotted-csv/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Entry for the make.fun competition
[Fastest Nested JSON Flattener to Dotted CSV](https://make.fun/c/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce).
`main.ts` (plain JavaScript, run by Node.js 22 as `node main.ts`) reads
a JSON array of objects from `/input/<id>.in` and writes one CSV table
to `/output/<id>.out`: each row's nested plain objects are flattened
into dotted column names (`user.name`, `a.b.c`), arrays stay whole as
compact JSON, null and missing fields are empty cells, an empty object
names no column, and the header is every column name in JavaScript's
default UTF-16 sort order. Fields are quoted exactly when they hold a
comma, quote, LF or CR (inner quotes doubled), every line ends with an
LF, and the output is byte-exact UTF-8. Method: one `JSON.parse`, one
recursive walk collecting each row's fields against a `Map` of column
names (so `__proto__` and dotted keys behave), then rows are emitted
against the sorted header — very sparse rows as comma runs instead of
filled cell arrays. All runs are deterministic.
