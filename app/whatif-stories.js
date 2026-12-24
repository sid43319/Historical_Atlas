// The What if stories: real turning points, what changes when they go another way, and the map that follows.
// All outcomes are judgement calls made for this atlas, not predictions. No drawing code here, so every combination can be tested.
const box=(a,b,c,d)=>p=>p.x>=a&&p.x<=b&&p.y>=c&&p.y<=d;
const sum=a=>a.reduce((s,v)=>s+(v?1:0),0);

/* Each decision: id, year, q (question), o (options; the first is what really happened): [id, label, what follows] */
export const STORIES={
ww2:{
  title:'Can the Second World War end differently?',short:'Second World War',lead:'Nazi Germany',view:{lon:18,lat:51,zoom:3.6},follow:['Nazi Germany','Union of Soviet Socialist Republics','British Empire','United States of America','Federal Republic of Germany'],
  intro:'By the summer of 1940 Germany had overrun western Europe. A few choices in the next four years decided how far it got and how it lost.',
  decisions:[
    {id:'brit',year:1940,q:'France has fallen. What does Britain do?',o:[['real','Fights on','Churchill refuses to talk. Britain becomes the base for bombing Germany and, later, for the landings in France.'],['peace','Makes peace','Lord Halifax wins the cabinet argument of May 1940. The war in the west stops, and nobody has a base to land from later.']]},
    {id:'east',year:1941,q:'What does Germany do about the Soviet Union?',o:[['real','Attacks on three fronts','The army splits between Leningrad, Moscow and Kyiv, and reaches none of its goals before winter.'],['moscow','Goes straight for Moscow','The rail hub and capital fall before winter. The Soviet state fights on from the east, but moving troops and supplies gets much harder.'],['pact','Keeps the pact','The 1939 deal holds. Germany gets Soviet oil and grain, and both sides arm along a shared border.']]},
    {id:'us',year:1941,q:'Japan attacks Pearl Harbor. Does Germany join in?',o:[['real','Declares war on America','Hitler declares war four days later, which brings American armies and factories into Europe.'],['out','Stays out of it','America turns to the Pacific first. Britain still gets supplies, but no American armies come to Europe.']]},
    {id:'plot',year:1944,q:'A bomb goes off in Hitler’s headquarters. Does he survive?',o:[['real','He survives','The plot collapses the same night, and the war runs to the ruin of Germany in 1945.'],['dies','He is killed','Army officers take over in Berlin, end the killing and ask for terms.']]}],
  build(k){const{f,y,is,now,give,lean,G}=k,g='Nazi Germany',S='Union of Soviet Socialist Republics',A='United States of America',eu=p=>p.x>-11&&p.x<60&&p.y>34&&p.y<72&&!(p.y<37.5&&(p.x<12||p.x>28))&&!(p.y<43.7&&p.x>40),west=box(-11,20,34,72),fr=y=>p=>is(y,g)(p);
    const sat=()=>{if(y>=1940)lean(g,p=>eu(p)&&now('Vichy France','Kingdom of Hungary','Kingdom of Romania','Independent State of Croatia')(p));if(y>=1941)lean(g,p=>eu(p)&&now('Kingdom of Bulgaria','Republic of Finland')(p))};
    const nato=()=>lean(A,p=>now('Federal Republic of Germany','Republic of Italy','Kingdom of Norway','Denmark','Netherlands','Kingdom of Belgium','Kingdom of Greece','Republic of Turkey','Japan')(p)&&p.y>25);
    const bloc=who=>lean(who,p=>eu(p)&&now('Republic of Poland','Czechoslovakia','German Democratic Republic','Hungarian People\'s Republic','Socialist Republic of Romania','People\'s Republic of Bulgaria','People\'s Socialist Republic of Albania')(p));
    const plain=()=>{for(const[a,b]of[['Socialist Republic of Romania','Kingdom of Romania'],['Hungarian People\'s Republic','Kingdom of Hungary'],['People\'s Republic of Bulgaria','Kingdom of Bulgaria']])give(b,p=>eu(p)&&now(a)(p))};
    const hold=yr=>k.copy(yr,p=>eu(p)&&(is(1941,g,S,'Kingdom of Romania','Republic of Finland','Kingdom of Hungary','Kingdom of Italy','Kingdom of Yugoslavia','Kingdom of Greece','Kingdom of Bulgaria','Independent State of Croatia')(p)||is(1938,'Kingdom of Yugoslavia','Kingdom of Greece','Kingdom of Italy','French Third Republic','Albania')(p)&&p.x>-6&&p.y>34.5&&!(p.y<37.4&&p.x<12)));
    const F='Federal Republic of Germany',east=p=>is(1941,S)(p);
    const free=()=>{ // eastern Europe independent, Soviet border where it stood in early 1941
      k.copy(1960,p=>eu(p)&&!east(p));give(S,p=>eu(p)&&east(p));give(F,p=>eu(p)&&now('German Democratic Republic')(p));plain()};
    if(G.plot==='dies'&&y>=1944){
      if(y===1944){k.copy(1960,p=>west(p)&&is(1944,g)(p)&&!is(1938,g,'Second Polish Republic','Czechoslovakia')(p));give(F,p=>eu(p)&&now(g,'German Democratic Republic')(p)&&!is(1938,'Kingdom of Yugoslavia','Kingdom of Greece')(p));k.copy(1960,p=>eu(p)&&now(g)(p));plain();return}
      free();give(F,p=>is(1938,g)(p)&&!is(1960,'Second Republic of Austria')(p));nato();return}
    if(G.east==='pact'){
      if(y>=1942)hold(1941);
      if(G.brit==='real'&&G.us==='real'&&y>=1946){free();if(y===1946)give(A,p=>eu(p)&&now(F)(p));nato();return}
      sat();if(y===1960)k.copy(1960,p=>west(p)&&is(1960,'French Fifth Republic','Kingdom of Norway','Denmark','Netherlands','Kingdom of Belgium')(p)&&!is(1938,g)(p)),lean(g,p=>eu(p)&&now('French Fifth Republic','Kingdom of Norway','Denmark','Netherlands','Kingdom of Belgium')(p));return}
    if(G.east==='moscow'){
      const far=p=>is(1942,g)(p)||(eu(p)&&is(1941,S)(p)&&p.x<45&&p.y>46&&p.y<61);
      if(y===1942)give(g,p=>eu(p)&&is(1941,S)(p)&&p.x<43&&p.y>52&&p.y<60);
      if(y>=1944&&(G.brit==='peace'||G.us==='out')){hold(1942);if(y<1960||G.brit==='peace')give(g,p=>far(p)&&!is(1942,'Kingdom of Romania','Republic of Finland')(p));else hold(1941);sat();return}
      if(y===1944){hold(1942);sat();return}
      if(y>=1946){free();if(y===1946)give(A,p=>eu(p)&&now(F)(p));if(y===1960)lean(A,p=>eu(p)&&now('Republic of Poland','Czechoslovakia','Kingdom of Hungary')(p));nato();return}
      sat();return}
    if(G.brit==='peace'){
      if(y===1944){hold(1942);give(S,p=>eu(p)&&is(1941,S)(p)&&p.x>33)}
      if(y>=1946)hold(1941);sat();return}
    if(G.us==='out'){
      if(y===1946)give(S,p=>is(1944,g)(p)&&p.x>5.9&&p.y>45.7&&p.y<58&&!is(1960,'French Fifth Republic','Republic of Italy','Kingdom of Belgium')(p));
      if(y===1960){give('German Democratic Republic',p=>eu(p)&&now(F)(p));bloc(S);lean(S,p=>eu(p)&&now('Second Republic of Austria','Denmark','Netherlands')(p));lean(A,p=>now('Japan','Republic of Turkey')(p));return}
      sat();return}
    if(y===1960){bloc(S);nato()}else if(y<1946)sat();
  },
  names({y,give,now}){if(y===1946)give('French Fourth Republic',now('French Fifth Republic'));if(y===1944)give('Free French',now('French Fifth Republic'))},
  end(G){const winE=G.east==='moscow'&&(G.brit==='peace'||G.us==='out'),grim=' For the people under it, that means the Holocaust and the planned starvation of eastern Europe going much further than they did.';
    if(G.plot==='dies')return['A shorter war','Possible',(G.brit==='real'&&G.east==='real'&&G.us==='real'?'The fighting ends months early':'Whatever Germany had won by 1944, the new government trades it for peace')+'. Germany stays in one piece inside its older borders, the Soviet army stops near its own, and there is no Iron Curtain through the middle of Europe. The last year of the war was one of the deadliest, so millions live.'];
    if(G.east==='pact')return G.brit==='real'&&G.us==='real'?['Beaten from the west alone','Possible','Without an eastern front Germany lasts longer, but Britain and America still outproduce it. They reach Berlin alone, so all of Germany and Poland end up on the western side.']:['A German-run Europe','Possible','With no second front, nobody can push Germany out of western Europe. The continent settles into a cold war between Berlin and Moscow.'+grim];
    if(winE)return G.brit==='peace'?['Germany holds the east','Long shot','With Moscow gone and the west quiet, Germany reaches the Volga. Holding that much land against constant resistance would drain it for decades.'+grim]:['A frozen war','Long shot','Neither side can finish the other. By 1960 Germany has fallen back to its 1941 line but still controls most of Europe.'+grim];
    if(G.east==='moscow')return['Delayed, not saved','Quite plausible','Losing Moscow hurts the Soviets badly, but Germany still faces America, Britain and a second front. It loses a little later, and the western armies get much further east.'];
    if(G.brit==='peace')return['Stalemate in the east','Possible','The Soviets stop the invasion without help from a second front, but cannot break through to Berlin. Both sides are worn out, and the border freezes where it began in 1941.'+grim];
    if(G.us==='out')return['The Soviets reach the Rhine','Quite plausible','The Red Army had already broken Germany’s main force. With no American landing in France, it keeps going, and all of Germany ends up in the Soviet camp.'];
    return['What really happened','','Germany is crushed between the Soviets and the western Allies in 1945, then split in two. Europe spends the next 45 years divided between Moscow and Washington.']}
},
rome:{
  title:'Can Rome survive?',short:'Fall of Rome',lead:'Western Roman Empire',view:{lon:16,lat:41,zoom:3},follow:['Western Roman Empire','Eastern Roman Empire','Roman Empire','Byzantine Empire','Umayyad Caliphate','Abbasid Caliphate','Carolingian Empire'],
  intro:'In 376 Rome still ran everything from Britain to Egypt. A hundred years later the western half was gone, mostly through a chain of mistakes and civil wars.',
  decisions:[
    {id:'goths',year:376,q:'Gothic refugees ask to cross the Danube. How are they treated?',o:[['real','Starved and cheated','Corrupt officials push them into revolt. They kill the emperor Valens at Adrianople and never really leave.'],['settled','Fed and settled','They get land and join the army, as others had before. Rome keeps its eastern field army.']]},
    {id:'court',year:395,q:'Theodosius dies. Who inherits?',o:[['real','His two sons split it','East and west drift apart, and the richer east stops paying for the west.'],['one','One ruler for both','Eastern money keeps flowing west when it is needed most.']]},
    {id:'africa',year:429,q:'The Vandals cross to North Africa. Can Rome stop them?',o:[['real','Too late','Carthage falls in 439. The west loses its best grain and tax land.'],['held','The coast is defended','Rome keeps the grain and the money that pays its army.']]},
    {id:'general',year:454,q:'Rome’s best general, Aetius, is feared by his emperor.',o:[['real','He is murdered','The emperor kills him himself, and is killed in revenge. Nobody holds Gaul together after that.'],['backed','He is backed','Aetius and then Majorian get time to rebuild the army and win back Gaul and Spain.']]},
    {id:'east',year:602,q:'War or peace with Persia?',o:[['real','A 26-year war','Both empires are exhausted when the Arab armies arrive a few years later.'],['peace','The peace holds','Syria and Egypt keep their garrisons, and the first Arab attacks are beaten back.']]}],
  build(k){const{y,is,now,give,lean,G}=k,W='Western Roman Empire',E=y<633?'Eastern Roman Empire':'Byzantine Empire',s=sum([G.goths!=='real',G.court!=='real',G.africa!=='real',G.general!=='real']),w=is(400,W);
    const africa=p=>w(p)&&p.y<37.5&&p.x>-10&&p.x<16&&!(p.y>35.9&&p.x<-1)&&!(p.y>36.4&&p.x>11.7),britain=p=>w(p)&&p.y>49.8&&p.x<1.8,italy=p=>w(p)&&p.x>6.6&&p.y>36.4&&!africa(p),spain=p=>w(p)&&p.y<43.4&&p.x<3.3&&!africa(p),gaul=p=>w(p)&&!africa(p)&&!britain(p)&&!italy(p)&&!spain(p);
    if(y>=440){if(G.goths!=='real'&&y===440)give(W,gaul);
      if(G.africa!=='real'&&(y===440||(s>=2&&(y<=630||G.east==='peace'))))give(W,africa);
      if(y>440&&s>=1&&(y<=530||s>=2))give(W,italy);
      if(y>440&&s>=2)give(W,p=>gaul(p)&&p.y<46.6);
      if(s>=3)give(W,gaul);if(s>=3)give(W,spain)}
    if(G.east==='peace'&&y>=700)give(E,p=>is(630,'Eastern Roman Empire')(p)&&(p.x>19||p.y<34)&&!now(W)(p)&&!now('First Bulgarian Empire')(p));
    if(y>=477&&s===2)lean(W,now('Visigothic Kingdom','Burgundian Kingdom','Kingdom of the Suebi','Kingdom of Soissons'));
    if(y===630||y===565||y===530)lean(E,now('Ghassanids'));if(y<=630)lean('Sasanian Empire',now('Lakhmid Kingdom'));
    if(G.court!=='real'&&y>=400)give('Roman Empire',now(W,'Eastern Roman Empire','Byzantine Empire'));if(G.court!=='real')k.swap(['Western Roman Empire','Eastern Roman Empire','Byzantine Empire'],'Roman Empire')},
  end(G){const s=sum([G.goths!=='real',G.court!=='real',G.africa!=='real',G.general!=='real']),e=G.east==='peace'?' In the east, Syria and Egypt stay Roman, and the early caliphate stays much smaller.':s?' The east still loses Syria and Egypt to the caliphate.':'';
    return[()=>e?['The east stays whole','Quite plausible','The west falls on schedule.'+e]:['What really happened','','The last western emperor is deposed in 476. The east carries on for nearly a thousand more years, but loses its richest provinces to the Arab conquests.'],
    ()=>['A few more decades','Quite plausible','One better decision is not enough. The west hangs on in Italy for a while, then goes the same way.'+e],
    ()=>['A smaller Rome','Possible','The west shrinks to Italy, southern Gaul and whatever coast it can defend, but it lives on. The kingdoms around it answer to Rome, at least on paper.'+e],
    ()=>['The west survives','Possible','Rome keeps Italy, Gaul and Spain. Without Frankish and Visigothic kingdoms, France and Spain as we know them never form.'+e],
    ()=>['Rome never falls','Long shot','Everything goes right for a century. Only Britain is lost. Europe grows up around one empire instead of many kingdoms.'+e]][s]()}
},
mongol:{
  title:'Can the Mongols go even further?',short:'Mongol Empire',lead:'Mongol Empire',view:{lon:72,lat:40,zoom:1.7},follow:['Mongol Empire','Yuan Dynasty','Golden Horde','Ilkhanate','Chagatai Khanate','Mamluk Sultanate','Ming Dynasty'],
  intro:'The Mongols built the largest land empire ever. It stopped growing mostly because of deaths in the ruling family and fights over who came next.',
  decisions:[
    {id:'europe',year:1241,q:'The Great Khan dies while the army is in Hungary.',o:[['real','The army goes home','The princes ride back to choose a new khan, and central Europe is spared.'],['on','They stay','The army winters on the Hungarian plain and turns Hungary and Poland into Mongol provinces. Forests and stone castles stop them further west.']]},
    {id:'heir',year:1259,q:'Another khan dies. Who takes over?',o:[['real','Brothers go to war','Kublai and Ariq Böke fight, and the empire breaks into four.'],['agreed','One heir is agreed','The family accepts a single khan, with the regions run by relatives who still send taxes and troops.']]},
    {id:'egypt',year:1260,q:'The Mamluks of Egypt march out to fight.',o:[['real','A small force faces them','Most of the army has left. The Mamluks win at Ain Jalut, and Egypt stays free.'],['full','The full army stays','Syria holds and Cairo falls within a few years.']]},
    {id:'japan',year:1281,q:'Kublai sends a fleet to Japan.',o:[['real','A typhoon wrecks it','Many ships were rushed or built for rivers, and most are lost.'],['ships','Proper ocean ships','The army lands and takes the main islands, though holding the mountains is another matter.']]},
    {id:'india',year:1299,q:'Mongol raiders keep reaching Delhi.',o:[['real','Raids only','The Delhi sultans beat them back every time.'],['delhi','A full invasion','A royal army comes to stay, and takes the north Indian plain.']]}],
  build(k){const{y,is,now,give,lean,G}=k,M='Mongol Empire',one=G.heir==='agreed',late=y>=1380;
    const eur=p=>is(1241,'Kingdom of Hungary','Second Bulgarian Empire','Duchy of Silesia','Duchy of Sandomierz','Duchy of Greater Poland','Grand Duchy of Lithuania')(p)||(is(1259,'Kingdom of Hungary','Second Bulgarian Empire','Duchy of Sandomierz')(p)&&p.x>13)||(p.x>16.5&&p.x<26&&p.y>49&&p.y<53.5&&!is(1241,'Holy Roman Empire')(p)),egy=is(1259,'Mamluk Sultanate'),jap=is(1259,'Kamakura Shogunate'),ind=is(1259,'Delhi Sultanate');
    const own=n=>y<1290||one?M:n;
    if(one&&y>=1300){const kh=yr=>is(yr,'Yuan Dynasty','Golden Horde','Ilkhanate','Chagatai Khanate');if(!late)give(M,kh(y));else give(M,p=>kh(1340)(p)&&!is(1259,'Southern Song')(p))}
    if(G.europe==='on'&&y>=1259){if(!late)give(own('Golden Horde'),eur);else if(one)lean(M,p=>eur(p)&&!now(M)(p))}
    if(G.egypt==='full'&&y>=1279){if(!late&&(one||y<1340))give(own('Ilkhanate'),egy);else if(one)lean(M,p=>egy(p)&&!now(M)(p));else if(y===1340)give('Ilkhanate',p=>egy(p)&&p.x>34.3&&p.y>31)}
    if(G.japan==='ships'&&y>=1300){if(!late&&(one||y<1340))give(own('Yuan Dynasty'),jap);else if(one)lean(M,p=>jap(p)&&!now(M)(p))}
    if(G.india==='delhi'&&y>=1300){if(!late&&(one||y<1340))give(own('Chagatai Khanate'),ind);else if(one)lean(M,p=>ind(p)&&!now(M)(p));else if(y===1340)lean('Chagatai Khanate',p=>ind(p)&&p.x<76)}
    if(y>=1241&&!late){lean(y<1290||one?M:'Yuan Dynasty',now('Goryeo'));lean(y<1290||one?M:'Golden Horde',now('Novgorod Republic','Principality of Smolensk','Grand Principality of Moscow','Kingdom of Galicia-Volhynia','Nizhny Novgorod'))}
    if(y>=1259&&!late)lean(y<1290||one?M:'Ilkhanate',now('Sultanate of Rum'))},
  end(G){const got=[G.europe==='on'&&'Hungary and Poland',G.egypt==='full'&&'Egypt',G.japan==='ships'&&'Japan',G.india==='delhi'&&'northern India'].filter(Boolean),l=got.length>1?got.slice(0,-1).join(', ')+' and '+got.at(-1):got[0];
    if(!got.length)return G.heir==='agreed'?['One empire, not four','Possible','Without the family war, the Mongols stay a single state into the late 1300s. China still breaks away in the end, but trade across Asia stays open for longer.']:['What really happened','','The empire peaks around 1279, then splits into four rival states. By the 1370s most of China and Persia have new rulers.'];
    return G.heir==='agreed'?[got.length>2?'The biggest empire imaginable':'Bigger and still united',got.length>2?'Long shot':'Possible',`The Mongols add ${l}. By 1380 they rule less of it directly, but the outer lands still pay tribute to one khan.`]:['Bigger, but it still breaks','Possible',`The Mongols add ${l}, but the family still falls out. The new lands go to separate khans and are mostly lost again within two generations. Keeping one heir matters more than any conquest.`]}
},
chola:{
  title:'Can India unite before the Turkic conquests?',short:'United India, 1000s',lead:'Chola Empire',view:{lon:80,lat:22,zoom:4.4},follow:['Chola Empire','Western Chalukya Empire','Chauhan Dynasty','Ghaznavid Empire','Ghurid Dynasty','Delhi Sultanate'],
  intro:'Around 1000 the Cholas of the Tamil south were India’s strongest state, with a navy that reached Sumatra. In the north, many rival kingdoms faced raids from Ghazni on their own.',
  decisions:[
    {id:'north',year:1008,q:'Mahmud of Ghazni raids the north. Do the kings work together?',o:[['real','Mostly alone','Each kingdom is beaten in turn, and Punjab is lost.'],['league','A lasting league','The Rajput kings share an army and hold the passes into Punjab.']]},
    {id:'ganges',year:1023,q:'Rajendra Chola’s army reaches the Ganges.',o:[['real','It goes home','He takes tribute and holy water, and leaves the kings in place.'],['stay','It stays','Chola governors run Bengal and the Odisha coast, supplied by sea.']]},
    {id:'deccan',year:1070,q:'Cholas and Chalukyas have fought for generations.',o:[['real','They keep fighting','Both are worn out, and by 1190 the Deccan has split into new kingdoms.'],['union','A marriage unites them','The two royal houses merge. The south and the Deccan become one state.']]},
    {id:'tarain',year:1191,q:'Prithviraj Chauhan beats Muhammad of Ghor. What next?',o:[['real','He lets him go','Ghor returns a year later and wins. Delhi falls, then the whole Ganges plain.'],['pursue','He finishes it','The Ghurids are chased out of Punjab and the passes are fortified.']]}],
  build(k){const{y,is,now,give,lean,G}=k,C='Chola Empire',R='Chauhan Dynasty',u=G.deccan==='union',g=G.ganges==='stay',n=G.north==='league',t=G.tarain==='pursue',raj=p=>p.x>70.6&&p.x<94&&p.y>21&&p.y<34.6,
      india=p=>p.x>68&&p.x<93&&p.y>7.9&&p.y<35&&!is(1000,'Tibetans','Pyu City-States','Pagan Kingdom','Kamarupa Kingdom','Anurādhapura','Ghaznavid Empire')(p)||(raj(p)&&is(1030,'Ghaznavid Empire')(p));
    const turk=now('Ghaznavid Empire','Ghurid Dynasty','Delhi Sultanate','Khwarezmid Empire');
    if(n&&y>=1030){if(y>=1192)k.copy(1150,p=>raj(p)&&turk(p));give(R,p=>raj(p)&&turk(p))}
    if(t&&y>=1192){k.copy(1150,p=>raj(p)&&turk(p));give(R,p=>raj(p)&&turk(p));give(R,p=>raj(p)&&p.x<77&&p.y>28&&now('Mongol Empire')(p))}
    if(n&&y===1236)give(R,p=>raj(p)&&p.y>28&&p.x<77&&now('Mongol Empire')(p));
    if(u&&y>=1100){give(C,p=>is(1060,'Western Chalukya Empire','Chola Empire')(p)||(india(p)&&p.y<20.6&&p.x>73&&p.x<84.5&&now('Yadava Dynasty','Kakatiya Dynasty','Hoysala Kingdom','Pandya Empire')(p)))}
    if(g&&y>=1030&&(y<=1100||u))give(C,p=>is(1030,'Pala Empire','Chandra Dynasty')(p)||is(1100,'Eastern Ganga Kingdom')(p)||(y>=1100&&is(1100,'Sena Dynasty','Pala Empire')(p)));
    const s=sum([n,g,u,t]);
    if(u&&g&&y>=1150&&(n||(t&&y>=1192))){if(s===4&&y>=1192)give(C,p=>india(p)&&!turk(p));else lean(C,p=>india(p)&&!turk(p)&&!now('Mongol Empire')(p))}
    if(n&&!(u&&g)&&y>=1060)lean(R,p=>now('Paramara Dynasty','Chaulukya Dynasty','Gahadavala Dynasty','Chandela Kingdom')(p));
    if(!t&&!n&&y===1206)lean('Ghurid Dynasty',now('Chandela Kingdom'))},
  end(G){const n=G.north==='league',t=G.tarain==='pursue',u=G.deccan==='union',g=G.ganges==='stay',s=sum([n,t,u,g]);
    if(!s)return['What really happened','','The south stays rich but divided, and the north falls to the Ghurids in the 1190s. By 1236 the Delhi Sultanate rules most of the north.'];
    if(s===4)return['One India by 1200','Long shot','A Chola empire runs from Kerala to Kashmir, with a strong navy and guarded passes. The Mongols, not the sultans, become its first great test.'];
    if(u&&g&&(n||t))return['The Cholas lead India','Long shot','The Cholas rule the south, the Deccan and Bengal, and the northern kingdoms accept them as overlords. It is unity by treaty more than by rule.'];
    if(n||t)return['The north holds',n&&t?'Possible':'Quite plausible','Punjab and Delhi stay with the Rajput kingdoms, so there is no Delhi Sultanate. '+(u?'A united south watches from below the Narmada, so India has two great powers instead of one.':'But India stays divided between many kings.')];
    if(u)return['A great southern empire','Possible','The south and the Deccan stay united for good'+(g?', with Bengal too until the sultans push in':'')+'. The north still falls, so India splits into two halves that face each other.'];
    return['A short reach north','Possible','Chola Bengal is rich but far from home. With the Chalukyas still at their back, the Cholas lose it within a century or so.']}
},
maratha:{
  title:'Can India stay out of British hands?',short:'India without the Raj',lead:'Maratha Empire',view:{lon:80,lat:22.5,zoom:4.4},follow:['Maratha Empire','British Empire','Durrani Empire','Mughal Empire','Nawabs of Bengal','Hyderabad State','Kingdom of Mysore'],
  intro:'In the 1750s the Mughals were fading and the Marathas were the strongest power in India. The East India Company held only a few trading towns.',
  decisions:[
    {id:'bengal',year:1757,q:'The Company bribes a general before the battle of Plassey.',o:[['real','Mir Jafar takes the deal','The Nawab loses, and the Company gets the taxes of the richest province in India.'],['loyal','The army stays loyal','The Company is beaten and goes back to trading. It has no money to pay a large Indian army.']]},
    {id:'panipat',year:1761,q:'The Marathas face the Afghans at Panipat.',o:[['real','They fight cut off and hungry','A crushing defeat costs them the north and a generation of leaders.'],['wait','They keep allies and supplies','With Jat and Sikh help the Afghans are worn down and go home. Punjab and Delhi stay in the Maratha orbit.']]},
    {id:'peshwa',year:1772,q:'The young Maratha leader Madhavrao dies.',o:[['real','The family falls out','A murder and a feud follow. One side even invites the British in.'],['united','A clean handover','The great Maratha houses stay under one government.']]},
    {id:'south',year:1790,q:'The British go to war with Mysore. Who helps them?',o:[['real','Marathas and Hyderabad do','Mysore is broken by 1799, and its former enemies are next.'],['allied','They side with Mysore','The three southern powers keep the British pinned to the coast.']]}],
  build(k){const{y,is,now,give,lean,G}=k,T='Maratha Empire',B='British Empire',b=G.bengal==='loyal',p0=G.panipat==='wait',u=G.peshwa==='united',s=G.south==='allied',n=sum([b,p0,u,s]);
    const ceylon=p=>p.x>79.4&&p.y<9.9,ind=p=>p.x>66.5&&p.x<93&&p.y>7.9&&p.y<35&&!ceylon(p)&&!is(1757,'Tibet','Konbaung Dynasty','Gorkha Kingdom','Kingdom of Bhutan','Kingdom of Mrauk U')(p),ben=is(1757,'Nawabs of Bengal'),brit=p=>now(B)(p)&&ind(p),pun=p=>ind(p)&&p.x>71.3&&p.y>28&&is(1765,'Durrani Empire')(p),south=p=>ind(p)&&p.y<18.2,delhi=p=>ind(p)&&is(1775,'Mughal Empire')(p);
    if(n&&y===1850){ // start from this story's own 1818, then let the British advance if little changed
      if(n>=2)k.prev(p=>ind(p));
      else if(b)k.prev(ben);else if(p0)k.prev(p=>pun(p)||delhi(p));else if(s)k.prev(p=>is(1775,'Kingdom of Mysore')(p));else k.prev(p=>is(1800,T)(p)&&p.y<24&&p.x<78);
    }
    if(b&&y>=1765&&y<1850){give('Nawabs of Bengal',ben);if(y>=1800)k.copy(1775,p=>brit(p)&&p.y>18.2&&!is(1775,B)(p))}
    if(p0&&y>=1765&&y<1850){give(T,p=>pun(p)&&p.x<77.5);if(y<=1775||u||n>=2)give(T,p=>delhi(p));}
    if(s&&y>=1800&&y<1850)k.copy(1775,p=>south(p)&&(brit(p)||is(1775,'Kingdom of Mysore')(p)));
    if((u||n>=2)&&y>=1800&&y<1850)give(T,p=>is(1775,T)(p)&&ind(p)&&!pun(p));
    if(n===4&&y===1850)give(T,ind);
    else if(n===3&&y===1850){give(T,p=>brit(p)&&!is(1775,B)(p));lean(T,p=>ind(p)&&!now(B,T)(p))}
    else if(n===2&&y===1850)lean(T,p=>ind(p)&&now('Mughal Empire','Nawab of Awadh','Hyderabad State','Kingdom of Mysore','Sikh Empire')(p));
    if(n===1&&y===1850)lean(B,p=>ind(p)&&!now(B)(p)&&!now('Emirate of Afghanistan')(p));
    if(y===1775&&!p0)lean(T,p=>now('Mughal Empire')(p));
    if(y>=1800&&y<1850)lean(n>=3?T:B,p=>ind(p)&&now('Nawab of Awadh','Carnatic Sultanate','Hyderabad State')(p));
    if(y>=1800&&y<1850&&n>=2)lean(T,p=>now('Mughal Empire')(p)&&ind(p))},
  end(G){const n=sum([G.bengal!=='real',G.panipat!=='real',G.peshwa!=='real',G.south!=='real']);
    return[['What really happened','','Bengal pays for British armies, the Indian powers are beaten one at a time, and by 1850 the Company controls almost all of India.'],
    ['Slowed, not stopped','Quite plausible','The British still win most of India, but one region keeps its own ruler under British influence. Fixing one mistake is not enough when the others remain.'],
    ['A divided India','Possible','The British keep the lands they won early and the coast, but no more. India becomes a patchwork, with the Marathas as the largest Indian power.'],
    ['The Marathas lead India','Possible','The British are left with a corner of the map. Most of India is ruled from Pune or allied to it, and has to modernise on its own terms.'],
    ['One Maratha India','Long shot','By 1850 one Indian state covers the subcontinent. The British are traders here, not rulers, and there is no Raj to win freedom from.']][n]}
}};
export const realFlags=s=>Object.fromEntries(STORIES[s].decisions.map(d=>[d.id,'real']));

