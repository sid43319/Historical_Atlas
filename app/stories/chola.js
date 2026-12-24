const box=(a,b,c,d)=>p=>p.x>=a&&p.x<=b&&p.y>=c&&p.y<=d;
const C='Chola Empire',R='Chauhan Dynasty',W='Western Chalukya Empire',U='Ghurid Dynasty',D='Delhi Sultanate',S='Srivijaya';
// what the Chola answers add up to. A skipped question keeps the value 'real', so the earlier answer is read first
const chola=G=>{const bengal=G.ganges==='hold',strait=G.sea==='hold',far=bengal||strait;return{bengal,strait,far,keep:far&&G.stretch==='far',all:far&&G.stretch==='all',lanka:far?(G.stretch==='all'?'fight':'real'):G.lanka}};
// how Prithviraj's war ends: 0 beaten, 1 Ajmer holds but Delhi is lost, 2 a border in Punjab, 3 all of Punjab
const north=G=>{const friend=G.envoy==='help'||G.rivals==='league';return G.victory==='chase'?3:G.morning==='strike'||(G.morning==='walls'&&friend)?2:G.morning==='walls'?1:0};
export default {
  title:'Who will rule medieval India?',short:'Cholas and Chahamanas',lead:C,view:{lon:84,lat:19,zoom:4},follow:[C,W,R,U,D,'Pandya Empire',S],
  intro:'Around 1000 India was a land of many strong kingdoms. In the far south the Cholas had an army, a navy and rich temples. In the north, kings such as the Chahamanas guarded the roads between the desert and the Ganges.',
  watch:[
    {year:1000,title:'Rajaraja looks overseas',text:'Rajaraja the Great rules from Thanjavur. His fleet has already struck Sri Lanka and ruined its old capital, Anuradhapura. In 1010 he completes a giant stone temple to Shiva in his own capital.'},
    {year:1030,title:'To the Ganges and beyond',text:'Rajaraja’s son Rajendra takes the rest of Sri Lanka, and around 1023 his army marches as far as the Ganges. In 1025 his fleet crosses the ocean and raids the ports of Srivijaya. He builds a new capital named after the Ganges march.'},
    {year:1060,title:'A crown on the battlefield',text:'The Cholas and the Chalukyas fight over the Deccan for decades. At Koppam in 1054 the Chola king Rajadhiraja is killed in battle. His younger brother takes command, wins the day and is crowned on the field.'},
    {year:1100,title:'Sri Lanka breaks free',text:'In 1070 Vijayabahu drives the Cholas out of Sri Lanka and rules from Polonnaruwa. In the same year Kulottunga takes the Chola throne. He gives up the island and holds on to the mainland.'},
    {year:1150,title:'The Hoysalas rise',text:'Around 1116 Vishnuvardhana of the Hoysalas takes Talakad from the Cholas. With it goes most of their land in the Mysore country. The Hoysalas still call the Chalukyas their overlords, but act more and more like kings.'},
    {year:1192,title:'Two battles at Tarain',text:'In 1191 Prithviraj of Ajmer beats Muhammad of Ghor at Tarain, north of Delhi. Muhammad comes back in 1192 with a new army and wins. Prithviraj is captured and killed, and the road to Delhi is open.'},
    {year:1206,title:'Ghor loses its master',text:'Muhammad’s generals have carried his rule across the Ganges plain. In 1206 he is murdered on his way home from Punjab. His commander Qutb al-Din Aibak takes charge in India, and the Delhi Sultanate begins.'},
    {year:1236,title:'Delhi rises, the Cholas shrink',text:'Sultan Iltutmish dies in 1236 after making Delhi the strongest power in the north. His daughter Raziya takes the throne that year. In the south the Pandyas have beaten the Cholas, whose last known king disappears from the records in 1279.'}],
  roles:[
    {id:'chola',state:C,name:'The Chola kings',brief:'You are the royal house of Thanjavur in the Tamil south. You hold the rich Kaveri rice lands, part of Sri Lanka and a fleet, and the Chalukyas of the Deccan are your oldest enemy.'},
    {id:'ajmer',state:R,name:'Prithviraj of Ajmer',brief:'You are the young king of the Chahamanas, also called the Chauhans. Rival kings sit to your south and east, and to the west a new power from Ghor in Afghanistan is coming down the Indus.'}],
  decisions:[
    {id:'ganges',role:'chola',year:1023,q:'Your army has reached the Ganges. What now?',
      scene:'You are Rajendra Chola. Your general has marched north past Odisha and beaten one king after another in Bengal. The treasure carts are full. The men are more than 1,500 kilometres from home, and the Chalukyas are still at your back.',
      o:[['real','Bring home tribute and holy water','You came for glory and you have it. The north can remember your name while the army guards the Kaveri.','The army returns with jars of Ganges water. Rajendra calls himself the Chola who took the Ganges and builds a new capital, Gangaikonda Cholapuram.'],
        ['hold','Leave governors and garrisons','The delta is rich and your ships can reach it. Land that keeps paying is worth more than one load of treasure.','Chola officers settle in the river ports of Bengal and along the Odisha coast. Everything they need comes by sea.'],
        ['deccan','Swing west and strike the Chalukyas','The army is together, proud and unbeaten. Your oldest enemy will not expect it from the north-east.','The Chalukyas are caught between two fronts and give up the land south of the Krishna for a time.']]},
    {id:'sea',role:'chola',year:1025,q:'Srivijaya stands between you and China. What do you do?',
      scene:'Your merchants sail to China through the narrow strait beside Sumatra. Srivijaya controls the harbours there, and traders say it interferes with their business. Your fleet can carry an army across the Bay of Bengal with the monsoon wind.',
      o:[['real','Strike the ports and sail home','A sudden blow from the sea will teach respect. You need open harbours there, not another border to defend.','The fleet hits port after port, captures the king of Srivijaya and carries off his jewelled war gate. Then most of it goes home.'],
        ['hold','Take Kadaram and stay','Whoever holds a harbour on the strait can set the tolls. The merchant guilds would help to pay for the garrison.','A Chola governor sits at Kadaram, on the coast of today’s Malaysia. Tamil guilds build warehouses around his fort.'],
        ['treaty','Send envoys and merchants','Srivijaya’s king has paid for a shrine in your own port of Nagapattinam. Trade grows best where nobody is burning ships.','The two courts agree on tolls. Chola ships pass the strait as guests and leave no garrison behind.']]},
    {id:'lanka',role:'chola',year:1070,when:G=>G.ganges!=='hold'&&G.sea!=='hold',q:'Sri Lanka is in revolt. How do you answer?',
      scene:'You are Kulottunga, new on the throne after a year of trouble at home. Prince Vijayabahu has attacked your garrisons in the north of the island. The Chalukyas are watching the mainland frontier.',
      o:[['real','Let the island go','A new king needs his army close by. The mainland feeds the kingdom, and the island has been a war for years.','The garrisons are lost and Vijayabahu is crowned. Kulottunga puts his strength into the mainland and the sea trade.'],
        ['fight','Send the fleet and hold the north','Pearls, elephants and the sea lane past the island are worth a fight. Other subjects will notice if you give way.','Fresh troops hold Polonnaruwa. The island stays Chola for another two generations, with a revolt every few years.'],
        ['ally','Offer Vijayabahu a crown and a treaty','He wants a throne and you want quiet ports. A marriage between the two houses could give both.','Vijayabahu rules the whole island as a friend. Chola merchants keep their streets in the ports.']]},
    {id:'stretch',role:'chola',year:1070,when:G=>G.ganges==='hold'||G.sea==='hold',q:'You have more frontiers than soldiers. What gives?',
      scene:'You are Kulottunga, new on the throne after a year of trouble at home. Sri Lanka is in revolt, the Chalukyas are watching the Deccan, and your governors overseas are asking for men and pay.',
      o:[['real','Call the distant garrisons home','Thanjavur has to be safe before anything else is. Merchants can trade where soldiers have left.','The ships bring the soldiers back. Sri Lanka slips away too, and the Cholas are a mainland power again.'],
        ['far','Give up Sri Lanka, keep the ports','The island costs men and the ports earn money. You can guard what pays for itself.','The army leaves Sri Lanka to Vijayabahu. The overseas governors get their ships, and stay.'],
        ['all','Raise taxes and hold everything','One retreat invites the next. The temples and the guilds are rich, and this is the moment to ask them.','Every frontier gets its soldiers. The villages pay for it, and the village councils begin to protest.']]},
    {id:'deccan',role:'chola',year:1075,q:'Two Chalukya brothers want one throne. Where do you stand?',
      scene:'Someshvara wears the Chalukya crown, and his brother Vikramaditya is gathering an army against him. Vikramaditya once married into the old Chola line and never wanted you as king. Both sides would like to know what you will do.',
      o:[['real','Join the war against Vikramaditya','He is the abler brother and he is already your enemy. Better to face him now, with an ally beside you.','You win ground near Kolar, but Vikramaditya takes his brother’s throne and rules for fifty years. Late in Kulottunga’s reign Vengi and the Mysore plateau slip away.'],
        ['settle','Agree a border with Vikramaditya','Your families have fought for a hundred years over the same few forts. A ruler who owes you his quiet frontier may keep his word.','The two kings fix the border on the Tungabhadra river. The army goes home, and so does the Chalukya army.'],
        ['march','March on the Deccan for yourself','A family at war cannot guard its forts. No Chola king has had such a chance at the plateau.','The Cholas push up to the Krishna river and beyond. The two brothers’ lords lose half their lands.']]},
    {id:'madurai',role:'chola',year:1205,q:'You have beaten the Pandya king. What do you do with him?',
      scene:'You are Kulottunga III. The Pandyas of Madurai were once under your family, and now they have rebelled again. Their city has fallen to you, and their king is waiting to hear his fate.',
      o:[['real','Humble him, then return his crown','Everyone must see who is master. After that, a local king keeps order more cheaply than your soldiers.','You tear down the Pandya coronation hall and give the king back his throne. About ten years later his brother sacks Thanjavur in revenge, and the Cholas end up as the junior house.'],
        ['rule','Send governors and rule Madurai','This is not the first Pandya revolt. With no Pandya court there would be nobody to rebel around.','Chola officers take over the city and its pearl coast. Resistance moves to the hills and never quite stops.'],
        ['ally','Make him a partner by marriage','Armies have marched on Madurai for generations, and it always costs you. Two houses tied by blood can share the south.','The Pandya king keeps his hall and his honour. His brother grows up as a Chola son-in-law and commander.']]},

    {id:'envoy',role:'ajmer',year:1178,q:'Muhammad of Ghor is marching on Gujarat. What do you do?',
      scene:'You are about twelve years old, and your mother and ministers help you rule. An army from Ghor is passing along the edge of your lands to attack the Chaulukyas of Gujarat, your family’s old rivals. Envoys from Ghor have been to your court.',
      o:[['real','Stay out and let them fight','Two of your enemies are about to weaken each other. Your chief minister says there is no reason to stop them.','Gujarat beats Muhammad in the hills near Mount Abu without you. He gives up the desert road and turns to Punjab.'],
        ['help','Ride to help Gujarat','An army that crosses the desert once can do it again. A shared fight could also end an old feud.','Your horsemen join the battle near Mount Abu and Muhammad is driven back. For the first time in years Ajmer and Gujarat are on good terms.'],
        ['deal','Let him pass, and share the gains','Gujarat has raided your family’s lands for years. If Ghor wants a road, you can name the price.','With guides and water from your side, the men of Ghor take the north of Gujarat. You get gold and a promise of friendship.']]},
    {id:'rivals',role:'ajmer',year:1182,q:'You are old enough to lead the army. Where to first?',
      scene:'The Chandelas to the east are wealthy. Jayachandra of Kannauj thinks he, not you, is the first king of the north. In Lahore the last Ghaznavid ruler is weak, and Muhammad of Ghor has begun to press him.',
      o:[['real','East, against the Chandelas','A young king has to win respect. Their land is close, their treasure is real, and your lords want a campaign.','You raid deep into Chandela country and win fame, but no lasting land. Ghor takes Lahore in 1186.'],
        ['lahore','North-west, to take Lahore','Punjab is the gate to every kingdom in the north. Its ruler is weak today and may be replaced by someone stronger.','Lahore opens its gates after a siege. You now hold Punjab, and face Ghor directly across the Indus.'],
        ['league','To Kannauj, to make peace','Neither of you can feel safe while the other is an enemy. Shared borders need fewer soldiers when both kings agree.','After long talks and a royal wedding, Kannauj and Ajmer swear to help each other. The Chandelas join as well.']]},
    {id:'victory',role:'ajmer',year:1191,q:'Muhammad of Ghor is beaten. What next?',
      scene:'He had seized your frontier fort of Tabarhinda, and you met him on the plain of Tarain, north of Delhi. He was wounded and his army is running west. His garrison still holds the fort behind its walls.',
      o:[['real','Besiege the fort','You cannot leave an enemy garrison on your own road. The horses are tired and the fort is close.','The fort holds out for about thirteen months before it gives in. Muhammad uses that time to build a new army.'],
        ['chase','Chase him to the Indus','An army is weakest on the day it runs. Push on now and all of Punjab could be yours.','Your cavalry follows the retreat to the river. The garrisons in Punjab give up one by one, and you put your own men in the crossings.'],
        ['treaty','Offer peace for a fixed border','He has lost and he knows it. A sworn border and a ransom would let you turn to your rivals at home.','He signs, pays and hands back the fort. Within a year messengers say that he is gathering men again.']]},
    {id:'morning',role:'ajmer',year:1192,when:G=>G.victory!=='chase',q:'He is back, and he asks for time to talk. What do you do?',
      scene:'Muhammad of Ghor has returned to Tarain with a larger army, mostly fast horsemen with bows. You have offered him a safe way home. He says that he must first ask his brother, who is his king. Your camp is large, and other kings have sent men to join you.',
      o:[['real','Accept, and wait in camp','You are the stronger side on your own ground. If his brother says yes, you win without losing a man.','Before dawn his archers ride into your sleeping camp. They pretend to flee, draw your men out and break them. You are captured, and later killed.'],
        ['strike','Attack before he is ready','His men are still settling in after a long march. Talking gives him days that you do not have to give.','Your elephants and heavy horsemen hit his camp while it is still being built. Many of his archers never reach their horses.'],
        ['walls','Pull back to the forts','His horses need grass and summer is coming. High walls at Ajmer and Delhi have worn out armies before.','He finds empty wells and closed gates. The next months will show who can come to help you.']]},
    {id:'guest',role:'ajmer',year:1221,when:G=>north(G)>=2,q:'A hunted prince asks you for shelter. What do you say?',
      scene:'Your heirs now rule from Ajmer. Genghis Khan has destroyed the empire of Khwarezm, and its prince Jalal al-Din has swum his horse across the Indus to escape. The Mongols are on the far bank. The old Ghurid lands in Punjab have fallen into pieces.',
      o:[['real','Refuse him politely','He brings a few thousand good soldiers and the worst enemy in the world. This is not your quarrel.','You send presents and tell him that the climate would not suit him. The Mongols do not cross in force, though they raid Punjab in later years.'],
        ['shelter','Take him in','He has fought the Mongols and knows how they move. You may have to face them one day in any case.','His veterans train your cavalry. The Mongols treat his welcome as an insult, and come for Punjab.'],
        ['cross','Shut him out and fortify the Indus','The forts at the crossings are few and old. With strong ones there, neither he nor the Mongols could come and go as they please.','Your men build and garrison forts from Attock southwards. It is costly, but every raider now meets a wall first.']]}],
  build(k){const{y,is,now,give,lean,G}=k,c=chola(G),n=north(G),main=p=>!(p.x>79.4&&p.y<9.95);
    // --- the Cholas
    const bengal=p=>is(1030,'Pala Empire','Chandra Dynasty')(p)&&p.y<24.6,odisha=is(1100,'Eastern Ganga Kingdom'),strait=p=>is(1030,S)(p)&&p.y>3&&p.x<104;
    const overseas=y<=1060||(y===1100&&(c.keep||c.all))||(y>1100&&c.keep);
    if(y>=1030&&overseas){
      if(c.bengal){if(y<=1150)give(C,bengal);give(C,odisha)}
      if(c.strait)give(C,strait)}
    if(G.sea==='real'){if(y===1030)lean(C,now(S));if(y===1060)lean(C,strait)}
    if(c.strait&&y>=1030&&overseas)lean(C,now(S));
    if(G.ganges==='deccan'&&y===1030)give(C,p=>now(W)(p)&&p.y<16.9);
    const isle=p=>is(1100,'Kingdom of Polonnaruwa')(p);
    if(c.lanka==='fight'&&(y===1100||(y===1150&&!c.all)))give(C,p=>isle(p)&&is(1060,C)(p));
    if(c.lanka==='ally'&&y>=1100&&y<=1206)lean(C,isle);
    if(G.deccan==='settle'){if(y===1150)give(C,p=>is(1100,C)(p)&&main(p));if(y>=1192)give(C,p=>is(1150,C)(p)&&p.y>13&&p.x>78.5)}
    if(G.deccan==='march'){if(y===1100||(y===1150&&!c.all))give(C,p=>is(1100,W)(p)&&p.y<17.6);if(y>=1150&&!c.all)give(C,p=>is(1100,C)(p)&&main(p)&&(y===1150||is(1150,'Hoysala Kingdom')(p)))}
    if(y===1236){if(G.madurai==='rule')give(C,now('Pandya Empire'));if(G.madurai==='ally')lean(C,now('Pandya Empire'))}
    // --- Prithviraj
    const turk=now(U,D),raj=box(70.5,94,21,34.7),mon=now('Mongol Empire');
    const punjab=p=>raj(p)&&p.y>27.8&&is(1192,U)(p)&&p.x>71.4;
    const east=G.rivals==='lahore'?73:G.victory==='treaty'?74.2:75;
    if(n===0&&G.rivals==='league'&&y===1206)k.copy(1192,p=>turk(p)&&is(1192,'Gahadavala Dynasty','Chandela Kingdom')(p));
    if(n&&y>=1206)k.copy(1192,p=>raj(p)&&turk(p)&&!is(1192,U)(p));
    if(n>=2&&y===1236)k.copy(1192,p=>turk(p)&&!is(1192,U)(p));
    if(G.envoy==='deal'&&y>=1192&&n<2)give(y===1236?D:U,p=>is(1192,'Chaulukya Dynasty')(p)&&p.y>23.4);
    if(G.envoy==='deal'&&y===1192&&n===2)give(U,p=>is(1192,'Chaulukya Dynasty')(p)&&p.y>23.4);
    if(n>=2&&y>=1192){
      give(R,p=>punjab(p)&&!mon(p)&&(n===3||y===1236||p.x>east));
      if(y===1236){give(R,now(D));if(G.guest==='cross')give(R,p=>punjab(p)&&mon(p));
        if(G.guest==='shelter')give('Mongol Empire',p=>punjab(p)&&p.x<76.2&&p.y>29)}
      if(G.rivals==='league')lean(R,now('Gahadavala Dynasty','Chandela Kingdom'));
      if(G.envoy==='help')lean(R,now('Chaulukya Dynasty'))}},
  end(G,role){
    if(role==='ajmer'){const n=north(G),league=G.rivals==='league',help=G.envoy==='help',deal=G.envoy==='deal';
      if(['envoy','rivals','victory','morning','guest'].every(d=>G[d]==='real'))return['What really happened','','Prithviraj won at Tarain in 1191 and lost everything there in 1192. Within about fifteen years Ghor’s generals had taken Delhi, Kannauj and most of the Ganges plain. By 1236 the Delhi Sultanate was the great power of the north.',[['Borders','The Delhi Sultanate reached from Punjab to Bengal.'],['People','Many temples were destroyed in the wars. Later, Persian and Indian ways mixed into new kinds of music, building and language.']]];
      if(n===0)return league?['Kannauj holds out for a while','Quite plausible','The camp at Tarain is lost, and Ajmer with it. But the league you made keeps Kannauj and the Chandelas in the fight, so the middle Ganges stays free in 1206. By 1236 the sultans of Delhi have worn it down too.',[['Borders','The Ganges plain falls a generation later than it might have.'],['People','The delay gives towns and temples time to move their treasures and scholars away.']]]:
        deal?['The friend who came back','Quite plausible','Ghor used your road to Gujarat, and then came for you. With Ajmer gone and northern Gujarat already in his hands, there is nobody left in the west to stop his generals.',[['Borders','The Delhi Sultanate of 1236 also holds the north of Gujarat.'],['People','The merchants of Gujarat pay a new master, two or three lifetimes early.']]]:
        ['The same dawn at Tarain','Quite plausible',(help?'Gujarat remembers your help, but it is too far away on the morning that matters.':G.rivals==='lahore'?'Lahore made you stronger, but one surprise attack undid it all.':'The peace you signed only gave both sides a year to prepare.')+' Your camp is overrun, and the Ganges plain falls after you. By 1236 the map looks much as it did in our own history.',[['Borders','The Delhi Sultanate rules the north from Punjab to Bengal.'],['People','Your family lives on as lesser kings in the fort of Ranthambore.']]];
      if(n===1)return['Ajmer behind its walls','Possible','The forts of Rajasthan hold, but no friend comes and Delhi is lost. A sultan rules there and in Punjab. Without Ajmer he cannot safely push on down the Ganges, so Kannauj and Bengal keep their own kings.',[['Borders','The north is split three ways: a sultanate in Delhi and Punjab, your desert kingdom, and the kings of the Ganges.'+(deal?' The sultan also holds the north of Gujarat.':'')],['People','Raids across the border go on for years, and farmers near Delhi suffer most.']]];
      const g=G.guest,where=g==='cross'?'to the Indus':g==='shelter'?'only to eastern Punjab':'across Punjab, up to the Mongol frontier';
      return[g==='cross'?'A wall on the Indus':g==='shelter'?'The Mongols at the gate':league||help?'The first king of the north':'Ajmer and Delhi stand',g==='cross'?'Long shot':league||help?'Possible':'Long shot',
        (n===3?'Ghor never recovers from the chase to the Indus. ':'Ghor’s second army fails, and his empire breaks up after his death. ')+'There is no Delhi Sultanate. '+(g==='shelter'?'But sheltering the prince of Khwarezm brings Mongol armies into Punjab, and much of it is lost.':g==='cross'?'With forts on the river, your heirs guard the road that every invader of the north has used.':'The Mongols, not the sultans, are now the danger your heirs must watch.'),
        [['Borders','The Chahamana kingdom reaches from Ajmer '+where+'.'],['Influence',league||help?(league&&help?'Kannauj, the Chandelas and Gujarat':league?'Kannauj and the Chandelas':'Gujarat')+' follow your lead in war, though they keep their own crowns.':'Kannauj, Gujarat and the Chandelas are still rivals. India stays a land of many kings.'],['People',g==='shelter'?'Towns in Punjab are burned, and refugees crowd the roads to Delhi.':'The old temple cities and universities of the Ganges have a better chance to survive. Persian learning still arrives, but with traders and refugees.']]];
    }
    const c=chola(G),V=G.deccan==='settle',H=G.deccan==='march'&&!c.all,P=G.madurai,F=c.keep;
    if(['ganges','sea','lanka','stretch','deccan','madurai'].every(d=>G[d]==='real'))return['What really happened','','The Cholas reached the Ganges and raided across the ocean, but kept neither. Long wars wore them down, and the Pandyas they had humbled took revenge around 1216. By 1236 only a small kingdom was left, and it ended in 1279.',[['Borders','The south was shared between Pandyas, Hoysalas, Kakatiyas and a shrunken Chola state.'],['People','The great temples and bronze statues remain. So do old Tamil links with South East Asia.']]];
    const score=(V||H?1:0)+(P!=='real'?1:0)+(F?1:0);
    const land=[V&&'the Vengi coast',H&&'the southern plateau around Mysore',P==='rule'&&'Madurai',F&&c.bengal&&'the Odisha coast',F&&c.strait&&'ports on the Malay strait'].filter(Boolean),list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
    const first=[F&&(c.bengal&&c.strait?'Garrisons overseas pay for themselves through trade. Bengal is lost after about a century, but the ports stay.':c.bengal?'Bengal is Chola for about a century and then breaks away, but the Odisha coast stays.':'The port of Kadaram makes the Cholas a power on both sides of the ocean.'),
      c.all&&'Holding every frontier at once drains the treasury, and by 1150 the distant lands are gone.',
      c.far&&!F&&!c.all&&'The garrisons overseas last for one lifetime and then come home.',
      V&&'Peace with the Chalukyas saves both houses a century of war.',H&&'The Deccan conquest reaches the Krishna, but it is too much to hold and shrinks back before 1192.',
      G.deccan==='march'&&c.all&&'The Deccan conquest goes the same way.',
      c.lanka==='ally'&&'Sri Lanka stays a friendly neighbour until the wars of the 1200s.',c.lanka==='fight'&&!c.all&&'Sri Lanka is held for two more generations, at a high price for the islanders.',
      G.ganges==='deccan'&&'The land you took from the Chalukyas in the 1020s is lost again within a few decades.',G.sea==='treaty'&&'Tolls agreed with Srivijaya keep the China trade open.'].filter(Boolean).slice(0,2).join(' ');
    const last=P==='real'?' Around 1216 the Pandyas still take their revenge on Thanjavur.':P==='rule'?' Madurai is held by force, so there is no Pandya king to take revenge.':' The Pandyas stay partners, and Thanjavur is never sacked.';
    const head=score===3?['An empire of two shores','Long shot']:score===2?(F?['The ports and the plains','Long shot']:['The Cholas stay masters of the south','Possible']):F?['An empire of harbours','Long shot']:V?['The peace that lasted','Possible']:H?['A kingdom on the plateau','Possible']:P==='rule'?['Madurai under guard','Possible']:P==='ally'?['Two crowns, one family','Quite plausible']:['A different road to the same end','Quite plausible'];
    return[...head,(first+last).trim(),[['Borders',land.length?'In 1236 the Cholas hold '+list(['the Kaveri lands',...land])+'.':'In 1236 the Cholas hold only a small kingdom, as in our own history.'],
      ['Influence',P==='ally'?'The Pandya kings in Madurai follow the Chola lead.':F&&c.strait?'What is left of Srivijaya looks to Chola captains, not to China alone.':P==='rule'?'The Yadavas and Kakatiyas to the north are now the rivals to watch.':'The Pandyas are the rising power in the south.'],
      ['People',c.all?'Heavy taxes turn many villages against the crown.':F?'Tamil traders and temples spread along the coasts, and so do soldiers who were never invited.':P==='rule'?'Life in Madurai goes on under foreign officers, with revolts and punishments.':V?'Fewer armies march across the farms of the borderlands.':P==='ally'?'The temple towns are spared a sack, and their schools and workshops go on.':'Farmers on the borders carry the cost of the long wars.']]]}
};
