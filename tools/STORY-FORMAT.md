# What if story format

One file per story: `app/stories/<id>.js`, `export default {…}`. Plain data and small functions, no drawing code, no imports.
Test: `node tools/whatiftest.mjs <id>`. Print one outcome: `node tools/whatiftest.mjs show <id> <role> decision=option …`. See who holds what: `node tools/whatiftest.mjs list <id> <year> lon0 lon1 lat0 lat1`.

```js
export default {
  war:true,                       // wars only: gets the dark war room
  title:'The Second World War',   // for non-wars a question, e.g. 'Can Rome survive?'
  short:'1939 to 1945',
  lead:'Nazi Germany',            // state whose emblem and outline stand for the story
  view:{lon,lat,zoom},            // where the map opens
  follow:['State name',…],        // 4 to 7 states shown in the power chart
  intro:'Two or three sentences.',
  // wars only
  camps:[{name:'Allied Powers',short:'Allies'},{name:'Axis Powers',short:'Axis'}],
  camp({y,G}){return{a:[…],b:[…]}},   // state names on each side at that date, the most important first. Changes over time, and with the player's choices G
  watch:[{year,title,text},…],    // every story: "Watch what really unfolded": 5 to 8 real events in order. year must be a map date (several may share one)
  roles:[{id:'germany',state:'Nazi Germany',name:'Germany',brief:'One or two sentences on where you stand as the story opens.'},…],
  decisions:[{id:'east',role:'germany',year:1941,      // role: an id, or a list of ids
    when:G=>G.x!=='y',            // optional: only asked if this is true for the answers so far
    q:'Do you turn on the Soviet Union?',
    scene:'Second person, two to four sentences: what you know at that moment.',
    o:[['real','Attack this summer','why: the best honest argument for it','then: what follows, shown only after choosing'],
       ['wait','Keep the pact','…','…']]}],
  build(k){…},                    // changes the map, date by date
  names(k){…},                    // optional, runs after build
  end(G,role){return['Heading','Long shot|Possible|Quite plausible','Two or three sentences.',[['Borders','…'],['Influence','…'],['People','…']]]}
}
```

## Rules for decisions
- The first option is what really happened and its id is `real`. The app shuffles the order and does NOT tell the player which one is real until the end.
- **No hints.** The question, scene, labels and `why` must not reveal what really happened or where a choice leads. Every option needs an argument that a sensible person could have believed at the time, of similar length and tone. No "a risky gamble", no "but this will fail".
- Real dilemmas the role itself controls: moves it could have made, not luck ("a storm hits") and not the enemy's decisions.
- Later questions may depend on earlier answers (`when`). A question that is skipped keeps the value `real` in G, so `build` and `end` must look at the earlier answer first.
- 3 to 5 questions on any one path. All questions of one role in date order.
- The player only changes the choices of the role they picked. Everyone else acts as in reality, or reacts sensibly to the player.

## build(k)
Called once per map date, starting from the real borders of that date, with `k`:
`y` the date, `G` the answers, and tests and actions that work on pieces of land. A piece `p` has `p.x` (longitude) and `p.y` (latitude).
- `is(year,'A','B')` → test: did A or B really hold this piece in that year (must be a map date)? Matches parts of empires too.
- `now('A')` → test: does A hold it at this date, after the changes so far?
- `was('A')` → test: did A hold it at the previous map date of this story, changes included?
- `give('A',test)` A now holds these pieces. `lean('A',test)` A has influence there (stripes); ignored on A's own land and on nobody's land; `give` and `copy` clear it.
- `copy(year,test)` the pieces go back (or forward) to their real holders of that year. `prev(test)` they stay as on the previous date of this story.
- `swap(['A'],'B')` influence held by A becomes B's.
With every answer `real`, `build` must not change any owner (adding `lean` to show real influence is fine).
Nothing may differ from the real path before the year of the first changed decision. Map and text must agree: print the outcomes and check.
State names must match the source exactly, use `list` to find them. States that exist in the data only at later dates carry that name; use `names` to fix wrong-looking names at earlier dates.

## Wording
Plain, short sentences a teenager enjoys. British spelling. No em dashes, no exclamation marks, no jargon without explaining it. Do not glorify. When the Axis or another brutal regime does better, say plainly what that means for the people under it. Real facts must be right; check anything you are unsure of.
