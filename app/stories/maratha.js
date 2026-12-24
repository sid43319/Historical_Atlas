const T='Maratha Empire',B='British Empire',M='Kingdom of Mysore',N='Nawabs of Bengal',Q='Mughal Empire',H='Hyderabad State';
// what the Peshwa's answers add up to. A skipped question keeps the value 'real', so the earlier answer is read first
const pune=G=>{
  const friend=G.march==='jat'||G.march==='awadh';
  const north=G.march==='deal'?1:friend?(G.terms==='follow'?2:1):G.battle==='strike'?1:0;         // 0 lost, 1 Delhi, 2 Delhi and Punjab
  const saved=G.march==='real'&&G.battle==='slip';                                                  // the army lives, the north does not
  const unity=G.heir==='real'?(G.bassein==='holkar'?1:G.bassein==='council'?.75:0):G.army==='one'?1:G.army==='light'?.5:0;
  const s=(north===2?1:north?.5:saved?.25:0)+(G.mysore==='back'?1:G.mysore==='out'?.5:0)+unity+(G.heir==='regent'?.5:0);
  return{friend,north,saved,unity,s,tier:s>=2.5?3:s>=1.5?2:s>=.75?1:0}};
export default {
  title:'Who will inherit India?',short:'Marathas and the Company',lead:T,view:{lon:80,lat:22.5,zoom:4.4},follow:[T,B,'Durrani Empire',Q,N,H,M],
  intro:'In the 1750s the Mughal emperors had a famous name and little power. The Marathas were the strongest state in India, the Afghans were pushing in from the north-west, and a British trading company held a few towns on the coast.',
  watch:[
    {year:1757,title:'Plassey',text:'On 23 June 1757 Robert Clive’s small army beats the Nawab of Bengal at Plassey. The Nawab’s own commander, Mir Jafar, had made a secret deal with the Company. He becomes the new Nawab, and the Company has power over him.'},
    {year:1765,title:'Disaster at Panipat',text:'In 1758 Maratha horsemen ride into Punjab. On 14 January 1761 the Afghan king Ahmad Shah Durrani destroys their great army at Panipat, north of Delhi. The Peshwa dies a few months later.'},
    {year:1765,title:'The Company collects the taxes',text:'In 1764 the Company beats the Mughal emperor and his allies at Buxar. In 1765 Emperor Shah Alam gives it the right to collect the taxes of Bengal, Bihar and Orissa. A trading firm now has the income of a state.'},
    {year:1775,title:'An uncle asks for help',text:'The Marathas have recovered, and in 1772 they bring Shah Alam back to Delhi. Then the young Peshwa is murdered in 1773. In 1775 his uncle Raghunathrao promises land to the British if they put him in power, and war begins.'},
    {year:1800,title:'Tipu and Nana are gone',text:'The first war with the Company ends in 1782 with little changed. In 1799 the British and the Nizam kill Tipu Sultan of Mysore and break up his state. In March 1800 Nana Phadnavis, the minister who held the Marathas together, dies.'},
    {year:1818,title:'The chiefs fall out',text:'In 1802 Holkar beats the Peshwa and Shinde outside Pune. The Peshwa runs to the British and signs a treaty that puts their troops in his lands. In 1803 the Company beats Shinde and Bhonsle at Assaye and takes Delhi.'},
    {year:1818,title:'The last Peshwa',text:'The Peshwa turns on the British in November 1817 and loses. He surrenders in June 1818 and is sent north with a pension. Shinde, Holkar and Bhonsle keep thrones, but under British control.'},
    {year:1850,title:'The Company’s India',text:'The Company takes Sindh in 1843 and the Sikh kingdom of Punjab in 1849. It now rules most of India or controls its princes. In 1857 a great revolt breaks out, and the next year the British Crown takes over.'}],
  roles:[
    {id:'peshwa',state:T,name:'The Maratha Peshwa',brief:'You lead the Marathas from Pune as Peshwa, or chief minister. Your horsemen collect tribute from the far south to Delhi, but great chiefs such as Shinde, Holkar and Bhonsle each have an army of their own.'},
    {id:'company',state:B,name:'The British East India Company',brief:'You are a company of London merchants with forts at Calcutta, Madras and Bombay. Your shareholders want profit, and your officers in India want much more than that.'}],
  decisions:[
    {id:'march',role:'peshwa',year:1760,q:'The Afghans hold the north. How do you go to meet them?',
      scene:'Ahmad Shah Durrani has marched down from Afghanistan and beaten your generals near Delhi. Your cousin Sadashivrao Bhau has just won a great victory in the south with modern guns. You can send him north, but the choice of friends and methods is yours.',
      o:[['real','Send the whole army and its guns','French-style guns and drilled infantry won in the south. A grand army will bring the doubtful princes to your side.','Bhau takes Delhi with a huge train of guns, families and pilgrims. The Jat king leaves him after a quarrel, and Awadh joins the Afghans.'],
        ['jat','Follow the Jat king’s plan','Suraj Mal knows this country. He would leave the families and heavy guns in his forts and send fast horsemen to cut the Afghan supplies.','Families and heavy guns wait safely near Agra and Bharatpur. Jat grain feeds your riders, and they cut the Afghan roads.'],
        ['awadh','First win over the Nawab of Awadh','Awadh has money, grain and an army between you and the Afghans. Dropping your claims on Banaras and Allahabad would cost less than a war.','The Nawab dislikes the Afghans’ friends more than he dislikes you. For the two cities and a high office he joins your side.'],
        ['deal','Offer the Afghans Punjab for peace','Punjab costs more to hold than it pays. Ahmad Shah wants to go home, and you want Delhi.','The two sides agree a border on the Sutlej river. The Afghans keep Punjab and you keep your say in Delhi.']]},
    {id:'battle',role:'peshwa',year:1760,when:G=>G.march==='real',q:'The Afghans are between you and home. When do you fight?',
      scene:'It is November at Panipat, north of Delhi. The Afghan army has crossed the Yamuna behind you. You have strong guns, a deep trench and tens of thousands of families and pilgrims in the camp. Food still comes in, but more slowly each week.',
      o:[['real','Dig in and let them attack','Your guns are better than theirs from behind a trench. They are far from home too, and money is on its way to you.','The food runs out before the money comes. On 14 January 1761 a starving army marches out, and the defeat costs tens of thousands of lives.'],
        ['strike','Attack in the first week','Your men and horses are at their strongest now. So is your credit with the grain dealers.','The battle is long and bloody, and neither army is destroyed. Ahmad Shah makes terms and leaves Delhi to you.'],
        ['slip','Leave the guns and break out south','Guns can be cast again. Horsemen who reach Delhi can live to choose a better day.','Many of the camp followers are caught on the road, but most of the army gets away. The Afghans hold the north this year.']]},
    {id:'terms',role:'peshwa',year:1760,when:G=>G.march==='jat'||G.march==='awadh',q:'The Afghans are short of food and offer to talk. What do you say?',
      scene:'Your riders have made it hard for them to feed their horses. Ahmad Shah’s soldiers have not been paid and want to go home before the hot season. Your new allies are tired of the war as well.',
      o:[['real','Force a battle near Delhi','They will never be weaker than now. A clear victory would settle who rules the north.','You win the field at a high price. The Afghans leave Delhi but keep Punjab.'],
        ['border','Agree on a border at the Sutlej','You came to save Delhi, and that is done. Allies stay friends longer when they are allowed to go home.','Both sides swear to the border. Delhi is yours to protect, and Punjab stays Afghan.'],
        ['follow','Let them go, then follow into Punjab','An army going home does not look back. The Sikhs in Punjab hate the Afghans and would welcome help.','Your horsemen and Sikh bands take town after town behind the retreat. Lahore has a Maratha governor again.']]},
    {id:'heir',role:'peshwa',year:1774,q:'The Peshwa has been murdered. Who should rule?',
      scene:'You are one of the ministers in Pune. Guards have killed the 18-year-old Peshwa Narayanrao in his own palace. His uncle Raghunathrao has taken power, and many think he ordered it. Now the widow has given birth to a son.',
      o:[['real','Drive the uncle out and rule for the baby','A man with that blood on him cannot be Peshwa. A council of ministers can keep the seat warm until the boy grows up.','Raghunathrao flees to the British in Bombay and offers them land for soldiers. Seven years of war end in 1782 with most things as they were.'],
        ['accept','Accept the uncle as Peshwa','He is a proven general who once took Lahore. A baby cannot lead, and a split would invite every neighbour in.','He rules in Pune, so he has no reason to call in the British. Several chiefs stop sending their taxes.'],
        ['regent','Put both on a council of chiefs','Shinde, Holkar and Bhonsle can watch the uncle and each other. Nobody gets everything, so nobody has to fight.','The uncle gets a title, lands and close guards. The chiefs get used to meeting in one room.']]},
    {id:'mysore',role:'peshwa',year:1790,q:'The British want help against Tipu Sultan. Your answer?',
      scene:'Tipu Sultan of Mysore has fought your family for land south of the Krishna. He has attacked a British ally, and Lord Cornwallis is offering you a full share of whatever is taken from him. The Nizam of Hyderabad is ready to join.',
      o:[['real','Join the British and take a share','Tipu holds districts that used to be yours. If he falls without you, others will divide the land.','Tipu loses half his kingdom in 1792 and you get your districts back. Seven years later the British finish him, and they are now your neighbours.'],
        ['out','Stay out and stay friendly to both','Two rivals fighting each other cost you nothing. You can trade with both sides and keep your army whole.','The war drags on without your cavalry. Tipu gives up some coast but keeps his throne.'],
        ['back','Make a pact with Tipu','He is a rival, but he has beaten British armies before. Southern powers together could limit them to their ports.','Your horsemen cut the British supply lines. Madras asks for terms, and Tipu gives back the disputed districts as your price.']]},
    {id:'army',role:'peshwa',year:1795,when:G=>G.heir!=='real',q:'The chiefs have won together. What kind of army comes next?',
      scene:'Shinde, Holkar, Bhonsle and the Peshwa’s men have just beaten the Nizam at Kharda. Shinde’s foot soldiers, drilled by European officers, were watched with envy. Everyone wants to know what the next army will look like, and who will pay for it.',
      o:[['real','Let each chief build his own','The chiefs know their men and pay their own bills. Pune has never had the money to do it for them.','Every chief hires European officers and drills his own brigades. They are fine troops, and soon they are used against each other.'],
        ['one','Build one drilled army under Pune','Guns and drill only work with one plan and regular pay. After a victory, the chiefs may agree to share the cost.','A common treasury pays for common brigades with Indian officers. The chiefs grumble, but the pay arrives on time.'],
        ['light','Put your trust in fast horsemen','Drilled infantry is slow and very expensive. Quick raids built this state and cost a quarter as much.','The Marathas avoid big battles and burn the fodder ahead of any army that comes. It is slow, ugly and hard to beat.']]},
    {id:'bassein',role:'peshwa',year:1802,when:G=>G.heir==='real',q:'Holkar has taken Pune, and you have fled. Who do you turn to?',
      scene:'You are Baji Rao II. You had Holkar’s brother put to death, and now Holkar has beaten your army and Shinde’s outside your capital. A British ship has carried you to Bassein on the coast. Everyone has an offer for you.',
      o:[['real','Sign a treaty with the British','They can put you back in Pune within months. You keep your title, and their soldiers keep your enemies away.','British troops take you home in 1803. In return you may make no war or treaty without them, and Shinde and Bhonsle go to war over it and lose.'],
        ['holkar','Make peace with Holkar','He says he wants justice for his family, not your throne. A quarrel between Marathas can be settled by Marathas.','You recognise his nephew’s rights and pay for his brother’s death. Holkar rides at your side when you return to Pune.'],
        ['council','Call all the chiefs to a council','Shinde and Bhonsle want no foreign troops in Pune. If all of them stand surety, Holkar has to listen as well.','It takes a year of hard talking. You go home with less power than before, and with every chief’s signature.']]},

    {id:'plassey',role:'company',year:1757,q:'Bengal’s generals want to remove their ruler. Do you join them?',
      scene:'Last year the young Nawab Siraj ud-Daulah captured Calcutta. You took it back, and in February he signed a peace that restored your trade. Now his general Mir Jafar and the great bankers are secretly asking for your help. Robert Clive has about 3,000 men.',
      o:[['real','Join the plot','He took your city once and may do it again, perhaps with French help. The men around him already want him gone.','At Plassey most of the Nawab’s army stands still. Mir Jafar becomes Nawab and pays the Company and its officers enormous sums.'],
        ['keep','Keep the February peace','You have what you came for, which is trade. A new ruler who owes you his throne may turn out no better.','The plot goes ahead without you and fails. The Nawab stays on his throne, and Calcutta goes back to cloth and silk.']]},
    {id:'after',role:'company',year:1761,when:G=>G.plassey==='keep',q:'The French are beaten in the south. What do you do with your army?',
      scene:'Pondicherry has fallen and no European rival is left in India. You have several thousand trained Indian soldiers around Madras. Bengal is still ruled by its Nawab. London asks when the war spending will end.',
      o:[['real','Keep it and hire it out to princes','Indian rulers will pay well for drilled troops. Without them, the next war would find you with empty forts.','The Nawab of the Carnatic and others pay for your regiments, partly in land. Madras becomes a small power of its own.'],
        ['home','Pay most of it off','Soldiers eat the profits of the trade that they protect. A few good forts and a fleet are enough.','The regiments go home. The Company’s ports live by customs, cotton and good manners.']]},
    {id:'diwani',role:'company',year:1765,when:G=>G.plassey==='real',q:'You have beaten the emperor’s army. What do you ask for?',
      scene:'After your victory at Buxar the Mughal emperor Shah Alam is in your camp, without a capital. Awadh lies open to you. Clive has come back from London to settle the peace, and Bengal’s taxes are worth more than all your trade.',
      o:[['real','The right to collect Bengal’s taxes','The emperor can sign it over with one sheet of paper. Regular income would pay for the army and for every cargo sent home.','The emperor grants it for 26 lakh rupees a year, which is 2.6 million. Bengal’s taxes now buy its own exports. In 1770 famine kills millions there, and the Company goes on collecting.'],
        ['fixed','A fixed payment from the Nawab','Your clerks know cloth, not villages. Let him collect the taxes and carry the blame, while you get a sure sum.','The Nawab’s own officials run Bengal. The Company gets its payment each year and has less to spend on war.'],
        ['delhi','March the emperor back to Delhi','A grateful emperor could open all of India to you. No army on the road is strong enough to stop yours today.','Shah Alam returns to the Red Fort behind British soldiers, and signs over Bengal’s taxes in thanks. Awadh and Delhi now lean on the Company, and the bills pile up in Calcutta.']]},
    {id:'raghu',role:'company',year:1775,when:G=>G.plassey==='real',q:'A Maratha prince offers you land for soldiers. Do you help him?',
      scene:'Raghunathrao wants to be Peshwa, and the ministers in Pune have thrown him out. He offers Bombay the island of Salsette and the port of Bassein if you put him back. Bombay is keen, but Calcutta has not been asked.',
      o:[['real','Sign, and send Bombay’s small army','Those harbours would make Bombay safe at last. A friendly Peshwa is worth a few regiments.','Calcutta is furious and the war goes back and forth for seven years. An army from Bombay has to surrender at Wadgaon. In the end you keep Salsette and drop the prince.'],
        ['refuse','Refuse, and recognise the ministers','They hold the capital and the treasury. Trade with a calm neighbour is worth more than an island.','Pune thanks you and opens its markets. Raghunathrao grows old on a pension.'],
        ['push','Send everything you can spare','Half a war is the most expensive kind. A strong blow at Pune now could settle the west coast for good.','Every regiment that can march comes west. After three hard years Raghunathrao sits in Pune, and you hold the coast from Surat to Goa.']]},
    {id:'bombay',role:'company',year:1775,when:G=>G.plassey==='keep',q:'A Maratha prince offers you land for soldiers. Do you help him?',
      scene:'Raghunathrao wants to be Peshwa, and the ministers in Pune have thrown him out. He offers Bombay the island of Salsette and the port of Bassein if you put him back. Bombay has one small army, and there is no rich Bengal treasury behind it.',
      o:[['real','Sign, and send Bombay’s small army','Those harbours would make Bombay safe at last. A friendly Peshwa is worth a few regiments.','The little army is surrounded on the road to Pune. You hand the prince over and pay for the peace.'],
        ['refuse','Refuse, and recognise the ministers','They hold the capital and the treasury. Trade with a calm neighbour is worth more than an island.','Pune thanks you and opens its markets. Raghunathrao grows old on a pension.'],
        ['push','Borrow money and hire a bigger army','Half a war is the most expensive kind. Bankers will lend against the customs of a richer Bombay.','The hired army reaches the hills below Pune and stays there until the money is gone. The bankers want theirs back for years.']]},
    {id:'tipu',role:'company',year:1798,when:G=>G.plassey==='real'||G.after==='real',q:'Tipu Sultan has been writing to the French. What do you do?',
      scene:'Tipu of Mysore lost half his land to you and your allies six years ago. Now he has asked France for soldiers, and Napoleon has landed in Egypt. Your new governor-general, Richard Wellesley, has an army ready at Madras.',
      o:[['real','March on his capital','He and his father have fought you three times already. If French troops do arrive, the price will be far higher.','Seringapatam is stormed in May 1799 and Tipu is killed. A child of the old royal family is put on a throne that you control.'],
        ['limit','Demand a treaty and an envoy at his court','No French army has come and the sea is yours. War would cost more than a man inside his palace.','Tipu signs, and sends his French officers away. Mysore stays his kingdom, with your envoy reading over his shoulder.'],
        ['share','Offer the Marathas his kingdom','They have claims there and an army close by. Let them have the cost of ruling it, and owe you a favour.','Your army and theirs take Mysore together. The Peshwa gets the land and you get the coast roads.']]},
    {id:'chiefs',role:'company',year:1803,when:G=>G.plassey==='real',q:'The Peshwa signed your treaty, but his chiefs will not. What now?',
      scene:'Baji Rao II is back in Pune with your soldiers around him. Shinde and Bhonsle have gathered their armies and say the treaty is an insult. The directors in London are worried about the debt.',
      o:[['real','Attack before they unite','Holkar is staying out of it for now. If he joins the other two, you will face a much larger army next year.','Arthur Wellesley wins at Assaye, and Lord Lake breaks Shinde’s army in the north. Holkar fights on until 1805. A last war in 1817 and 1818 ends the Peshwa’s rule.'],
        ['borders','Guard Pune and promise to go no further','You have the Peshwa, and he is worth more than a province. The chiefs may live with that if their own lands are safe.','After a tense year, Shinde and Bhonsle accept a written border. Your debts stop growing.'],
        ['leave','Take your troops out of Pune','The treaty has bought you a quarrel with half of India. Trade was good before it and can be good again.','The Peshwa has to settle with his chiefs. They keep central India, and your officers call it a disgrace.']]}],
  build(k){const{y,is,now,give,lean,G}=k,P=pune(G),K=G.plassey==='keep',tier=P.tier;
    const ceylon=p=>p.x>79.4&&p.y<9.9,ind=p=>p.x>66.5&&p.x<93&&p.y>7.9&&p.y<35&&!ceylon(p)&&!is(1757,'Tibet','Konbaung Dynasty','Gorkha Kingdom','Kingdom of Bhutan','Kingdom of Mrauk U')(p);
    const ben=is(1757,N),brit=p=>ind(p)&&now(B)(p),pun=p=>ind(p)&&p.x>71.3&&p.y>28&&is(1765,'Durrani Empire')(p),delhi=p=>ind(p)&&is(1765,Q)(p)&&p.x>75&&p.x<80.5&&p.y>25.5,mys=is(1775,M);
    const home=p=>is(1800,T)(p)&&ind(p),nw=p=>ind(p)&&p.x<78.2&&!is(1818,B,T,Q)(p);
    // --- the Peshwa's story
    if(P.north&&y>=1765&&y<=1775)give(T,delhi);
    if(P.north===2&&y>=1765&&y<=1775)give(T,p=>pun(p)&&p.x<78.5);
    if(P.north===2&&(y===1800||(y===1818&&tier>=1)))give(T,p=>pun(p)&&p.x>74.4&&p.y<31.3);
    if(G.mysore==='out'&&(y===1800||y===1818))give(M,mys);
    if(G.mysore==='back'&&(y===1800||y===1818)){k.copy(1775,p=>ind(p)&&p.y<18.2&&now(B)(p)&&!is(1775,B)(p));give(M,mys)}
    if(y===1818&&(P.unity>=.75||tier>=2))k.copy(1800,p=>ind(p)&&is(1800,T,Q)(p)&&now(B)(p));
    if(y===1850&&tier){
      if(tier>=2)k.prev(ind);
      else{if(P.unity>=.5)k.prev(p=>home(p)&&p.y<24&&p.x<78);if(G.mysore!=='real')k.prev(mys);if(P.unity<.5&&P.north)k.prev(p=>home(p)&&p.x<79&&p.y>21.5)}
      if(tier===3)give(T,p=>brit(p)&&!is(1775,B)(p))}
    // --- the Company's story
    const poor=G.diwani==='fixed',calm=!K&&G.chiefs!=='real';
    if(!K&&poor&&y>=1765){give(N,ben);lean(B,ben)}
    if(G.diwani==='delhi'&&!K&&y>=1765){if(y<1800)lean(B,p=>delhi(p)||now('Nawab of Awadh')(p));
      else if(y<1850)give(B,p=>now('Nawab of Awadh')(p)||(ind(p)&&is(1800,Q,T)(p)&&p.x>76&&p.y>26.6))}
    if(K&&y>=1765&&y<1850){
      give(N,ben);if(y===1818)k.copy(1800,p=>ind(p)&&is(1800,T,Q)(p)&&now(B)(p));
      k.copy(1775,p=>brit(p)&&!is(1775,B)(p)&&(p.y>18.2||G.after==='home'));
      if(G.after==='home')k.copy(1765,p=>brit(p)&&p.y<18.3&&p.x>75);
      if(y>=1800&&G.after==='real'&&G.tipu==='limit')give(M,mys)}
    if(!K&&y>=1800&&y<1850&&G.tipu==='limit')give(M,mys);
    if((!K||G.after==='real')&&y>=1800&&G.tipu==='share'&&(y===1800||K&&y<1850||calm))give(T,mys);
    if(calm&&y===1818)k.copy(1800,p=>ind(p)&&is(1800,T,Q)(p)&&now(B)(p)&&!(G.diwani==='delhi'&&p.x>76&&p.y>26.6));
    if(y===1850){if(K)k.prev(ind);else{if(calm)k.prev(p=>(ind(p)&&is(1800,T,Q)(p))||nw(p)||(G.tipu==='share'&&mys(p)));else if(poor)k.prev(nw);if(G.tipu==='limit')give(M,mys)}}
    if(G.raghu==='push'&&!K&&y>=1800)give(B,p=>home(p)&&p.x<74.6&&p.y>15&&p.y<21.6);
    // --- stripes: who has the last word where somebody else sits on the throne
    if(y===1775&&!(G.diwani==='delhi'&&!K))lean(T,p=>ind(p)&&now(Q)(p));
    const boss=tier===3?T:tier===2||K?null:B;
    if(y>=1800&&boss)lean(boss,p=>ind(p)&&now('Nawab of Awadh','Carnatic Sultanate',H)(p));
    if(K&&G.after==='real'&&y>=1800)lean(B,now('Carnatic Sultanate',H));
    if(y>=1800&&(tier>=2||(!K&&G.chiefs==='leave'&&y>=1818)||K))lean(T,p=>ind(p)&&now(Q)(p));
    if(!K&&G.tipu==='limit'&&y>=1800)lean(B,now(M));
    if(G.mysore==='out'&&y>=1818&&tier<2)lean(B,now(M));if(tier===3&&y>=1818)lean(T,now(M));
    if(y===1818&&!K&&!calm&&tier<2&&P.unity<.5)lean(B,p=>ind(p)&&now(T)(p));
    if(!K&&G.chiefs==='borders'&&y>=1818)lean(B,p=>ind(p)&&now(T)(p)&&p.x<76.5&&p.y<20.5);
    if(y===1850&&tier===1)lean(B,p=>ind(p)&&now(T,M)(p));
    if(y===1850&&tier<2&&!K&&!calm&&!poor)lean(B,now('Kashmir and Jammu'))},
  // states that are carried forward from an older map get the name of whoever really ran that land by then
  names({y,now,give}){if(y===1850){const old=p=>p.x>66.5&&p.x<79&&p.y>22&&p.y<36.5&&now('Durrani Empire')(p);give('Sikh Empire',p=>old(p)&&p.x>70.8&&p.y>28);give('Talpur Dynasty',p=>old(p)&&p.y<28.5);give('Emirate of Afghanistan',old)}},
  end(G,role){
    const real=['What really happened',''];
    if(role==='company'){const K=G.plassey==='keep';
      if(['plassey','after','diwani','raghu','bombay','tipu','chiefs'].every(d=>G[d]==='real'))return[...real,'Bengal’s taxes paid for a huge Indian army under British officers. With it the Company beat Mysore, the Marathas and the Sikhs one at a time. By 1850 a trading company controlled almost all of India.',[['Borders','The Company ruled from Punjab to the far south, directly or through princes.'],['People','Famines, high taxes and lost trades hurt millions. In 1857 a great uprising ended Company rule, and the Crown took over.']]];
      if(K){const h=G.after==='home',m=G.tipu;
        return h?['A company of shopkeepers','Possible','Without Bengal’s taxes there is no big army, and without a big army there is no Raj. The British are one trading nation among several, and the Marathas are the strongest power in India.',[['Borders','In 1850 the British hold only a few ports. Bengal has its own Nawab.'],['Influence',G.bombay==='push'?'The failed march on Pune is remembered as a warning not to meddle.':G.bombay==='refuse'?'Good relations with Pune make Bombay the busiest port in the west.':'Bombay’s attempt to choose a Peshwa ends in a cheap defeat.'],['People','Bengal’s weavers keep their markets for longer. India’s rulers still fight each other, and farmers still pay for it.']]]:
          ['A power in the south only','Possible','Madras grows into a middle-sized state that lives by lending out its soldiers. Bengal keeps its Nawab and its money, so the Company never gets far north of the Krishna river.',[['Borders',m==='limit'?'The British hold much of the south, but Mysore keeps its own ruler.':m==='share'?'The British hold the southern coasts, and the Marathas hold the Mysore plateau.':'The British hold most of the far south, Mysore included. The Marathas hold the centre.'],['Influence',G.bombay==='push'?'Bombay spent all it had on a march to Pune and won nothing that lasted.':G.bombay==='refuse'?'Pune and the Company keep a careful peace.':'Bombay’s attempt to choose a Peshwa fails, and Pune does not forget it.'],['People','Bengal is spared the Company’s tax collectors. In the south, princes squeeze their villages to pay for British regiments.']]]}
      const calm=G.chiefs!=='real',poor=G.diwani==='fixed',d=G.diwani==='delhi',x=G.raghu==='push',m=G.tipu;
      const first=poor?'With a fixed payment instead of taxes, the Company has to count its regiments.':d?'Putting the emperor back in Delhi gives the Company the north early, along with a mountain of debt.':'Bengal’s taxes make the Company the richest power in India.';
      const extra=[['Influence',(m==='limit'?'Mysore is still a kingdom, with a British envoy at court. ':m==='share'?(calm?'The Marathas rule Mysore and owe you for it. ':'The Marathas get Mysore, and lose it again in 1818. '):'')+(G.raghu==='refuse'?'Your refusal to back Raghunathrao is still remembered kindly in Pune.':x?'The coast around Bombay has been British since the 1770s war.':poor?'Bengal keeps its Nawab, under your eye.':'Princes everywhere keep a British officer at court.')],
        ['People',poor?'Bengal’s own officials set its taxes. Bad years still come, but some of the money stays in the province.':'Bengal still suffers the famine of 1770 under Company tax collectors, and its cloth workers lose their markets.']];
      if(calm)return[G.chiefs==='leave'?'Half of India':'A line on the map','Possible',first+(G.chiefs==='leave'?' But leaving Pune gives the Marathas time to settle their quarrels, and by 1850 they lead central India and Rajasthan.':' The promise to the Maratha chiefs holds, and the Company stops halfway across India.'),[['Borders','In 1850 you hold '+(poor?'the Ganges':'Bengal, the Ganges')+' and most of the south. '+(d?'Delhi is yours as well. ':'')+'The Marathas hold the centre, and Punjab belongs to the Sikhs.'],...extra]];
      if(poor)return['A thinner empire','Possible',first+' It still beats the Marathas, but there is no money left for a war with the Sikhs. British India stops at the Sutlej.',[['Borders','In 1850 Punjab, Kashmir and Sindh are outside British rule.'],...extra]];
      return[d?'The emperor’s guards':m==='limit'?'The Raj, with a gap':x?'The Raj from the west':'The Raj by another road','Quite plausible',first+(m==='limit'?' India falls into its hands as it really did, except that the house of Tipu stays on in Mysore.':' The rest of India falls into its hands much as it really did.'),[['Borders',m==='limit'?'In 1850 the Company controls nearly everything except Mysore, which only follows its advice.':'In 1850 the Company controls almost all of India, as in our own history.'],...extra]];
    }
    const P=pune(G),n=P.north,u=P.unity;
    if(['march','battle','terms','heir','mysore','army','bassein'].every(d=>G[d]==='real'))return[...real,'Panipat killed a generation of Maratha leaders in one day. The state recovered, but its chiefs quarrelled, and one side after another called in the British. The last Peshwa was sent away on a pension in 1818.',[['Borders','By 1850 the Company controlled almost all of India.'],['People','Some chiefs kept small states under British eyes. Others joined the uprising of 1857 in the old Peshwa’s name.']]];
    const up=n===2?'Punjab and Delhi were won in the 1760s, and Delhi stays in Maratha hands.':n===1?'Delhi comes under Maratha protection ten years sooner than it really did.':P.saved?'Most of the army lives to fight again after Panipat.':'Panipat is still a disaster.';
    const south=G.mysore==='back'?'The pact with Tipu keeps the British near their ports in the south.':G.mysore==='out'?'Staying out of the Mysore war leaves Tipu’s family on its throne.':'Mysore falls to the British, with your help.';
    const heir=G.heir==='accept'?'The uncle’s rule keeps the British out of Pune for a while, but the chiefs do not trust his house.':G.heir==='regent'?'The council of chiefs stops the feud over the throne from becoming a war.':u?'The feud with Holkar is settled without foreign soldiers.':'The feud over the throne brings the British into Pune.';
    const folk=P.tier>=2?'Fewer lands pay British taxes. Maratha tribute collectors are harsh too, and many farmers see little difference.':'British taxes and British courts reach most villages. Weavers lose their markets to factory cloth.';
    if(P.tier===3)return['The Marathas lead India','Long shot',up+' '+south+' With the chiefs acting together, the British never find one to use against another.',[['Borders','In 1850 the British hold Bengal and a strip of coast. Most of the rest is ruled from Pune or by its allies.'],['Influence','Mysore, Hyderabad and Awadh look to Pune when there is trouble.'],['People',folk]]];
    if(P.tier===2)return['A divided India','Possible',up+' '+(G.mysore!=='real'?south:heir)+' The British are strong in the east'+(G.mysore==='back'?'':' and the south')+', but they cannot break the centre.',[['Borders','In 1850 the Marathas hold the middle of India, from the Deccan to the edge of the Ganges plain. The Sikhs hold most of Punjab.'],['Influence',u?'Shinde, Holkar and Bhonsle still argue, but in the same room.':'The chiefs act alone, and only distance and strong neighbours save them.'],['People',folk]]];
    if(P.tier===1){const land=[u>=.5&&'the Maratha homeland',G.mysore!=='real'&&'Mysore',u<.5&&n&&'the Maratha north around Gwalior'].filter(Boolean).join(' and ');
      return['Slowed, not stopped','Quite plausible',up+' '+heir+' It is not enough to stop the Company, but it has to bargain.',[['Borders','In 1850 '+land+' '+(land.includes(' and ')?'keep':'keeps')+' an Indian ruler, inside a British India.'],['Influence','British envoys sit at court and watch every letter.'],['People',folk]]]}
    return['A different road to the same end','Quite plausible',up+' '+heir+' The Company still beats the chiefs one at a time, and the map of 1850 looks as it really did.',[['Borders','By 1850 the Company controls almost all of India.'],['Influence',G.mysore==='out'?'Tipu’s family keeps Mysore for one more generation, and then loses it.':south],['People',folk]]];
  }
};