/** Works out every date of a story. data is whatif-<story>.json; ix turns a state's source name into its number. */
export function run(story,data,flags,ix){
  const S=STORIES[story],F=data.frames,cells=data.cells.map(c=>({a:c[0],x:c[1],y:c[2],own:c[3],leaf:c[4]||c[3]})),real=Object.values(flags).every(v=>v==='real'),out=[];
  const ids=n=>new Set(n.map(ix)),sets=new Map(),set=n=>{const k=n.join('|');let s=sets.get(k);if(!s)sets.set(k,s=ids(n));return s};
  F.forEach((y,f)=>{
    const own=cells.map(c=>c.own[f]),pat=cells.map(()=>-1),each=(t,fn)=>cells.forEach((c,i)=>{if(t(Object.assign(c,{i})))fn(c,i)});
    const k={f,y,G:flags,
      is:(yr,...n)=>{const g=F.indexOf(yr),s=set(n);if(g<0)throw Error('no date '+yr);return c=>s.has(c.own[g])||s.has(c.leaf[g])},
      now:(...n)=>{const s=set(n);return c=>s.has(own[c.i])},
      give:(n,t)=>{const o=ix(n),hit=[];each(t,(c,i)=>hit.push(i));hit.forEach(i=>{own[i]=o;pat[i]=-1})},
      lean:(n,t)=>{const o=ix(n);each(t,(c,i)=>{if(own[i]!==o&&own[i]>=0)pat[i]=o})},
      copy:(yr,t)=>{const g=F.indexOf(yr),hit=[];each(t,(c,i)=>hit.push(i));hit.forEach(i=>{own[i]=cells[i].own[g];pat[i]=-1})},
      prev:t=>each(t,(c,i)=>{own[i]=out[f-1].own[i];pat[i]=out[f-1].pat[i]}),
      swap:(a,b)=>{const s=set(a),o=ix(b);pat.forEach((v,i)=>{if(s.has(v))pat[i]=own[i]===o?-1:o})}};
    S.build(k);S.names?.(k);out.push({year:y,own,pat});
  });
  return{frames:out,cells,real,end:S.end(flags)};
}
/** Land ruled and land influenced by each state on one date, in thousand km² */
export function totals(cells,fr){const m=new Map(),g=o=>{let v=m.get(o);if(!v)m.set(o,v={o,land:0,pull:0});return v};cells.forEach((c,i)=>{if(fr.own[i]>=0)g(fr.own[i]).land+=c.a;if(fr.pat[i]>=0)g(fr.pat[i]).pull+=c.a});return[...m.values()].sort((a,b)=>b.land+b.pull-a.land-a.pull)}
